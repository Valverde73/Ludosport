#!/usr/bin/env python3
"""
Verification suite for responsive zero-horizontal-overflow layout across
styles.css, index.html, and app.js.
"""

import re
import unittest
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


class TestResponsiveLayout(unittest.TestCase):
    def setUp(self):
        self.css = (BASE_DIR / "styles.css").read_text(encoding="utf-8")
        self.html = (BASE_DIR / "index.html").read_text(encoding="utf-8")
        self.js = (BASE_DIR / "app.js").read_text(encoding="utf-8")

    def test_css_balanced_braces(self):
        self.assertEqual(self.css.count("{"), self.css.count("}"))

    def test_root_box_sizing_and_overflow_clip(self):
        self.assertIn("box-sizing: border-box;", self.css)
        html_rule = re.search(r"html\s*\{([^}]+)\}", self.css)
        self.assertIsNotNone(html_rule)
        self.assertIn("overflow-x: clip;", html_rule.group(1))
        self.assertNotIn("overflow-x: hidden", html_rule.group(1))

        body_rule = re.search(r"body\s*\{([^}]+)\}", self.css)
        self.assertIsNotNone(body_rule)
        self.assertIn("overflow-x: clip;", body_rule.group(1))
        self.assertNotIn("overflow-x: hidden", body_rule.group(1))

    def test_no_bare_1fr_grid_columns_in_css(self):
        for match in re.finditer(r"grid-template-columns\s*:\s*([^;]+);", self.css):
            value = match.group(1)
            # Strip minmax(...) expressions; no standalone 1fr/1.5fr should remain
            stripped = re.sub(r"minmax\([^)]*\)", "", value)
            self.assertNotRegex(
                stripped,
                r"\b\d+(?:\.\d+)?fr\b",
                f"Bare fr track found in grid-template-columns: {value}",
            )

    def test_piste_portrait_scoped_to_orientation_portrait(self):
        self.assertIn("@media (max-width: 767px) and (orientation: portrait)", self.css)

    def test_html_responsive_contracts(self):
        header_block = self.html.split("<header")[1].split("</header>")[0]
        self.assertIn("flex-wrap", header_block)
        self.assertIn("app-header-brand-title", header_block)
        self.assertIn("app-header-actions", header_block)
        self.assertIn("min-w-0", header_block)
        self.assertNotIn("xs:inline", header_block)

        self.assertIn("ranking-table-scroll overflow-x-auto", self.html)
        self.assertIn("duel-score-grid", self.html)
        self.assertIn("duel-score-card", self.html)

        nav_block = self.html.split("<nav")[1].split("</nav>")[0]
        self.assertIn("flex-1 min-w-0", nav_block)

    def test_app_js_dynamic_min_w_0_on_header_and_cards(self):
        self.assertIn("min-w-0 max-w-full shrink-0", self.js)
        self.assertIn("podium-card podium-silver min-w-0 overflow-hidden", self.js)
        self.assertIn("badge-card relative min-w-0 max-w-full", self.js)

    def test_piste_mode_prevents_vertical_collapse_and_overlap(self):
        portrait_block = self.css.split("@media (max-width: 767px) and (orientation: portrait)")[1]
        self.assertNotIn("max-height: 100dvh", portrait_block)
        self.assertIn("grid-template-rows: auto minmax(auto, 1fr) auto !important;", portrait_block)
        self.assertIn("flex: 1 0 auto !important;", portrait_block)
        self.assertIn("min-height: auto !important;", portrait_block)
        score_panel = portrait_block.split("body.piste-mode .live-score-panel {")[1].split("}")[0]
        self.assertIn("flex: 1 0 auto !important;", score_panel)
        self.assertNotIn("min-height: 0", score_panel)


if __name__ == "__main__":
    unittest.main()
