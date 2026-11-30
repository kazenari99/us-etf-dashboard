import io
import json
from contextlib import redirect_stdout
import sys
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import patch

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import refresh_vix  # noqa: E402
from refresh_vix import backtest, build, cross_check, keep_sessions, parse_cboe, validate  # noqa: E402

CSV = ('DATE,OPEN,HIGH,LOW,CLOSE\n'
       '11/24/2026,26.52,32.38,25.98,26.36\n11/25/2026,28.16,34.95,27.49,28.29\n'
       '11/26/2026,27.18,27.54,26.57,26.80\n11/27/2026,24.89,27.52,23.81,23.81\n')
DAY = pd.Timestamp('2026-11-27')


def series(values, start='2026-01-02'):
    return pd.Series(values, index=pd.bdate_range(start, periods=len(values)), dtype=float)


class VixTests(unittest.TestCase):
    def test_parse_and_drop_thanksgiving_row(self):
        cboe, extra = keep_sessions(parse_cboe(CSV))
        self.assertEqual(extra, ['2026-11-26'])
        self.assertEqual(cboe.loc[DAY], 23.81)
        for bad in ['<html>', CSV.replace('23.81\n', 'nan\n'), CSV + '11/27/2026,1,1,1,1\n']:
            with self.assertRaises(ValueError):
                parse_cboe(bad)

    def test_cross_check_tolerance_and_missing_sources(self):
        cboe = pd.Series({DAY: 23.81})
        spx = pd.Series({DAY: 7200.0})
        ok = cross_check(cboe, pd.Series({DAY: 23.91}), spx, DAY)
        self.assertEqual((ok['check'], ok['diff']), ('ok', 0.1))
        bad = cross_check(cboe, pd.Series({DAY: 23.92}), spx, DAY)
        self.assertEqual((bad['check'], bad['halt_reasons']), ('halt', ['vix_mismatch']))
        stale = cross_check(cboe, pd.Series({DAY - pd.Timedelta(days=1): 23.81}), pd.Series(dtype=float), DAY)
        self.assertEqual(stale['halt_reasons'], ['yahoo_missing', 'spx_missing'])
        self.assertIsNone(stale['vix_yahoo'])

    def test_backtest_state_machine_and_next_session_fill(self):
        vix = series([20, 31, 35, 25, 14, 12, 33, 20])
        spx = series([100, 90, 80, 95, 110, 120, 100, 105])
        result = backtest(vix, spx)
        first, second = result['trades']
        # Signal on day 2 (VIX 31) fills at day 3 close (80); a second > 30 close while IN is ignored.
        self.assertEqual((first['entry_spx'], first['exit_spx'], first['open']), (80, 120, False))
        self.assertAlmostEqual(first['ret'], 0.5)
        self.assertEqual(first['max_dd'], 0)
        self.assertEqual((second['entry_spx'], second['open']), (105, True))
        self.assertEqual((result['closed'], result['wins']), (1, 1))
        # Held from the day-3 close through the day-6 close only.
        self.assertAlmostEqual(result['time_in_market'], 3 / 8)

    def test_build_and_validate(self):
        cboe = parse_cboe(CSV)
        payload = validate(build(cboe, pd.Series({DAY: 23.81}), pd.Series({DAY: 7200.0}), DAY))
        self.assertEqual((payload['check'], payload['non_session_rows']), ('ok', ['2026-11-26']))
        self.assertEqual(payload['chart'][-1], ['2026-11-27', 23.81, 7200.0])
        with self.assertRaises(ValueError):
            validate(dict(payload, diff=0.5))

    def test_failed_fetch_keeps_dated_file(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'dist').mkdir()
            old = validate(build(parse_cboe(CSV), pd.Series({DAY: 23.81}), pd.Series({DAY: 7200.0}), DAY))
            (root / 'dist/vix.json').write_text(json.dumps(old))
            with patch.object(refresh_vix, 'ROOT', root), \
                    patch.object(refresh_vix, 'urlopen', side_effect=OSError('offline')), \
                    patch.object(refresh_vix, 'fetch_cboe', side_effect=OSError('offline')):
                refresh_vix.refresh(datetime(2026, 11, 30, tzinfo=timezone.utc))
            result = json.loads((root / 'dist/vix.json').read_text())
            self.assertEqual((result['session'], result['vix_cboe'], result['fetch_status']),
                             ('2026-11-27', 23.81, 'failed'))

    def test_halt_never_replaces_verified_same_session(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'dist').mkdir()
            good = validate(build(parse_cboe(CSV), pd.Series({DAY: 23.81}), pd.Series({DAY: 7200.0}), DAY))
            (root / 'dist/vix.json').write_text(json.dumps(good))
            with patch.object(refresh_vix, 'ROOT', root), redirect_stdout(io.StringIO()) as out, \
                    patch.object(refresh_vix, 'urlopen', side_effect=OSError('offline')), \
                    patch.object(refresh_vix, 'fetch_cboe', return_value=parse_cboe(CSV)), \
                    patch.object(refresh_vix, 'fetch_yahoo', side_effect=[pd.Series({DAY: 24.5}), pd.Series({DAY: 7200.0})]), \
                    patch.object(refresh_vix, 'completed_sessions', return_value=pd.DatetimeIndex([DAY])):
                refresh_vix.refresh(datetime(2026, 11, 30, tzinfo=timezone.utc))
            result = json.loads((root / 'dist/vix.json').read_text())
            self.assertEqual((result['check'], result['fetch_status']), ('ok', 'failed'))
            self.assertIn('VIX data would regress', out.getvalue())


if __name__ == '__main__':
    unittest.main()
