import hashlib
import io
import json
from pathlib import Path
import sys
import tarfile
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_refresh_day import route
import restore_published_data as restore

class IndependentStocksTests(unittest.TestCase):
    def test_stock_schedule_and_manual_do_not_depend_on_etf_calendar(self):
        for schedule in ('17 21 * * 1-5', '17 23 * * 1-5'):
            self.assertEqual(route('schedule', schedule, '', None), (True, True))
        self.assertEqual(route('workflow_dispatch', '', 'true', None), (True, True))
        self.assertEqual(route('schedule', '0 6 * * *', '', None), (False, False))
        self.assertEqual(route('schedule', '0 6 * * *', '', '2026-10-22'), (True, False))
        self.assertEqual(route('schedule', '0 22 * * *', '', None), (False, False))
        self.assertEqual(route('schedule', '0 22 * * *', '', '2026-10-16'), (True, False))

    def test_worker_dispatch_is_gated_like_the_schedule_it_replaces(self):
        from check_refresh_day import effective_event
        self.assertEqual(effective_event('workflow_dispatch', '0 22 * * *'), 'schedule')
        self.assertEqual(effective_event('workflow_dispatch', ''), 'workflow_dispatch')
        self.assertEqual(effective_event('push', None), 'push')
        # A Worker-dispatched ETF run on an NYSE holiday is skipped, like the cron.
        self.assertEqual(route(effective_event('workflow_dispatch', '0 22 * * *'), '0 22 * * *', '', None),
                         (False, False))
        self.assertEqual(route(effective_event('workflow_dispatch', '17 21 * * 1-5'), '17 21 * * 1-5', '', None),
                         (True, True))

    def artifact(self, directory, bad=False, history=None):
        csv = b'ticker,date\nSPY,2026-10-15\n'
        entries = {'etf_momentum_latest.csv':csv,
                   'snapshot_meta.json':json.dumps({'asof':'2026-10-15', 'sha256':hashlib.sha256(csv).hexdigest()}).encode(),
                   'stocks.json':json.dumps({'session_date':'2026-10-14', 'fetched_at':'original'}).encode(),
                   'stock_sectors.json':b'{}', 'fund_profiles.json':b'{}',
                   'index.html':b'old UI'}
        if bad:
            entries['etf_momentum_latest.csv'] = b'corrupted'
        if history is not None:
            entries['etf_history.json'] = json.dumps(history).encode()
        archive = Path(directory) / 'artifact.tar'
        with tarfile.open(archive, 'w') as tar:
            for name, data in entries.items():
                info = tarfile.TarInfo('./'+name)
                info.size = len(data)
                tar.addfile(info, io.BytesIO(data))
        return archive

    def test_stock_refresh_preserves_published_etf_and_current_ui(self):
        with tempfile.TemporaryDirectory() as directory:
            dist = Path(directory) / 'dist'
            dist.mkdir()
            (dist / 'index.html').write_text('current UI')
            restore.restore(self.artifact(directory), dist, True)
            self.assertEqual((dist / 'index.html').read_text(), 'current UI')
            self.assertIn('2026-10-15', (dist / 'etf_momentum_latest.csv').read_text())
            self.assertEqual(json.loads((dist / 'stocks.json').read_text())['fetched_at'], 'original')

    def test_etf_run_restores_published_etf_so_deferral_cannot_roll_back(self):
        with tempfile.TemporaryDirectory() as directory:
            dist = Path(directory) / 'dist'
            dist.mkdir()
            (dist / 'snapshot_meta.json').write_text('{"asof":"2026-09-25"}')
            (dist / 'etf_momentum_latest.csv').write_text('stale committed copy')
            self.assertEqual(restore.restore(self.artifact(directory), dist, False), '2026-10-15')
            self.assertIn('2026-10-15', (dist / 'etf_momentum_latest.csv').read_text())
            self.assertEqual(json.loads((dist / 'snapshot_meta.json').read_text())['asof'], '2026-10-15')

    def test_score_history_is_restored_only_when_it_matches_the_snapshot(self):
        for asof, kept in (('2026-10-15', True), ('2026-10-14', False)):
            with self.subTest(asof=asof), tempfile.TemporaryDirectory() as directory:
                dist = Path(directory) / 'dist'
                dist.mkdir()
                (dist / 'etf_history.json').write_text('{"asof":"stale"}')
                restore.restore(self.artifact(directory, history={'asof': asof}), dist, False)
                self.assertEqual((dist / 'etf_history.json').exists(), kept)

    def test_artifact_without_history_still_restores(self):
        with tempfile.TemporaryDirectory() as directory:
            dist = Path(directory) / 'dist'
            dist.mkdir()
            self.assertEqual(restore.restore(self.artifact(directory), dist, True), '2026-10-15')
            self.assertFalse((dist / 'etf_history.json').exists())

    def test_imported_snapshot_is_kept_and_stocks_reconcile_to_it(self):
        with tempfile.TemporaryDirectory() as directory:
            dist = Path(directory) / 'dist'
            dist.mkdir()
            (dist / 'snapshot_meta.json').write_text('{"asof":"2026-10-16"}')
            (dist / 'etf_momentum_latest.csv').write_text('new ETF')
            restore.restore(self.artifact(directory), dist, False, keep_etf=True)
            self.assertEqual((dist / 'etf_momentum_latest.csv').read_text(), 'new ETF')
            self.assertEqual(json.loads((dist / 'stocks.json').read_text())['expected_session'], '2026-10-16')

    def test_corrupt_artifact_cannot_overwrite_current_snapshot(self):
        with tempfile.TemporaryDirectory() as directory:
            dist = Path(directory) / 'dist'
            dist.mkdir()
            with self.assertRaisesRegex(ValueError, 'checksum'):
                restore.restore(self.artifact(directory, bad=True), dist, True)
            self.assertEqual(list(dist.iterdir()), [])

    BASE = {'head_branch':'main', 'head_repository':{'full_name':'owner/repo'},
            'path':'.github/workflows/pages.yml', 'conclusion':'success'}
    LIVE = {'artifacts':[{'name':'github-pages','expired':False}]}

    def test_calendar_only_success_is_skipped_when_selecting_artifact(self):
        base = self.BASE
        with patch.object(restore, 'gh', side_effect=[
            {'workflow_runs':[dict(base,id=2),dict(base,id=1)]},
            {'artifacts':[]}, self.LIVE, {'jobs':[{'name':'deploy','conclusion':'success'}]}]):
            self.assertEqual(restore.select_run('owner/repo'), '1')

    def test_red_run_with_a_live_deploy_is_newest_published_data(self):
        # Run 3 deployed, then failed later (e.g. history push): it is still what is live.
        # Run 2 uploaded an artifact but its deploy failed: never live, so never restored.
        base = self.BASE
        with patch.object(restore, 'gh', side_effect=[
            {'workflow_runs':[dict(base,id=4,conclusion='cancelled'), dict(base,id=3,conclusion='failure'),
                              dict(base,id=2,conclusion='failure'), dict(base,id=1)]},
            self.LIVE, {'jobs':[{'name':'deploy','conclusion':'success'},{'name':'history','conclusion':'failure'}]}]):
            self.assertEqual(restore.select_run('owner/repo'), '3')
        with patch.object(restore, 'gh', side_effect=[
            {'workflow_runs':[dict(base,id=2,conclusion='failure'), dict(base,id=1)]},
            self.LIVE, {'jobs':[{'name':'deploy','conclusion':'failure'}]},
            self.LIVE, {'jobs':[{'name':'deploy','conclusion':'success'}]}]):
            self.assertEqual(restore.select_run('owner/repo'), '1')

    def test_rollback_floor_is_what_visitors_see_not_what_was_restored(self):
        def site(asof):
            return io.BytesIO(json.dumps({'asof': asof}).encode())
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / 'out'
            with patch.dict('os.environ', {'GITHUB_OUTPUT': str(output)}), \
                    patch.object(restore, 'urlopen', side_effect=[site('2026-12-08'), site('2026-12-09')]):
                restore.write_output('2026-12-08')
            self.assertEqual(output.read_text(), 'asof=2026-12-09\n')
            output.unlink()
            # Both sites unreachable: fall back to the restored date rather than blocking.
            with patch.dict('os.environ', {'GITHUB_OUTPUT': str(output)}), \
                    patch.object(restore, 'urlopen', side_effect=OSError('offline')):
                restore.write_output('2026-12-08')
            self.assertEqual(output.read_text(), 'asof=2026-12-08\n')

    def test_expired_artifacts_allow_verified_live_mirror_fallback(self):
        base = dict(self.BASE, id=1)
        with patch.object(restore, 'gh', side_effect=[{'workflow_runs':[base]},
                {'artifacts':[{'name':'github-pages','expired':True}]}]):
            self.assertIsNone(restore.select_run('owner/repo'))


