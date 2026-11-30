import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import notify_vix  # noqa: E402
from notify_vix import channels, events  # noqa: E402

RULES = dict(buy_above=30.0, sell_below=15.0, tolerance=0.1, stress_drawdown=0.52)


def payload(today, before, **extra):
    base = dict(session='2026-11-20', check='ok', fetch_status='ok', vix_cboe=today, vix_yahoo=today,
                spx=6910.39, rules=RULES, halt_reasons=[], notified=[],
                chart=[['2026-11-19', before, 7175.83], ['2026-11-20', today, 6910.39]])
    return {**base, **extra}


class NotifyTests(unittest.TestCase):
    def test_fires_only_on_crossing(self):
        self.assertEqual([e['key'] for e in events(payload(35.89, 28.44))], ['2026-11-20:buy'])
        self.assertEqual(events(payload(36.0, 35.89)), [])        # still above: already alerted
        self.assertEqual(events(payload(30.0, 28.0)), [])         # rule is strictly > 30
        self.assertEqual([e['key'] for e in events(payload(14.9, 15.2))], ['2026-11-20:sell'])
        self.assertEqual(events(payload(22.0, 25.0)), [])

    def test_once_per_session_and_not_on_retained_data(self):
        self.assertEqual(events(payload(35.89, 28.44, notified=['2026-11-20:buy'])), [])
        self.assertEqual(events(payload(35.89, 28.44, fetch_status='failed')), [])

    def test_halt_waits_for_second_run(self):
        halt = payload(23.81, 26.8, check='halt', vix_yahoo=None, halt_reasons=['yahoo_missing'])
        self.assertEqual(events(dict(halt, halt_runs=1)), [])
        alert, = events(dict(halt, halt_runs=2))
        self.assertIn('Yahoo ^VIX 缺少该交易日收盘', alert['body'])

    def test_channels_from_secrets(self):
        self.assertEqual(channels({}), [])
        names = [(n, u) for n, u, _ in channels({'NTFY_TOPIC': 'abc', 'DISCORD_WEBHOOK_URL': 'https://d/x'})]
        self.assertEqual(names, [('ntfy', ('https://ntfy.sh', 'abc')), ('discord', 'https://d/x')])

    def test_ntfy_payload_is_utf8_json(self):
        alert, = events(payload(35.89, 28.44))
        with patch.object(notify_vix, 'urlopen') as opened:
            notify_vix.send_ntfy(('https://ntfy.sh', 'abc'), alert)
        request = opened.call_args[0][0]
        body = json.loads(request.data.decode())
        self.assertEqual((request.full_url, body['topic'], body['priority']), ('https://ntfy.sh', 'abc', 4))
        self.assertIn('BUY SIGNAL', body['title'])

    def test_records_sent_and_survives_channel_failure(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'dist').mkdir()
            (root / 'dist/vix.json').write_text(json.dumps(payload(35.89, 28.44)))
            ok = ('ok', 'u', lambda url, event: None)
            def broken(url, event):
                raise OSError('down')
            with patch.object(notify_vix, 'ROOT', root), \
                    patch.object(notify_vix, 'channels', return_value=[('bad', 'u', broken), ok]):
                notify_vix.main([])
            self.assertEqual(json.loads((root / 'dist/vix.json').read_text())['notified'], ['2026-11-20:buy'])


if __name__ == '__main__':
    unittest.main()
