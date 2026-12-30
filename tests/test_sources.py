"""The check of the sources, against pages made here. Only this computer is contacted: python3 tests/test_sources.py"""
import datetime, http.server, json, pathlib, sys, threading, unittest
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "tools"))
import check_links as links, check_sources as c

NOW = datetime.datetime(2026, 12, 30)
RULE = [f"Rule number {i} of this invented law says that everyone receives an equal part." for i in range(12)]
wrap = lambda *p: "<html><head><title>x</title><style>p{}</style></head><body><nav><a>Menu that changes every single day, with many words in it</a></nav><main>" + "".join(f"<p>{x}</p>" for x in p) + "</main><script>var a='never read this sentence, it is only a script'</script></body></html>"
pages, count = {}, [0]


class Site(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def do_GET(self):
        count[0] += 1
        x = pages.get(self.path.split("?")[0], 404)
        x = x() if callable(x) else x
        if x == "home": self.send_response(302); self.send_header("Location", "/"); self.send_header("Content-Length", "0"); self.end_headers(); return
        body = b"" if isinstance(x, int) else x if isinstance(x, bytes) else x.encode()
        self.send_response(x if isinstance(x, int) else 200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)


class Sources(unittest.TestCase):
    def setUp(self):
        self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Site); self.srv.daemon_threads = True; threading.Thread(target=self.srv.serve_forever, daemon=True).start(); self.addCleanup(self.srv.shutdown)
        old = links.WAITS; self.addCleanup(lambda: setattr(links, "WAITS", old)); links.WAITS = (.05, .05); pages.clear()
        self.at = lambda p: f"http://127.0.0.1:{self.srv.server_port}{p}"; self.src = lambda p, k="L", J="IT", t=None: {"J": J, "t": t or p, "ref": "art. 1", "url": self.at(p), "k": k}
        self.found = {"a": ("Old law", "https://example.org/a")}; self.search = {"GB": lambda get, now: dict(self.found)}

    def go(self, sources, before={}, accept=False):
        f, state = c.run(sources, before, accept, NOW, lambda x: None, self.search); return f, json.loads(json.dumps(state)), c.report(f, sources, NOW, not before)

    def test_a_change_stays_until_the_report_is_closed(self):
        pages["/law"] = wrap(*RULE); src = [self.src("/law"), {"J": "FR", "t": "Not found yet", "ref": "budget", "k": "D"}]
        f, one, (title, text, todo) = self.go(src); self.assertEqual((f["first"], todo), (1, 0)); self.assertIn("first check", text); self.assertIn("nothing new", title); self.assertIn("Not found yet", text)
        self.assertNotIn("equal part", json.dumps(one))  # no text of the page is kept
        f, two, _ = self.go(src, one, True); self.assertEqual((f["same"], f["changed"]), (1, []))
        # a menu, a script, the order of the tags or upper case are not a change
        pages["/law"] = wrap(*RULE).replace("Menu that", "Another menu that").replace("<p>", "<div class=y>").replace("</p>", "</div>").replace("Rule number 3", "RULE  number 3"); self.assertEqual(self.go(src, two)[0]["same"], 1)
        pages["/law"] = wrap(*RULE[1:], "From 2027 the rate is 9% for everyone.", "Rule number 0 is repealed by a law that was invented for this test."); f, three, (title, text, todo) = self.go(src, two)
        self.assertEqual(todo, 1); self.assertIn("1 thing(s)", title); [self.assertIn(x, text) for x in ("2 new sentence(s), 1 no longer there", "rate is 9%", "may say that a rule has ended", "Italy: /law (art. 1)")]
        # still open: the same change is reported again, compared with what was accepted
        f, four, (_, text, todo) = self.go(src, three); self.assertEqual(todo, 1); self.assertIn("rate is 9%", text)
        # a site that is down does not lose what is still to be read
        pages["/law"] = 503; f, five, _ = self.go(src, four); self.assertEqual(len(f["silent"]), 1); self.assertEqual(five, four)
        pages["/law"] = wrap(*RULE[1:], "From 2027 the rate is 9% for everyone.", "Rule number 0 is repealed by a law that was invented for this test."); self.assertEqual(self.go(src, five)[2][2], 1); self.assertEqual(self.go(src, five, True)[2][2], 0)

    def test_dates_and_news_boxes_are_not_changes(self):
        pages["/s"] = lambda: wrap(*RULE, f"This page was opened {count[0]} times, and the price today is {count[0]}%, thank you for coming."); src = [self.src("/s", "S")]
        one = self.go(src)[1]; self.assertEqual(self.go(src, one)[0]["same"], 1)
        # an article with no new figure is a small change, one with a new figure is not
        pages["/s"] = wrap(*RULE, "We rewrote the introduction of this page and it is now much nicer."); f, _, (_, text, todo) = self.go(src, one); self.assertEqual((len(f["small"]), todo), (1, 0)); self.assertIn("Small changes", text)
        pages["/s"] = wrap(*RULE, "The tax is now 12%."); self.assertEqual(len(self.go(src, one)[0]["changed"]), 1)

    def test_pages_that_are_gone_or_closed_to_programs(self):
        pages.update({"/no": 403, "/robot": wrap("Just a moment... Please prove that you are human by solving this captcha now."), "/old": "home", "/": wrap(*RULE), "/empty": "<html><body><div id=app></div></body></html>"})
        src = [self.src(p) for p in ("/gone", "/no", "/robot", "/old", "/empty")]; f, _, (_, text, todo) = self.go(src)
        self.assertEqual([x[0] for x in f["failed"]], [self.at("/gone")]); self.assertEqual({x[0] for x in f["shut"]}, {self.at(p) for p in ("/no", "/robot", "/old", "/empty")}); self.assertEqual(todo, 1); self.assertIn("The page is gone", text); self.assertIn("To open by hand", text)

    def test_a_newer_edition_and_new_laws(self):
        pages.update({"/guide/2025/a": wrap(*RULE), "/guide/2026/a": wrap(*RULE, "One more sentence that was added in the new edition."), "/news/2025/b": wrap(*RULE), "/news/2026/b": wrap(*["This page has nothing to do with the other one, sorry about that number %d." % i for i in range(20)])})
        src = [self.src("/guide/2025/a", "U"), self.src("/news/2025/b", "S")]; f, one, (_, text, todo) = self.go(src); self.assertEqual(f["newer"], [(self.at("/guide/2025/a"), (2026, self.at("/guide/2026/a")))]); self.assertIn("[2026]", text)
        self.found["b"] = ("New `law` @someone <img src=x>", "https://example.org/b"); f, two, (_, text, todo) = self.go(src, one); self.assertEqual(len(f["laws"]), 1); self.assertIn("`New law @someone <img src=x>`", text); self.assertEqual(self.go(src, two, True)[0]["laws"], [])
        def broken(get, now): raise ValueError("no `answer`")
        self.search = {"GB": broken}; f, three, (_, text, _) = self.go(src, two); self.assertIn("did not work (`ValueError: no answer`)", text); self.assertEqual(three["laws"], two["laws"])

    def test_text_of_a_page_can_do_nothing_in_the_report(self):
        bad = "The rate is 5% </details> ![x](https://evil.example/a.png) `@giopas` <script>[link](https://evil.example)\u202e and more words here."
        pages["/law"] = wrap(*RULE); src = [self.src("/law")]; one = self.go(src)[1]; pages["/law"] = wrap(*RULE, bad.replace("<", "&lt;")); text = self.go(src, one)[2][1]
        line = next(x for x in text.splitlines() if "The rate is 5%" in x).strip(); self.assertTrue(line.startswith("- `") and line.endswith("`")); self.assertEqual(line.count("`"), 2); self.assertNotIn("\u202e", line)

    def test_a_pdf_and_other_ways_to_write_text(self):
        self.assertEqual(c.read(b"%PDF-1.4 broken", "")[0], "file"); self.assertIn("Erbschaftsteuer für alle Erben, auch für Kinder und Enkel.", c.read("<p>Erbschaftsteuer für alle Erben, auch für Kinder und Enkel.</p>".encode("latin-1"), "text/html")[1])
        self.assertEqual(c.read(b"<p>The <b>rate</b> is <a href=x>4</a>% for all.</p>", "")[1], ["The rate is 4% for all."]); self.assertTrue(c.read(("<form>" + wrap(*RULE)).encode(), "")[1])
        self.assertEqual([y for y, _ in c.newer("https://x.org/cat/2025/part.pdf?t=2024", NOW)], [2027, 2026]); self.assertEqual(c.newer("https://x.org/BOE-A-1987", NOW), [])

    def test_a_long_report_fits_in_an_issue(self):
        src = [{**self.src("/x"), "url": f"https://example.org/{i}", "t": "A rule with quite a long name, to fill the page " * 3} for i in range(700)]
        f = {k: [] for k in ("changed", "small", "silent", "shut", "newer", "laws", "nosearch")} | {"failed": [(s["url"], "404") for s in src], "first": 0, "same": 0, "all": 700}
        _, text, todo = c.report(f, src, NOW, False); self.assertEqual(todo, 700); self.assertLess(len(text), 65000); self.assertIn("close this issue", text); self.assertIn("longer than an issue", text)

    def test_the_official_searches(self):
        atom = '<feed xmlns="http://www.w3.org/2005/Atom"><entry><id>http://www.legislation.gov.uk/id/uksi/2027/1</id><title>The Inheritance Tax Order 2027</title></entry></feed>'
        self.assertEqual(c.laws_gb(lambda u, h=None: atom, NOW), {"http://www.legislation.gov.uk/id/uksi/2027/1": ("The Inheritance Tax Order 2027", "https://www.legislation.gov.uk/uksi/2027/1")})
        rss = "<rss><channel>" + "".join(f"<item><title>{t}</title><link>https://www.recht.bund.de/{i}</link></item>" for i, t in enumerate(["Jahressteuergesetz 2027", "Tabaksteuer"])) + "</channel></rss>"
        self.assertEqual([v[0] for v in c.laws_de(lambda u, h=None: rss, NOW).values()], ["Jahressteuergesetz 2027"])
        boe = json.dumps({"data": [{"identificador": "BOE-A-1987-28141", "fecha_actualizacion": "20261228T101010Z", "titulo": "Ley de Sucesiones"}]}); self.assertEqual(list(c.laws_es(lambda u, h=None: boe, NOW)), ["BOE-A-1987-28141 20261228"])
        self.assertEqual(list(c.laws_ie(lambda u, h=None: "<table><tr><td>5</td><td><a>Finance Act 2026</a></td></tr><tr><td><a>Defamation (Amendment) Act 2026</a></td></tr></table>", NOW)), ["Finance Act 2026"])


if __name__ == "__main__":
    unittest.main()
