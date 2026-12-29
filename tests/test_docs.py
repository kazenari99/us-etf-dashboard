import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class DocsTests(unittest.TestCase):
    def test_homepage_backtest_figures_match_the_readme(self):
        """The homepage quotes the README's conclusion; a re-run must update both."""
        readme = (ROOT / 'README.md').read_text()
        score = re.search(r'当前评分是 ([\d.]+%)', readme).group(1)
        spy = re.search(r'一直持有 SPY（年化 ([\d.]+%)', readme).group(1)
        note = re.search(r'class="backtest-note">(.*?)</summary>', (ROOT / 'dist/index.html').read_text()).group(1)
        self.assertIn(f'年化{score}', note)
        self.assertIn(f'SPY的{spy}', note)
        self.assertIn(f"['{note}',", (ROOT / 'dist/i18n.js').read_text())


if __name__ == '__main__':
    unittest.main()
