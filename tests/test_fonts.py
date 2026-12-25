import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import build_fonts


class FontTests(unittest.TestCase):
    def test_heading_fonts_cover_every_heading_character(self):
        css = (ROOT / 'dist/fonts.css').read_text()
        chars = build_fonts.heading_characters()
        self.assertGreater(len(chars['zh']), 60)
        for family, lang in (('Heading SC', 'zh'), ('Heading JP', 'ja')):
            missing = chars[lang] - build_fonts.covered_characters(css, family)
            self.assertEqual(sorted(missing), [], f'{family}: run scripts/build_fonts.py')

    def test_every_declared_font_file_is_committed(self):
        css = (ROOT / 'dist/fonts.css').read_text()
        for _, name, *_ in (*build_fonts.LATIN_FONTS, *build_fonts.CJK_FONTS):
            self.assertIn(f'./fonts/{name}.woff2', css)
            self.assertEqual((ROOT / f'dist/fonts/{name}.woff2').read_bytes()[:4], b'wOF2')


if __name__ == '__main__':
    unittest.main()
