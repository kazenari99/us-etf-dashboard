import contextlib
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import check_freshness as fresh  # noqa: E402
import refresh_snapshot  # noqa: E402


class FreshnessTests(unittest.TestCase):
    def setUp(self):
        # Friday 2026-11-20 is the latest completed session as of Sunday.
        self.sessions = refresh_snapshot.completed_sessions('2026-11-22T06:00:00Z')

    def test_lag_counts_sessions_not_calendar_days(self):
        self.assertEqual(fresh.lag('2026-11-20', self.sessions), 0)
        self.assertEqual(fresh.lag('2026-11-19', self.sessions), 1)
        self.assertEqual(fresh.lag('2026-11-18', self.sessions), 2)

    def test_one_session_behind_is_normal_two_is_stale(self):
        stale, _ = fresh.evaluate({'a': '2026-11-19', 'b': '2026-11-20'}, self.sessions)
        self.assertFalse(stale)
        stale, lines = fresh.evaluate({'a': '2026-11-18', 'b': '2026-11-20'}, self.sessions)
        self.assertTrue(stale)
        self.assertIn('| a | 2026-11-18 | 2 |', lines)

    def test_unreachable_site_counts_as_stale(self):
        stale, lines = fresh.evaluate({'a': None}, self.sessions)
        self.assertTrue(stale)
        self.assertIn('| a | unreachable | — |', lines)

    def test_stock_list_is_judged_separately_with_its_own_threshold(self):
        stale, _ = fresh.evaluate_stocks('2026-11-18', 'failed', self.sessions)
        self.assertFalse(stale)  # 2 behind is tolerated for the third-party list
        stale, lines = fresh.evaluate_stocks('2026-11-17', 'failed', self.sessions)
        self.assertTrue(stale)
        self.assertIn('| orbit-us, last fetch failed | 2026-11-17 | 3 |', lines)
        stale, _ = fresh.evaluate_stocks(None, 'unreachable', self.sessions)
        self.assertTrue(stale)

    def test_dead_stock_list_does_not_mark_the_etf_site_stale(self):
        with tempfile.TemporaryDirectory() as tmp, contextlib.chdir(tmp), \
                mock.patch.object(fresh, 'completed_sessions', return_value=self.sessions), \
                mock.patch.object(fresh, 'fetch_asof', return_value='2026-11-20'), \
                mock.patch.object(fresh, 'urlopen', side_effect=OSError), \
                mock.patch.dict('os.environ', {'GITHUB_OUTPUT': 'out', 'GITHUB_STEP_SUMMARY': 'summary'}):
            fresh.main()
            self.assertEqual(Path('out').read_text(), 'stale=false\nstocks_stale=true\n')
            self.assertNotIn('stock', Path('freshness.md').read_text().lower())