class RetryGateTests(unittest.TestCase):
    def test_ten_oclock_retry_runs_only_when_the_session_is_not_live_yet(self):
        from check_refresh_day import retry_not_needed
        self.assertEqual(route('schedule', '0 1 * * *', '', '2026-12-14'), (True, False))
        self.assertEqual(route('schedule', '0 1 * * *', '', None), (False, False))
        self.assertTrue(retry_not_needed('0 1 * * *', '2026-12-14', '2026-12-14'))
        self.assertFalse(retry_not_needed('0 1 * * *', '2026-12-14', '2026-12-11'))
        # Live check unavailable: run rather than miss the session.
        self.assertFalse(retry_not_needed('0 1 * * *', '2026-12-14', ''))
        # Only the retry is gated; 07:00 and 15:00 always run on a session day.
        self.assertFalse(retry_not_needed('0 6 * * *', '2026-12-14', '2026-12-14'))
        self.assertFalse(retry_not_needed('0 22 * * *', '2026-12-14', '2026-12-14'))


class FallbackDedupeTests(unittest.TestCase):
    def test_late_github_cron_skips_only_when_its_on_time_run_succeeded(self):
        from datetime import datetime, timezone
        from check_refresh_day import covered_by_on_time_run
        now = datetime(2026, 11, 24, 3, 0, tzinfo=timezone.utc)
        ok = {'event': 'workflow_dispatch', 'conclusion': 'success', 'display_title': 'On-time 0 22 * * *',
              'created_at': '2026-11-23T22:00:29Z'}
        self.assertTrue(covered_by_on_time_run([ok], '0 22 * * *', now))
        # A different schedule, a failure, a manual dispatch or a stale run does not count.
        self.assertFalse(covered_by_on_time_run([ok], '0 6 * * *', now))
        self.assertFalse(covered_by_on_time_run([dict(ok, conclusion='failure')], '0 22 * * *', now))
        self.assertFalse(covered_by_on_time_run([dict(ok, display_title='Publish US ETF dashboard')], '0 22 * * *', now))
        self.assertFalse(covered_by_on_time_run([dict(ok, created_at='2026-11-22T22:00:29Z')], '0 22 * * *', now))
