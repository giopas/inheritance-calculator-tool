#!/usr/bin/env python3
"""The page as a person uses it, in Chromium, from dist/index.html.

    npm run build && python3 tests/test_browser.py

Needs Playwright (dev only). CHROME=/path/to/chrome uses an installed browser.
Covers the start screen, profiles, private mode, export and import, a hostile
profile file, and a long random walk in every language that fails if any
sentence has no translation.
"""
import datetime, json, os, pathlib, random, tempfile, unittest
from playwright.sync_api import sync_playwright
VERSION = json.loads((pathlib.Path(__file__).resolve().parent.parent / "package.json").read_text())["version"]

URL = (pathlib.Path(__file__).resolve().parent.parent / "dist/index.html").as_uri()
STEPS = ["kids", "dk", "par", "gra", "sib", "half", "ds"]


class Page(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--no-sandbox"])

    @classmethod
    def tearDownClass(cls):
        cls.browser.close(); cls.pw.stop()

    def open(self, locale="it-IT"):
        self.errors, self.net = [], []; net = self.net
        self.addCleanup(lambda: self.assertEqual(net, [], "the page contacted another address"))
        ctx = self.browser.new_context(viewport={"width": 390, "height": 844}, locale=locale, accept_downloads=True)
        self.addCleanup(ctx.close)
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: self.errors.append(str(e)))
        pg.on("request", lambda q: self.net.append(q.url) if q.url.startswith("http") else None)
        pg.goto(URL)
        return pg

    def new(self, pg, name="Test", law="IT"):
        pg.click(f"#p{law}"); pg.fill("#pname", name); pg.click("#pnew")

    def test_country_first_then_profile_saved(self):
        pg = self.open()
        pg.click("#pnew"); self.assertTrue(pg.inner_text("#warn"))
        self.new(pg, law="LU"); self.assertEqual(pg.get_attribute("#jLU", "aria-pressed"), "true")
        pg.click("#p-kids"); pg.fill("#home", "300000"); pg.reload()
        self.assertTrue(pg.is_visible("#start"))
        pg.click("#plist [data-a=open]"); self.assertEqual(pg.input_value("#home"), "300\u202f000")
        self.assertEqual((self.errors, self.net), ([], []))

    def test_private_mode_writes_nothing(self):
        pg = self.open(); pg.click("#pIT"); pg.click("#ppriv"); pg.fill("#home", "777"); pg.click("#p-kids")
        self.assertEqual(pg.evaluate("JSON.stringify(localStorage)"), "{}")

    def test_export_import(self):
        pg = self.open(); self.new(pg); pg.fill("#home", "5000"); pg.click("#back")
        with pg.expect_download() as d: pg.click("#plist [data-a=exp]")
        f = pathlib.Path(tempfile.mkdtemp()) / "p.json"; d.value.save_as(f)
        pg.set_input_files("#pfile", str(f)); pg.wait_for_function("document.querySelectorAll('.pf').length===2")
        self.assertEqual(json.loads(f.read_text())["s"]["home"], 5000)

    def test_each_law_opens_with_its_own_currency_and_address(self):
        for law, name, sign in (("IT", "italy", "€"), ("LU", "luxembourg", "€"), ("FR", "france", "€"), ("GB", "england", "£"), ("IE", "ireland", "€")):
            pg = self.open(); self.new(pg, law=law); pg.fill("#home", "900000"); pg.click("#p-kids")
            self.assertTrue(pg.url.endswith("#" + name)); self.assertIn(sign, pg.inner_text("#res"))
            self.assertNotIn("€" if sign == "£" else "£", pg.inner_text("#res")); self.assertEqual(self.errors, [])

    def test_each_law_speaks_its_own_language(self):
        words = {"IT": ("it", "tolti i debiti"), "LU": ("fr", "réserve"), "FR": ("fr", "réserve"), "GB": ("en", "Estate after debts"), "IE": ("en", "legal right share")}
        pg = self.open("en"); self.new(pg, law="IT")
        for law, (lang, word) in words.items():
            pg.click(f"#j{law}")
            self.assertEqual(pg.evaluate("document.documentElement.lang"), lang)
            self.assertIn(word.lower(), pg.inner_text("#key").lower())
        pg.click("header [data-lang=it]"); pg.click("#p-kids")
        self.assertEqual(pg.evaluate("document.documentElement.lang"), "it")
        pg.click("#back"); pg.click("#plist [data-a=open]")
        self.assertEqual(pg.evaluate("document.documentElement.lang"), "en")

    def test_profiles_saved_under_the_old_name_survive(self):
        pg = self.open()
        pg.evaluate("""localStorage.setItem('eredita-profili-v2', JSON.stringify([{id:'a',name:'Old',s:{J:'LU',kids:2},t:1}]))""")
        pg.reload(); self.assertIn("Old", pg.inner_text("#plist")); pg.click("#plist [data-a=open]")
        self.assertEqual(pg.get_attribute("#jLU", "aria-pressed"), "true")
        self.assertIsNone(pg.evaluate("localStorage.getItem('eredita-profili-v2')"))

    def test_every_example_opens_and_gives_the_data_back(self):
        pg = self.open(); self.new(pg); pg.fill("#home", "123456"); n = pg.locator("#cb button").count()
        self.assertEqual(n, 14)
        for law in ("IT", "LU", "FR", "GB", "IE"):
            pg.click(f"#j{law}")
            for i in range(n):
                pg.click(f"#c{i}"); self.assertGreater(len(pg.inner_text("#cn")), 60); self.assertGreater(len(pg.inner_text("#res")), 20)
        pg.click("#cx"); pg.click("#jIT"); self.assertEqual(pg.input_value("#home"), "123.456"); self.assertEqual(self.errors, [])

    def test_the_ai_and_responsibility_notes_are_there_in_every_language(self):
        words = {"it": ("intelligenza artificiale", "non risponde"), "en": ("written by an AI", "not responsible"), "fr": ("intelligence artificielle", "pas responsable")}
        for lang, (ai, resp) in words.items():
            pg = self.open(lang); self.assertIn(ai if lang != "en" else "Made with AI", pg.inner_text("#start"))
            self.new(pg); pg.click(f"header [data-lang={lang}]"); t = pg.inner_text("#about")
            self.assertIn(ai, t); self.assertIn(resp, t)
            self.assertEqual(pg.locator("#about a:visible").count(), 4)

    def test_choice_of_law_needs_the_nationality(self):
        pg = self.open(); self.new(pg); pg.select_option("#resi", "FR"); pg.select_option("#sc", "GB")
        self.assertIn("legge francese", pg.inner_text("#lex")); pg.check("#nGB")
        self.assertIn("legge inglese", pg.inner_text("#lex"))

    def test_hostile_file_is_cleaned(self):
        f = pathlib.Path(tempfile.mkdtemp()) / "x.json"
        f.write_text(json.dumps({"app": "inheritance-calculator-tool", "name": "<img src=x>", "s": {"kids": "<img>", "dons": [{"to": '"><img>', "val": 1}], "will": {'"><img>': 5}, "aH": '"><img>'}}))
        pg = self.open(); pg.set_input_files("#pfile", str(f)); pg.wait_for_selector(".pf"); pg.click("#plist [data-a=open]")
        self.assertEqual(pg.locator("img").count(), 0); self.assertEqual(self.errors, [])

    def test_security_the_browser_refuses_other_sites_and_foreign_scripts(self):
        pg = self.open("en"); self.new(pg)
        refused = []; pg.on("requestfailed", lambda q: refused.append((q.url, q.failure)))
        self.assertEqual(pg.evaluate("fetch('https://example.com/').then(()=>'sent',()=>'refused')"), "refused")
        pg.evaluate('''document.body.insertAdjacentHTML('beforeend','<img src="https://example.com/a.png"><div id="hx" onclick="window.bad=1">x</div>');
            const x=document.createElement('script');x.textContent='window.bad=1';document.body.append(x);document.getElementById('hx').click()''')
        pg.wait_for_timeout(200); self.assertIsNone(pg.evaluate("window.bad ?? null"))
        # the picture was tried, and stopped by the page's own policy before leaving the browser
        self.assertEqual(refused, [("https://example.com/a.png", "csp")]); self.net.clear()

    def test_security_a_hostile_profile_runs_nothing_anywhere(self):
        bad = '"><img src=x onerror="window.bad=1"><script>window.bad=1</script>'
        f = pathlib.Path(tempfile.mkdtemp()) / "x.json"
        s = {k: bad for k in ("J", "part", "kids", "home", "age", "reg", "opt", "aH", "aI", "ex", "prev", "act", "pc")}
        s.update(dons=[{"to": "F1", "val": bad, "mode": bad, "y": bad, "a": bad, "nuda": True}, {"to": bad, "val": 1}], will={bad: 50, "__proto__": 5}, hasW=True, kids=2)
        f.write_text(json.dumps({"app": "inheritance-calculator-tool", "name": bad, "s": s}))
        pg = self.open("en"); before = pg.locator("script").count(); pg.set_input_files("#pfile", str(f)); pg.wait_for_selector(".pf")
        pg.click("#plist [data-a=ren]"); pg.click("#plist [data-a=rs]"); pg.click("#plist [data-a=open]")
        for law in ("LU", "FR", "GB", "IE", "IT"): pg.click(f"#j{law}")
        pg.evaluate("dispatchEvent(new Event('beforeprint'))"); pg.wait_for_timeout(100)
        self.assertEqual((pg.locator("img").count(), pg.locator("script").count(), pg.evaluate("window.bad ?? null")), (0, before, None)); self.assertEqual(self.errors, [])

    def test_a_gift_of_the_bare_ownership_in_italy(self):
        pg = self.open("en"); self.new(pg); pg.click("header [data-lang=en]"); pg.click("#p-kids"); pg.click("#addD"); pg.fill("#dv0", "200000")
        pg.check("#db0"); self.assertTrue(pg.is_checked("#di0")); pg.fill("#da0", "80")
        t = pg.inner_text("#tax"); self.assertIn("taxed on 75%", t); self.assertIn("4,500", t); self.assertIn("full value of the property", pg.inner_text("#why"))
        pg.click("#uv summary"); self.assertEqual(pg.locator("#uv tbody tr").count(), 18)
        self.assertTrue(pg.evaluate("document.querySelector('#uv table').scrollWidth<=document.querySelector('#uv').clientWidth"))
        pg.click("#back"); pg.click("#plist [data-a=open]"); self.assertEqual(pg.input_value("#da0"), "80")
        pg.evaluate("dispatchEvent(new Event('beforeprint'))"); pg.click("header [data-lang=en]"); pg.evaluate("dispatchEvent(new Event('beforeprint'))")
        self.assertIn("giver aged 80", pg.text_content("#paper")); pg.click("#jFR"); self.assertEqual(pg.locator("#db0").count(), 0); self.assertEqual(self.errors, [])

    def test_whose_child_each_one_is(self):
        pg = self.open("en"); self.new(pg); pg.click("header [data-lang=en]"); pg.fill("#home", "0"); pg.fill("#mov", "600000")
        for _ in range(2): pg.click("#p-kids")
        self.assertEqual(pg.locator("[data-o]").count(), 0)  # nobody to be the other parent
        pg.select_option("#part", "spouse"); self.assertEqual(pg.locator("[data-o=ori]").count(), 2)
        pg.select_option("#ori-1", "s"); t = pg.inner_text("#res"); self.assertIn("300,000", t); self.assertNotIn("Child 2", t)
        self.assertIn("did not adopt", pg.inner_text("#why"))
        pg.select_option("#ori-1", "b"); self.assertIn("Child 2", pg.inner_text("#res"))
        pg.select_option("#ori-1", "s"); pg.click("#back"); pg.click("#plist [data-a=open]"); self.assertEqual(pg.input_value("#ori-1"), "s")
        pg.select_option("#part", "none"); self.assertEqual(pg.input_value("#ori-1"), "s")  # never turned into an heir in silence
        pg.click("#m-kids"); pg.click("#p-kids"); self.assertEqual(pg.locator("[data-o]").count(), 0)
        self.assertEqual(self.errors, [])

    def test_the_old_tick_about_another_relationship_is_kept(self):
        pg = self.open("en"); pg.evaluate("localStorage.setItem('inheritance-profiles', JSON.stringify([{id:'a',name:'Old',s:{J:'FR',part:'spouse',kids:2,mix:true},t:1}]))")
        pg.reload(); pg.click("#plist [data-a=open]"); self.assertEqual((pg.input_value("#ori-0"), pg.input_value("#ori-1")), ("d", "b")); self.assertFalse(pg.is_visible("#optR"))

    def test_report_leaves_the_profile_name_out(self):
        pg = self.open(); self.new(pg, "SecretName"); pg.fill("#rmsg", "test"); pg.click("#rinc")
        self.assertNotIn("SecretName", pg.evaluate("(()=>{navigator.clipboard.writeText=()=>Promise.reject();document.querySelector('#rcopy').click();return new Promise(r=>setTimeout(()=>r(document.querySelector('#rout').value),200))})()"))

    def test_the_paper_copy_holds_the_case_and_nothing_else(self):
        for law, name, sign in (("IT", "Figlio 1", "€"), ("LU", "Enfant 1", "€"), ("FR", "Enfant 1", "€"), ("GB", "Child 1", "£"), ("IE", "Child 1", "€")):
            pg = self.open(); self.new(pg, "SecretName", law); pg.click("#c10")
            pg.evaluate("window.print=()=>{window.printed=true}"); pg.click("#print")
            self.assertTrue(pg.evaluate("window.printed")); self.assertFalse(pg.is_visible("#paper"))
            pg.emulate_media(media="print"); self.assertTrue(pg.is_visible("#paper")); self.assertFalse(pg.is_visible("#f"))
            t = pg.inner_text("#paper")
            for x in (name, "100%", sign, "https://giopas.github.io/inheritance-calculator-tool/", "Inheritance Calculator Tool", VERSION): self.assertIn(x, t)
            foot = pg.inner_text("#paper tfoot"); self.assertIn(VERSION, foot); self.assertIn(str(datetime.date.today().year), foot); self.assertRegex(foot, "(?i)AI|artifici")
            self.assertNotIn("SecretName", t); self.assertNotIn("undefined", t); self.assertNotIn("NaN", t)
            self.assertEqual(pg.locator("#paper ol li").count(), pg.locator("#why li").count())
            pg.emulate_media(media="screen"); pg.click("#back"); self.assertEqual(pg.inner_html("#paper"), "")
            self.assertEqual((self.errors, self.net), ([], []))

    def walk(self, lang):
        random.seed(4); pg = self.open(lang); self.assertEqual(pg.evaluate("document.documentElement.lang"), lang)
        self.new(pg)
        for i in range(14): pg.click(f"#c{i}")
        pg.click("#cx")
        for _ in range(200):
            pg.click(random.choice(["#jIT", "#jLU", "#jFR", "#jGB", "#jIE"])); pg.click(f"header [data-lang={lang}]"); pg.select_option("#part", index=random.randrange(3))
            for x in random.sample(STEPS, 3): pg.click(("#p-" if random.random() < .45 else "#m-") + x)
            if pg.locator("[data-o]").count(): pg.locator("[data-o]").last.select_option(index=random.randrange(2)); pg.locator("[data-o=ori]").count() and pg.locator("[data-o=ori]").first.select_option(index=random.randrange(3))
            if random.random() < .3: pg.click("#rel")
            if random.random() < .4: pg.click("#hasW")
            if random.random() < .3: pg.click("#addD")
            if pg.locator("#db0").count() and random.random() < .5: pg.click("#db0")
            n = pg.locator("[data-w]").count()
            if n and random.random() < .5: pg.locator("[data-w]").nth(random.randrange(n)).click()
            if pg.is_visible("#opt"): pg.select_option("#opt", index=random.randrange(2))
            if random.random() < .3: pg.fill("#home", random.choice(["0", "300000"]))
            if random.random() < .3: pg.evaluate("dispatchEvent(new Event('beforeprint'))")
            for x in ("#act", "#tnrb", "#wusu"):
                if pg.is_visible(x) and random.random() < .5: pg.click(x)
        for law in ("IT", "LU", "FR", "GB", "IE"):
            pg.click(f"#j{law}"); pg.click(f"header [data-lang={lang}]"); pg.select_option("#resi", law)
            for c in ("", "IT", "LU", "FR", "GB", "IE"):
                pg.select_option("#sc", c)
                if c: pg.set_checked(f"#n{c}", True); pg.set_checked(f"#n{c}", False)
        pg.click("#rcopy"); pg.fill("#rmsg", "x"); pg.click("#rcopy"); pg.click("#copy")
        pg.click("#back"); pg.click("[data-a=ren]"); pg.click("[data-a=rs]"); pg.click("[data-a=del]")
        pg.click("#ppriv"); pg.click(f"header [data-lang={lang}]"); pg.click("#back"); pg.click("#back")
        self.assertEqual(pg.evaluate("[...__miss]"), []); self.assertEqual(self.errors, [])
        self.assertLessEqual(pg.evaluate("document.documentElement.scrollWidth"), 390)

    def test_every_sentence_in_italian(self): self.walk("it")
    def test_every_sentence_in_french(self): self.walk("fr")


if __name__ == "__main__":
    unittest.main()
