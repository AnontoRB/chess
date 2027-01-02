"""Tests for the rules, clocks and ratings, run in a real browser.

    pip install playwright && playwright install chromium
    python3 -m unittest discover tests
"""

import functools
import http.server
import pathlib
import threading
import unittest

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class AppTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        handler = functools.partial(Quiet, directory=str(ROOT))
        cls.server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.play = sync_playwright().start()
        cls.browser = cls.play.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.play.stop()
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        self.context = self.browser.new_context(service_workers="block")
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        self.page.add_init_script("localStorage.setItem('schess-name', 'Tester')")
        self.page.goto("http://127.0.0.1:%d/" % self.server.server_port)

    def tearDown(self):
        self.context.close()
        self.assertEqual(self.errors, [])

    def js(self, code):
        return self.page.evaluate("() => {" + code + "}")

    # --- Rules ---
    def test_move_count_from_start(self):
        count = self.js("""
            const c = new Chess();
            const n = (d) => d ? c.moves().reduce((t, m) => {
                c.move(m); t += n(d - 1); c.undo(); return t; }, 0) : 1;
            return n(3);""")
        self.assertEqual(count, 8902)

    def test_checkmate(self):
        self.assertTrue(self.js(
            "const c = new Chess(); ['f3','e5','g4','Qh4'].forEach(m => c.move(m));"
            "return c.in_checkmate();"))

    def test_stalemate(self):
        self.assertTrue(self.js("return new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').in_stalemate();"))

    # --- Clocks ---
    def start(self):
        self.js("window.botTurn = () => {}; $('level').value = 400; start('w'); game.move('e4');")

    def test_clock_runs_for_side_to_move(self):
        self.start()
        white, black = self.js("stamp = Date.now() - 2000; tick(); return [clock.w, clock.b];")
        self.assertEqual(white, 300000)
        self.assertAlmostEqual(black, 298000, delta=100)

    def test_flag_ends_game(self):
        self.start()
        text = self.js("clock.b = 1000; stamp = Date.now() - 2000; tick(); return over;")
        self.assertIn("ran out of time", text)

    def test_flag_without_mating_material_is_draw(self):
        self.start()
        text = self.js("""
            game.load('4k3/4p3/8/8/8/8/8/4K3 b - - 0 1'); game.move('e6'); game.move('Kd2');
            clock.b = 1000; stamp = Date.now() - 2000; tick(); return over;""")
        self.assertIn("Draw", text)

    # --- Ratings (a new player is 400, the bot here is 400) ---
    def rating_after(self, text, before=""):
        self.start()
        return self.js(before + "game.move('e5'); finish(%r);"
                       "return +localStorage.getItem('schess-rating') || 400;" % text)

    def test_win_adds_16(self):
        self.assertEqual(self.rating_after("Bot ran out of time. You win!"), 416)

    def test_loss_takes_16(self):
        self.assertEqual(self.rating_after("You resigned. Bot wins."), 384)

    def test_hint_game_is_not_rated(self):
        self.assertEqual(self.rating_after("Bot ran out of time. You win!", "helped = true;"), 400)


if __name__ == "__main__":
    unittest.main()
