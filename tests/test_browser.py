#!/usr/bin/env python3
"""The page as a person uses it, in Chromium, from dist/index.html.

    npm run build && python3 tests/test_browser.py --parallel

--parallel runs the tests in several processes, as many as the processors, a few minutes
in all instead of twenty. Without it, name one test to run it alone: Page.test_export_import

Needs Playwright (dev only). CHROME=/path/to/chrome uses an installed browser.
Covers the start screen, profiles, private mode, export and import, a hostile
profile file, and a long random walk in every language that fails if any
sentence has no translation.
"""
import base64, datetime, hashlib, json, os, pathlib, random, re, subprocess, sys, tempfile, unittest
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
VERSION = json.loads((pathlib.Path(__file__).resolve().parent.parent / "package.json").read_text())["version"]

URL = (pathlib.Path(__file__).resolve().parent.parent / "dist/index.html").as_uri()
LAWS = ("IT", "LU", "FR", "DE", "ES", "PT", "GB", "IE", "CH", "LI", "AT", "BE", "NL", "DK", "SE", "FI", "NO", "IS", "PL", "CZ", "SK", "HU", "SI", "HR", "GR", "MT", "RO", "BG", "EE", "LV", "LT", "SC", "NI")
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
        pg.select_option("#pJ", law); pg.fill("#pname", name); pg.click("#pnew"); self.unfold(pg)

    def again(self, pg):  # opens the saved family
        pg.click("#plist [data-a=open]"); self.unfold(pg)

    def unfold(self, pg):  # most tests need every part of the form
        pg.evaluate("document.querySelectorAll('.sec').forEach(x => x.open = true)")

    def test_country_first_then_profile_saved(self):
        pg = self.open()
        pg.click("#pnew"); self.assertTrue(pg.inner_text("#warn"))
        self.new(pg, law="LU"); self.assertEqual(pg.input_value("#law"), "LU")
        pg.click("#p-kids"); pg.fill("#home", "300000"); pg.reload()
        self.assertTrue(pg.is_visible("#start"))
        self.again(pg); self.assertEqual(pg.input_value("#home"), "300.000")
        self.assertEqual((self.errors, self.net), ([], []))

    def test_it_starts_in_the_language_of_the_browser_or_of_the_place(self):
        for locale, zone, lang, words in (("fr-CA", "Europe/Rome", "fr", "Changer de langue"), ("nl-NL", "Europe/Luxembourg", "fr", "Changer de langue"), ("pl-PL", "Europe/Berlin", "de", "Sprache ändern"),
                ("sv-SE", "Atlantic/Canary", "es", "Cambiar idioma"), ("nl-NL", "Europe/Amsterdam", "en", "Change language"), ("en-US", "Europe/Rome", "en", "Change language"), ("pt-BR", "Europe/Rome", "pt", "Mudar idioma"), ("ja", "Europe/Rome", "it", "Cambia lingua")):
            ctx = self.browser.new_context(locale=locale, timezone_id=zone, viewport={"width": 360, "height": 780}); pg = ctx.new_page(); pg.goto(URL)
            self.assertEqual(pg.evaluate("document.documentElement.lang"), lang, (locale, zone)); self.assertIn(words, pg.inner_text("#start .menus")); self.assertLessEqual(pg.evaluate("document.documentElement.scrollWidth"), 360); ctx.close()

    def test_the_form_opens_and_closes_by_sections(self):
        pg = self.open("en"); pg.select_option("#pJ", "IT"); pg.fill("#pname", "Test"); pg.click("#pnew"); is_open = lambda: pg.evaluate("[...document.querySelectorAll('.sec[open]')].map(x=>x.id)")
        self.assertEqual(is_open(), ["famR", "estR"]); self.assertFalse(pg.is_visible("#hasW")); self.assertIn("No will", pg.inner_text("#wilRN"))
        pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.click("#p-kids"); pg.fill("#mov", "300000"); pg.click("#donR summary"); pg.click("#addD"); pg.click("#donR summary")
        self.assertIn("1 · ", pg.inner_text("#donRN")); pg.click("#famR summary"); self.assertIn("Living children: 2", pg.inner_text("#famRN"))
        pg.click("#wilR summary"); pg.check("#hasW"); pg.click("#wilR summary"); self.assertIn("There is a will", pg.inner_text("#wilRN"))
        # the paper copy holds what the closed sections hold, and they stay closed
        before = is_open(); pg.evaluate("dispatchEvent(new Event('beforeprint'))"); t = pg.text_content("#paper"); self.assertIn("Living children: 2", t); self.assertIn("The will", t); self.assertEqual(is_open(), before)
        # an example takes the place of what was entered, and one button brings it back
        pg.select_option("#cb", "3"); self.assertIn("Living children: 0", pg.text_content("#famRN")); pg.click("#cx"); self.assertIn("Living children: 2", pg.inner_text("#famRN")); self.assertEqual(pg.input_value("#cb"), "")
        pg.select_option("#cb", "2"); pg.select_option("#cb", ""); self.assertIn("Living children: 2", pg.inner_text("#famRN")); self.assertEqual(self.errors, [])
        # one short sentence for screen readers, not the whole result
        self.assertEqual(pg.locator("[aria-live]").count(), 0); pg.wait_for_timeout(1100); t = pg.text_content("#say"); self.assertIn("Free share", t); self.assertLess(len(t), 160)

    def test_gifts_insurance_and_use_of_the_home_say_what_to_enter(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.click("#p-kids"); pg.fill("#home", "0"); pg.fill("#mov", "300000"); pg.click("#addD")
        say = lambda: pg.inner_text("#dw0"); self.assertIn("now gets 25,000", say()); pg.select_option("#dm0", "pre"); self.assertIn("ends up with more", say()); self.assertIn("deed of gift", say()); self.assertNotIn("changes nothing", say())
        pg.select_option("#dm0", "imp"); self.assertIn("art. 564", say()); pg.select_option("#dt0", "T"); self.assertEqual(pg.locator("#dm0").count(), 0); self.assertEqual(pg.locator("label[for=dt0]").inner_text(), "Who received the gift")
        pg.select_option("#dt0", "F1"); pg.select_option("#law", "DE"); pg.select_option("#dm0", "pre"); self.assertNotIn("Choose this only", say())
        pg.select_option("#law", "IT"); pg.check("#hasW"); pg.select_option("#part", "none"); [pg.fill(f"#w-F{i}", "50") for i in (1, 2)]; pg.select_option("#dm0", "ord"); self.assertIn("changes nothing", say())
        pg.click("#addL"); self.assertIn("beneficiary", pg.inner_text("label[for=lt0]")); self.assertIn("insurer pays", pg.inner_text("label[for=lv0]")); pg.click("[data-fx=lv0]"); self.assertTrue(pg.is_visible("#fxc")); pg.click("[data-fx=lv0]")
        pg.fill("#home", "200000"); pg.select_option("#part", "spouse"); self.assertIn("Spouse: the law already gives", pg.text_content("#wuh")); self.assertIn("art. 540", pg.inner_text("#will"))
        pg.select_option("#part", "none"); self.assertNotIn("Spouse:", pg.text_content("#wuh")); self.assertIn("does not calculate a will that leaves the use", pg.inner_text("#will")); self.assertEqual(self.errors, [])

    def test_the_look_can_be_chosen_and_is_kept_only_with_a_saved_family(self):
        pg = self.open("en"); ground = lambda: pg.evaluate("getComputedStyle(document.body).backgroundColor"); light = ground(); kept = lambda: pg.evaluate("localStorage.getItem('inheritance-look')")
        pg.select_option("#lookA", "dark"); dark = ground(); self.assertNotEqual(light, dark); self.assertIsNone(kept())
        pg.select_option("#pJ", "IT"); pg.click("#ppriv"); self.assertEqual(pg.input_value("#lookB"), "dark"); pg.select_option("#lookB", "light"); pg.select_option("#lookB", "dark"); self.assertIsNone(kept()); pg.click("#back"); pg.click("#back")
        self.new(pg); pg.select_option("#lookB", "dark"); self.assertEqual(kept(), "dark"); pg.reload(); self.assertEqual((ground(), pg.input_value("#lookA")), (dark, "dark"))
        pg.select_option("#lookA", ""); self.assertEqual(ground(), light); self.assertIsNone(kept())
        # a choice made in another tab is left alone by this one
        pg.evaluate("localStorage.setItem('inheritance-look','light');localStorage.setItem('inheritance-language','de')"); self.again(pg); pg.fill("#home", "5000"); self.assertEqual((kept(), pg.evaluate("localStorage.getItem('inheritance-language')")), ("light", "de")); pg.click("#back")
        pg.select_option("#lookA", "dark"); pg.click("[data-a=del]"); pg.click("[data-a=del]"); self.assertIsNone(kept()); self.assertEqual(self.errors, [])

    def test_the_sources_are_grouped_and_closed_at_first(self):
        pg = self.open("en"); self.new(pg); n = len([x for x in json.loads((pathlib.Path(__file__).resolve().parent.parent / "sources.json").read_text()) if x["J"] in ("IT", "*")])
        self.assertEqual(pg.locator("#srcs .pv").count(), n); self.assertEqual(pg.locator("#srcs details[open]").count(), 0); self.assertNotIn("To be confirmed", pg.inner_text("#srcs")); pg.select_option("#law", "PT"); self.assertIn("To be confirmed: 1", pg.inner_text("#srcs")); pg.select_option("#law", "IT")
        pg.locator("#srcs summary").first.click(); pg.click("#p-kids"); self.assertEqual(pg.locator("#srcs details[open]").count(), 1); self.assertRegex(pg.inner_text("#about"), r"Version \d+\.\d+\.\d+")

    def test_the_text_follows_the_size_chosen_in_the_browser(self):
        for lang in ("en", "de"):
            pg = self.open(lang); pg.evaluate("document.documentElement.style.fontSize='200%'"); self.assertEqual(pg.evaluate("getComputedStyle(document.body).fontSize"), "32px"); wide = lambda: pg.evaluate("document.documentElement.scrollWidth")
            self.assertLessEqual(wide(), 390); self.new(pg); pg.select_option("#cb", "8"); pg.check("#hasW"); pg.click("#addD"); self.assertEqual(pg.evaluate("getComputedStyle(document.querySelector('#home')).fontSize"), "32px"); self.assertLessEqual(wide(), 390, lang)
            # nothing is cut off at the edge, unless it can be moved sideways
            pg.select_option("#part", "spouse"); pg.check("#two"); cut = """[...document.querySelectorAll('main *,.band *')].filter(x=>{if(!x.offsetParent||x.closest('.ox,svg,.seg,option,.vh'))return false;const r=x.getBoundingClientRect();return r.width&&r.right>innerWidth+1}).map(x=>x.tagName+'#'+x.id+'.'+x.className+' '+x.textContent.slice(0,40))"""
            for size in ("125%", "150%", "200%"): pg.evaluate("s=>document.documentElement.style.fontSize=s", size); pg.wait_for_timeout(80); self.assertEqual(pg.evaluate(cut), [], (lang, size))

    def test_on_a_phone_every_step_leads_back_to_the_form(self):
        pg = self.open("en"); self.new(pg); seen = lambda x: pg.evaluate("x=>{const r=document.querySelector(x).getBoundingClientRect();return r.bottom>0&&r.top<innerHeight-60}", x)
        self.assertFalse(pg.is_visible("#resi")); pg.click("#lawB"); self.assertTrue(pg.is_visible("#resi")); pg.check("#nFR"); pg.select_option("#sc", "FR"); pg.locator("#lawD").scroll_into_view_if_needed(); self.assertTrue(seen("#sc"))
        pg.click("#lawD"); pg.wait_for_timeout(100); self.assertFalse(pg.is_visible("#resi")); self.assertTrue(seen("#part")); self.assertIn("French", pg.inner_text("#lawT") + pg.text_content("#lex"))
        pg.fill("#mov", "5000"); pg.click("#go"); pg.wait_for_timeout(150); self.assertFalse(seen("#mov")); self.assertFalse(pg.is_visible("#go"))
        pg.click("#goF"); pg.wait_for_timeout(150); self.assertTrue(seen("#mov")); self.assertEqual(pg.evaluate("document.activeElement.id"), "mov"); self.assertTrue(pg.is_visible("#go")); self.assertEqual(self.errors, [])

    def test_which_couples_inherit_is_explained_for_each_country(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#law", "IT"); self.assertFalse(pg.is_visible("#cplN")); pg.click("#cplD summary"); self.assertIn("for example in Spain", pg.inner_text("#cplN"))
        for law, text in (("FR", "Pacs does not make"), ("GB", "Luxembourg partnership"), ("DE", "Lebenspartnerschaft"), ("IE", "Irish lists")): pg.select_option("#law", law); self.assertIn(text, pg.inner_text("#cplN"))
        self.assertEqual(pg.text_content("#cmpN"), ""); pg.select_option("#part", "p3"); self.assertIn("in one country and not in another", pg.text_content("#cmpN")); self.assertEqual(self.errors, [])

    def test_the_ready_made_will_in_use_is_highlighted(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#part", "p3"); pg.click("#p-kids"); pg.click("#p-kids"); pg.fill("#mov", "300000"); pg.check("#hasW"); on = lambda: pg.evaluate("[...document.querySelectorAll('#will .pre [aria-pressed=true]')].map(x=>x.dataset.w)")
        self.assertEqual(on(), ["law"]); pg.click("[data-w=P]"); self.assertEqual(on(), ["P"]); pg.select_option("#langB", "it"); self.assertEqual(on(), ["P"]); pg.click("[data-w=T]"); self.assertEqual(on(), ["T"])
        pg.fill("#w-T", "5"); self.assertEqual(on(), []); pg.click("[data-w=law]"); self.assertEqual(on(), ["law"]); pg.reload(); self.again(pg); self.assertEqual(on(), ["law"]); self.assertEqual(self.errors, [])

    def test_a_home_bought_in_the_name_of_a_child(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.click("#p-kids"); pg.fill("#mov", "400000"); pg.click("#addD"); pg.select_option("#dt0", "F1"); pg.fill("#dv0", "200000")
        self.assertEqual(pg.locator("#du0").count(), 0); pg.check("#de0"); self.assertTrue(pg.is_checked("#di0")); pg.check("#db0"); self.assertEqual(pg.locator("#da0").count(), 0); pg.select_option("#du0", "a"); pg.fill("#age", "68")
        # half of the use kept by the spouse: no source for the value, so it is explained and no figure is shown anywhere
        pg.check("#hasW"); pg.click("[data-w=C]"); pg.select_option("#du0", "h"); self.assertIn("no ruling", pg.inner_text("#alerts")); self.assertEqual([pg.inner_text(x).strip() for x in ("#res", "#tax", "#key", "#second", "#wmsg")], [""] * 5)
        self.assertNotRegex(pg.inner_text("#will"), "protected share"); self.assertTrue(pg.is_disabled("[data-w=C]")); self.assertIn("Not calculated", pg.inner_text("#dock"))
        pg.evaluate("dispatchEvent(new Event('beforeprint'))"); self.assertIn("no ruling", pg.evaluate("document.getElementById('paper').textContent"))
        pg.uncheck("#hasW"); pg.select_option("#du0", "a"); self.assertIn("170,000", pg.inner_text("#res")); self.assertIn("no gift tax", pg.inner_text("#tax")); self.assertNotIn("NaN", pg.inner_text("main") + pg.inner_text("#dock")); self.assertIn("not of the money", pg.inner_text("#why"))
        pg.evaluate("dispatchEvent(new Event('beforeprint'))"); self.assertIn("home bought in this person's name", pg.evaluate("document.getElementById('paper').textContent"))
        pg.reload(); self.again(pg); self.assertEqual((pg.is_checked("#de0"), pg.input_value("#du0")), (True, "a")); pg.select_option("#law", "FR"); self.assertIn("art. 751 CGI", pg.inner_text("#tax")); self.assertTrue(pg.is_checked("#de0"))
        self.assertLessEqual(pg.evaluate("document.documentElement.scrollWidth"), 390); self.assertEqual(self.errors, [])

    def test_private_mode_writes_nothing(self):
        pg = self.open(); pg.select_option("#pJ", "IT"); pg.click("#ppriv"); pg.fill("#home", "777"); pg.click("#p-kids")
        self.assertEqual(pg.evaluate("JSON.stringify(localStorage)"), "{}")

    def test_a_private_family_can_be_saved(self):
        pg = self.open("en"); self.assertLess(pg.locator("#ppriv").bounding_box()["y"], pg.locator("#pname").bounding_box()["y"]); pg.select_option("#pJ", "IT"); pg.click("#ppriv"); pg.fill("#home", "777"); pg.click("#p-kids")
        pg.click("#kpB"); pg.click("#kpS"); empty = lambda: pg.evaluate("JSON.stringify(localStorage)"); self.assertEqual(empty(), "{}")
        pg.click("#kpB"); self.assertFalse(pg.is_visible("#kpR")); pg.click("#kpB2"); self.assertTrue(pg.is_visible("#kpN")); self.assertEqual(empty(), "{}")
        pg.fill("#kpN", "Kept"); pg.keyboard.press("Enter"); self.assertIn("Kept", pg.inner_text("#who")); self.assertIn("saved in this browser", pg.inner_text("#who")); [self.assertFalse(pg.is_visible(x)) for x in ("#kpB", "#kpB2", "#kpR")]
        # what is entered from now on is saved too, and leaving asks for nothing
        pg.fill("#mov", "888"); pg.click("#back"); self.assertEqual(pg.locator(".pf").count(), 1); self.again(pg); self.assertEqual((pg.input_value("#home"), pg.input_value("#mov")), ("777", "888")); self.assertFalse(pg.is_visible("#kpB"))
        # the next private family starts empty and stays out
        pg.click("#back"); pg.click("#ppriv"); self.assertEqual(pg.input_value("#home"), ""); self.assertTrue(pg.is_visible("#kpB")); self.assertEqual(self.errors, [])

    def test_back_to_the_first_page_from_the_result(self):
        pg = self.open("en"); self.new(pg); pg.fill("#home", "5000"); pg.click("#home2"); self.assertEqual(pg.locator(".pf").count(), 1); self.again(pg); self.assertEqual(pg.input_value("#home"), "5,000")
        # the buttons follow the language also after they were pressed
        pg.select_option("#langB", "it"); self.assertEqual((pg.inner_text("#home2"), pg.inner_text("#back")), ("Torna alla prima pagina", "Profili e Paese")); pg.select_option("#langB", "en")
        # in private mode the first press only warns, on the button that was pressed
        pg.click("#home2"); pg.click("#ppriv"); pg.fill("#home", "777"); pg.click("#home2"); self.assertIn("erase", pg.inner_text("#home2")); self.assertNotIn("erase", pg.inner_text("#back")); self.assertEqual(pg.input_value("#home"), "777")
        pg.click("#back"); self.assertNotIn("erase", pg.inner_text("#home2")); self.assertEqual(pg.input_value("#home"), "777"); pg.click("#home2"); pg.click("#home2"); self.assertTrue(pg.is_visible("#ppriv")); self.assertEqual(self.errors, [])

    def test_export_import(self):
        pg = self.open(); self.new(pg); pg.fill("#home", "5000"); pg.click("#back")
        with pg.expect_download() as d: pg.click("#plist [data-a=exp]")
        f = pathlib.Path(tempfile.mkdtemp()) / "p.json"; d.value.save_as(f)
        pg.set_input_files("#pfile", str(f)); pg.wait_for_function("document.querySelectorAll('.pf').length===2")
        self.assertEqual(json.loads(f.read_text())["s"]["home"], 5000)

    def test_a_house_in_another_country_shows_both_taxes(self):
        pg = self.open("en"); self.new(pg, law="IT"); pg.click("#p-sib"); pg.fill("#mov", "350000"); self.assertEqual(pg.locator("#away").count(), 0)
        pg.click("#addP"); pg.fill("#pv0", "250000"); pg.select_option("#pl0", "FR"); text = pg.inner_text("#away")
        for x in ("Property in another country", "France", "102,888", "What Italy takes off", "12,500", "Taxes of all the countries together"): self.assertIn(x, text)
        self.assertNotIn("ipotecaria", pg.inner_text("#tax")); self.assertEqual(pg.locator("#pc0").count(), 0)
        # Italy asks for the cadastral value, Spain for the region, the United Kingdom for the rate
        pg.select_option("#pl0", "ES"); self.assertIn("information missing", pg.inner_text("#away")); pg.select_option("#pq0", "MD"); self.assertIn("Spain (Madrid)", pg.inner_text("#away"))
        pg.select_option("#pl0", "GB"); self.assertIn("exchange rate", pg.inner_text("#away")); pg.evaluate("document.querySelector('#which').open=true"); pg.fill("#gp", "0.85"); self.assertNotIn("exchange rate", pg.inner_text("#away"))
        pg.select_option("#law", "FR"); pg.select_option("#pl0", "IT"); self.assertEqual(pg.locator("#pc0").count(), 1); self.assertIn("ipotecaria", pg.inner_text("#away"))
        pg.select_option("#law", "IT"); self.assertEqual(pg.locator("#away").count(), 0)
        pg.select_option("#law", "LU"); self.assertIn("Luxembourg does not tax homes and land abroad", pg.inner_text("#away")); pg.reload(); self.again(pg); self.assertEqual(pg.input_value("#pl0"), "IT"); self.assertEqual(self.errors, [])

    def test_who_lived_where_changes_the_tax(self):
        pg = self.open("en"); self.new(pg, law="GB"); pg.click("#p-kids"); pg.fill("#mov", "100000"); self.assertEqual(pg.locator("#tax #unsure").count(), 0)
        pg.click("#addP"); pg.fill("#pv0", "425000"); pg.select_option("#pl0", "PT"); text = pg.inner_text("#tax #unsure"); self.assertIn("not a long-term UK resident, the tax in the United Kingdom is 0 £, not 80,000 £", text.replace("\u00a0", " "))
        pg.evaluate("dispatchEvent(new Event('beforeprint'))"); self.assertIn("0 £, not 80,000 £", pg.text_content("#paper").replace("\u00a0", " ")); pg.evaluate("dispatchEvent(new Event('afterprint'))")
        pg.select_option("#ltr", "no"); self.assertEqual(pg.locator("#tax #unsure").count(), 0); self.assertIn("already left out", pg.inner_text("#tax #away")); self.assertEqual(pg.locator("#sltr").count(), 0)
        pg.reload(); self.again(pg); self.assertEqual(pg.input_value("#ltr"), "no")
        pg.select_option("#ltr", "yes"); pg.fill("#mov", "900000"); pg.select_option("#part", "spouse"); pg.click("#hasW"); pg.click("[data-w=C]"); pg.select_option("#sltr", "dk"); self.assertIn("spouse or civil partner is not", pg.inner_text("#tax #unsure")); pg.select_option("#sltr", "no"); self.assertIn("up to £325,000 in all", pg.text_content("#tax"))
        pg.select_option("#ltr", ""); self.assertIn("count the deceased as a long-term UK resident", pg.inner_text("#tax #unsure")); pg.select_option("#ltr", "yes")
        # Spain and Ireland ask about each heir only when something is abroad
        pg.select_option("#part", "none"); pg.click("#hasW"); pg.select_option("#law", "ES"); self.assertIn("counted as living in Spain", pg.inner_text("#mis")); pg.click("#xn-F1"); self.assertIn("left out", pg.text_content("#tax .how"))
        pg.select_option("#law", "IE"); self.assertEqual(pg.locator("#xn-F1").count(), 0); pg.click("#nir"); self.assertTrue(pg.is_checked("#xn-F1")); self.assertIn("left out", pg.text_content("#tax .how"))
        pg.select_option("#pl0", ""); pg.click("#nir"); self.assertEqual(pg.locator("#nir").count(), 0); self.assertEqual(self.errors, [])

    def test_a_draft_in_equal_parts_and_the_other_wills(self):
        pg = self.open("en"); self.new(pg, law="GB"); [pg.click("#p-kids") for _ in range(3)]; pg.fill("#mov", "300000"); pg.click("#hasW"); self.assertEqual(pg.input_value("#w-F1"), "33.33")
        t = pg.inner_text("#draft .dw"); self.assertIn("in equal parts", t); self.assertNotIn("%", t); self.assertNotIn("I cancel every will", t); self.assertIn("whether you have made other wills", pg.inner_text("#draft"))
        pg.select_option("#pw", "all"); self.assertIn("I cancel every will", pg.inner_text("#draft .dw")); pg.select_option("#pw", "some"); self.assertNotIn("I cancel every will", pg.inner_text("#draft .dw")); self.assertIn("read the two wills together", pg.inner_text("#draft"))
        pg.fill("#w-F1", "33.33"); self.assertIn("33.33%", pg.inner_text("#draft .dw")); self.assertEqual(self.errors, [])

    def test_a_profile_travels_as_a_code(self):
        import gzip
        def until(js):
            for _ in range(200):
                if pg.evaluate(js): return
                pg.wait_for_timeout(50)
            self.fail(js)
        def make(pw=""):
            pg.click("#plist [data-a=code] >> nth=0"); pg.fill("#cpw", pw); pg.click("#cgo"); pg.wait_for_selector("#ptxt"); return pg.input_value("#ptxt")
        count = lambda n: until(f"document.querySelectorAll('.pf').length==={n}")
        says = lambda t: until(f"document.querySelector('#pcst').textContent.includes('{t}')")
        saved = "Object.values(localStorage).map(x=>{try{return JSON.parse(x)}catch{}}).find(Array.isArray).map(p=>JSON.stringify(p.s))"
        pg = self.open("en"); self.new(pg); pg.fill("#home", "5000"); pg.click("#back")
        code = make(); self.assertRegex(code, r"^ICT1\.[\w-]+$"); self.assertLess(len(code), 1500)
        # a messenger may wrap the text or put words around it
        pg.fill("#pcode", "Here it is: " + "\n".join(code[i:i + 60] for i in range(0, len(code), 60))); pg.click("#pcodeB"); count(2)
        a, b = pg.evaluate(saved); self.assertEqual(json.loads(a)["home"], 5000); self.assertEqual(json.loads(a), json.loads(b))
        # a code cut short, a foreign text and one that unpacks to a huge text change nothing
        bomb = "ICT1." + base64.urlsafe_b64encode(gzip.compress(bytes(30_000_000))).decode().rstrip("=")
        for bad in (code[:-20], "hello", "ICT1.%%%", "ICT0.e30", "ICT2.AAAA", bomb):
            pg.fill("#pcode", bad); pg.click("#pcodeB"); says("not complete or not valid"); self.assertEqual(pg.locator(".pf").count(), 2)
        # with a password: nothing readable in the code, never twice the same, and it opens only with that password
        one = make("two words è"); two = make("two words è"); self.assertTrue(one.startswith("ICT2.")); self.assertNotEqual(one, two)
        pg.fill("#pcode", one); pg.click("#pcodeB"); says("locked"); pg.fill("#ppw", "two words e"); pg.click("#pcodeB"); says("not right"); self.assertEqual(pg.locator(".pf").count(), 2)
        pg.fill("#ppw", "two words e\u0300"); pg.click("#pcodeB"); count(3); self.assertEqual(pg.input_value("#ppw"), ""); self.assertNotIn("two words", json.dumps(pg.evaluate("({...localStorage})")))
        # changing the password takes the old code away
        make("x"); pg.fill("#cpw", "y"); self.assertEqual(pg.input_value("#ptxt"), "")
        # a browser that cannot make texts smaller still gives a code, and the other one opens it
        pg.evaluate("window.CompressionStream=undefined"); plain = make(); self.assertTrue(plain.startswith("ICT0.")); pg.fill("#pcode", plain); pg.click("#pcodeB"); count(4); self.assertEqual(self.errors, [])

    def test_names_typed_by_the_person(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.click("#p-kids"); pg.fill("#home", "300000"); pg.click("#addP"); pg.fill("#pv0", "200000"); pg.check("#pn0"); pg.click("#addI"); pg.fill("#iv0", "5000")
        pg.click("#nmD summary"); self.assertEqual(pg.locator("#nms input").count(), 3); pg.check("#hasW"); self.assertEqual(pg.locator("#nms input").count(), 6)
        nasty = "Anna <img src=x onerror=alert(1)> & Co"; pg.fill("#nm-F1", nasty); pg.fill("#hn", "Oak Street"); pg.fill("#pm0", "Lake <b>house</b>"); pg.fill("#im0", "Piano")
        # a gift too: its heading follows the name, and the name is next to what the person already received
        pg.click("#addD"); pg.select_option("#dt0", "F2"); pg.fill("#dv0", "20000"); self.assertIn("Gift 1", pg.inner_text("#dons")); pg.focus("#gm0"); pg.keyboard.type("Boat <i>x</i>")
        self.assertEqual(pg.evaluate("document.activeElement.id"), "gm0"); self.assertIn("Boat <i>x</i>", pg.inner_text("#dons")); self.assertIn("already given (Boat <i>x</i>)", pg.inner_text("#res")); self.assertEqual(pg.locator("#res small i, #dons i").count(), 0)
        # the label changes while typing, and the cursor stays where it is
        pg.focus("#nm-F2"); pg.keyboard.type("Zoe"); self.assertEqual(pg.evaluate("document.activeElement.id"), "nm-F2"); pg.keyboard.type("X"); self.assertEqual(pg.input_value("#nm-F2"), "ZoeX")
        w = pg.inner_text("#will"); [self.assertIn(x, w) for x in ("Oak Street goes to", "Lake <b>house</b> goes to", "Piano goes to", nasty, "ZoeX")]
        pg.select_option("#pt0", label="ZoeX"); self.assertIn("ZoeX Child 2", pg.inner_text("#res")); self.assertIn("ZoeX", pg.inner_html("#tree")); self.assertIn("Anna", pg.inner_html("#tree"))
        self.assertEqual(pg.locator("#app img[src=x], #tree img, #tree b").count(), 0); self.assertIn("Lake <b>house</b>", pg.inner_text("#uv"))
        pg.evaluate("dispatchEvent(new Event('beforeprint'))"); t = pg.text_content("#paper"); [self.assertIn(x, t) for x in (nasty, "ZoeX", "Oak Street", "Lake <b>house</b>", "Piano", "Boat <i>x</i>")]; self.assertEqual(pg.locator("#paper img").count(), 0)
        # a report to the author and the shared link hold no name
        pg.fill("#rmsg", "x"); pg.click("#rinc"); r = pg.evaluate("(()=>{navigator.clipboard.writeText=()=>Promise.reject();document.querySelector('#rcopy').click();return new Promise(r=>setTimeout(()=>r(document.querySelector('#rout').value),200))})()")
        self.assertIn('"kids":2', r); [self.assertNotIn(x, r) for x in ("Anna", "Zoe", "Oak", "Lake", "Piano", "Boat", "Test")]
        pg.evaluate("Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{window.sent=d}})"); pg.click("[data-share] >> visible=true >> nth=0"); [self.assertNotIn(x, json.dumps(pg.evaluate("window.sent"))) for x in ("Anna", "Zoe", "Oak", "Boat")]
        # saved with the family, in every language; a person who leaves the family takes the name away
        pg.reload(); self.again(pg); self.assertEqual(pg.input_value("#hn"), "Oak Street"); self.assertEqual(pg.input_value("#pm0"), "Lake <b>house</b>"); self.assertEqual(pg.input_value("#gm0"), "Boat <i>x</i>"); pg.select_option("#langB", "de"); self.assertIn("ZoeX Kind 2", pg.inner_text("#res"))
        pg.click("#nmD summary"); pg.fill("#nm-C", "Maria"); pg.select_option("#part", "p3"); self.assertEqual(pg.input_value("#nm-P"), "Maria"); pg.select_option("#part", "spouse"); self.assertIn("Maria", pg.inner_text("#res")); self.assertEqual(pg.locator("#copy").count(), 0)
        pg.click("#m-kids"); pg.click("#p-kids"); self.assertNotIn("ZoeX", pg.inner_text("#res")); self.assertEqual(self.errors, [])

    def test_the_printed_copy_has_page_numbers(self):
        import io
        pg = self.open("en"); self.new(pg); self.assertIn("counter(page)", pg.evaluate("[...document.styleSheets].flatMap(x=>[...x.cssRules]).map(x=>x.cssText).join(' ')"))
        # reading the PDF needs pypdf, which is not installed everywhere
        try: import pypdf
        except ImportError: return
        pg.select_option("#cb", "3"); pages = pypdf.PdfReader(io.BytesIO(pg.pdf(prefer_css_page_size=True, format="A4"))).pages; self.assertGreater(len(pages), 2)
        for i, p in enumerate(pages): self.assertRegex(p.extract_text(), rf"(?<!\d){i + 1} ?/ ?{len(pages)}(?!\d)"); self.assertIn("version", p.extract_text())

    def test_the_rate_field_and_regions_that_do_not_exist(self):
        pg = self.open("en"); self.new(pg); pg.click("#p-sib"); pg.click("#addP"); pg.select_option("#pl0", "GB"); self.assertNotEqual(pg.evaluate("document.querySelector('#gbR').style.display"), "none")
        for ca in ("toString", "constructor", "__proto__", ["MD"]):
            code = "ICT0." + base64.urlsafe_b64encode(json.dumps({"app": "eredita", "name": "x", "s": {"J": "ES", "sib": 1, "ca": ca, "cl": ca, "props": [{"v": 100000, "at": "ES", "ca": ca}], "nm": {"S1": 5, "__proto__": "a", "home": "a\u202eb\n"}}}).encode()).decode().rstrip("=")
            pg.click("#back"); n = pg.locator(".pf").count(); pg.fill("#pcode", code); pg.click("#pcodeB"); pg.wait_for_selector(f".pf >> nth={n}"); pg.locator("#plist [data-a=open]").first.click(); self.unfold(pg)
            self.assertEqual(pg.input_value("#ca"), "MD"); self.assertEqual(pg.input_value("#hn"), "ab"); self.assertIn("100,000", pg.inner_text("#res")); self.assertEqual(self.errors, [])
        # a code on the screen goes away with its family
        pg.click("#back"); pg.click("#plist [data-a=code] >> nth=0"); pg.click("#cgo"); pg.wait_for_selector("#ptxt"); pg.click("#plist [data-a=del] >> nth=0"); pg.click("#plist [data-a=del] >> nth=0"); self.assertEqual(pg.inner_html("#pout"), "")

    def test_sharing_the_app_sends_only_the_link_and_a_fixed_text(self):
        app = json.loads((pathlib.Path(__file__).resolve().parent.parent / "package.json").read_text())["config"]["app"]
        for lang, word in (("en", "Who inherits"), ("it", "Chi eredita"), ("de", "Wer erbt")):
            pg = self.open(lang); pg.evaluate("Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{window.sent=d}})")
            self.new(pg); pg.fill("#home", "123457"); pg.click("[data-share] >> visible=true >> nth=0"); sent = pg.evaluate("window.sent")
            self.assertEqual(sorted(sent), ["text", "title", "url"]); self.assertEqual(sent["url"], app); self.assertTrue(sent["text"].startswith(word)); self.assertNotIn("123457", json.dumps(sent))
            # without a share window: links and a text to copy, with the same content
            pg.evaluate("Object.defineProperty(navigator,'share',{configurable:true,value:undefined})"); pg.click("[data-share] >> visible=true >> nth=0")
            link = pg.get_attribute("[data-shout] a >> visible=true", "href"); self.assertTrue(link.startswith("https://wa.me/?text=")); self.assertNotIn("123457", link)
            self.assertIn(app, __import__("urllib.parse").parse.unquote(link)); self.assertEqual(self.errors, [])

    def test_each_law_opens_with_its_own_currency_and_address(self):
        for law, name, sign in (("IT", "italy", "€"), ("LU", "luxembourg", "€"), ("FR", "france", "€"), ("DE", "germany", "€"), ("ES", "spain", "€"), ("PT", "portugal", "€"), ("GB", "england", "£"), ("IE", "ireland", "€"), ("CH", "switzerland", "CHF"), ("LI", "liechtenstein", "CHF"), ("AT", "austria", "€"), ("BE", "belgium", "€"), ("NL", "netherlands", "€"), ("DK", "denmark", "DKK"), ("SE", "sweden", "SEK"), ("FI", "finland", "€"), ("NO", "norway", "NOK"), ("IS", "iceland", "ISK"), ("PL", "poland", "PLN"), ("CZ", "czechia", "CZK"), ("SK", "slovakia", "€"), ("HU", "hungary", "HUF"), ("SI", "slovenia", "€"), ("HR", "croatia", "€"), ("GR", "greece", "€"), ("MT", "malta", "€"), ("RO", "romania", "RON"), ("BG", "bulgaria", "€"), ("EE", "estonia", "€"), ("LV", "latvia", "€"), ("LT", "lithuania", "€"), ("SC", "scotland", "£"), ("NI", "northern-ireland", "£")):
            pg = self.open(); self.new(pg, law=law); pg.fill("#home", "900000"); pg.click("#p-kids")
            self.assertTrue(pg.url.endswith("#" + name)); self.assertIn(sign, pg.inner_text("#res"))
            self.assertNotIn("€" if sign == "£" else "£", pg.inner_text("#res")); self.assertEqual(self.errors, [])

    def test_countries_are_in_one_list_in_alphabetical_order(self):
        pg = self.open("en"); first = {}
        for lang in ("en", "it", "fr", "de", "es", "pt"):
            pg.select_option("#langA", lang)
            for box in ("#pJ", "#law", "#resi", "#sc"):
                got = pg.evaluate("b=>[...document.querySelectorAll(b+' option')].filter(x=>x.value&&x.value!=='ZZ').map(x=>x.text)", box)
                self.assertEqual(got, pg.evaluate("([a,l])=>[...a].sort(new Intl.Collator(l).compare)", [got, lang]), (lang, box))
            first[lang] = pg.evaluate("[...document.querySelectorAll('#pJ option')].slice(0,2).map(x=>x.text)"); self.assertEqual(pg.locator("#pJ option").count(), len(LAWS) + 1)
        self.assertEqual(first["it"][1], "Austria"); self.assertEqual(first["de"][1], "Belgien"); self.assertEqual(first["fr"][0], "Choisissez le pays")
        pg.select_option("#langA", "en"); pg.click("#ppriv"); self.assertEqual(pg.inner_text("#warn"), "Choose the country first."); self.assertEqual(pg.evaluate("document.activeElement.id"), "pJ")
        # the choice stays when the language changes, and the page remembers it on the way back
        pg.select_option("#pJ", "SE"); pg.select_option("#langA", "fr"); self.assertEqual(pg.input_value("#pJ"), "SE"); pg.click("#ppriv"); self.assertEqual(pg.input_value("#law"), "SE"); self.assertEqual(self.errors, [])

    def test_questions_of_the_new_countries(self):
        pg = self.open("en"); self.new(pg, law="SK"); pg.fill("#mov", "400000"); pg.click("#p-kids"); pg.click("#p-kids"); free = lambda: pg.inner_text("#key"); a = free()
        pg.select_option("#skn", index=1); self.assertNotEqual(free(), a); self.assertIn("1/8", pg.inner_text("#res")); self.assertIn("new Civil Code, for deaths from 1 July 2027", pg.inner_text("#res"))
        pg.select_option("#law", "SC"); pg.select_option("#part", "spouse"); pg.fill("#home", "300000"); self.assertTrue(pg.is_visible("#mor")); self.assertTrue(pg.is_visible("#fur")); self.assertIn("466,667", pg.inner_text("#res"))
        pg.select_option("#law", "IT"); self.assertFalse(pg.is_visible("#mor")); self.assertFalse(pg.is_visible("#skn")); self.assertEqual(self.errors, [])

    def test_kroner_examples_and_fixed_sums(self):
        pg = self.open("en"); self.new(pg, law="DK"); pg.select_option("#cb", "0"); self.assertEqual(pg.input_value("#home"), "3,000,000")
        # an example nobody changed follows the country; amounts typed by the person stay as they are
        pg.select_option("#law", "FI"); self.assertEqual(pg.input_value("#home"), "300,000"); pg.select_option("#law", "IS"); self.assertEqual(pg.input_value("#home"), "30,000,000")
        pg.fill("#home", "1234567"); pg.select_option("#law", "DK"); self.assertEqual(pg.input_value("#home"), "1,234,567")
        pg.select_option("#law", "IT"); pg.select_option("#cb", "0"); pg.evaluate("document.getElementById('which').open=true"); pg.select_option("#resi", "NO"); self.assertEqual(pg.input_value("#home"), "3,000,000"); pg.select_option("#law", "DK")
        # Denmark, small estate with shared property: the spouse reaches a fixed amount. With a will on top, no figures
        pg.fill("#home", "300000"); pg.fill("#mov", "200000"); pg.select_option("#reg", "com"); self.assertIn("It is DKK 980,000 in 2027", pg.inner_text("#res")); self.assertEqual(pg.inner_text("#alerts").strip(), "")
        pg.check("#hasW"); self.assertIn("reach DKK 980,000", pg.inner_text("#alerts")); self.assertEqual(pg.inner_text("#res").strip(), ""); pg.uncheck("#hasW")
        # Norwegian law chosen by someone who lived in Italy: the fixed sums need the exchange rate
        pg.select_option("#law", "IT"); pg.select_option("#cb", "0"); pg.evaluate("document.getElementById('which').open=true"); pg.check("#nNO"); pg.select_option("#sc", "NO")
        self.assertIn("type the exchange rate", pg.inner_text("#alerts")); pg.click("#gbB"); pg.fill("#nop", "11.5"); self.assertNotIn("exchange rate", pg.inner_text("#alerts")); self.assertIn("37.5%", pg.inner_text("#res"))
        # Swedish law protects the spouse with a fixed sum also when there are no children
        pg.uncheck("#nNO"); pg.check("#nSE"); pg.select_option("#sc", "SE"); pg.select_option("#cb", "3"); pg.evaluate("document.getElementById('which').open=true"); pg.check("#nSE"); pg.select_option("#sc", "SE"); self.assertIn("type the exchange rate", pg.inner_text("#alerts")); self.assertEqual(self.errors, [])

    def test_the_language_stays_when_the_country_changes(self):
        legal = {"IT": "legittima", "LU": "réserve", "FR": "réserve", "DE": "Pflichtteil", "ES": "legítima", "PT": "legítima"}
        pg = self.open("en"); self.new(pg, law="IT"); pg.click("#p-kids"); lang = lambda: pg.evaluate("document.documentElement.lang")
        for law in LAWS:
            pg.select_option("#law", law); self.assertEqual(lang(), "en"); self.assertIn("Estate after debts", pg.inner_text("#key"))
            # the legal name in the language of the country stays next to the plain words
            if law in legal: self.assertIn(legal[law].lower(), pg.inner_text("#key").lower(), law)
        pg.select_option("#langB", "it"); pg.select_option("#law", "FR"); self.assertEqual(lang(), "it")
        pg.click("#back"); pg.select_option("#pJ", "DE"); self.assertEqual(lang(), "it"); self.again(pg); self.assertEqual(lang(), "it")
        # a language chosen by hand is remembered with the saved families, and forgotten with the last one
        pg.reload(); self.assertEqual(lang(), "it"); pg.click("#plist [data-a=del]"); pg.click("#plist [data-a=del]"); pg.reload(); self.assertEqual(lang(), "en")
        self.assertIsNone(pg.evaluate("localStorage.getItem('inheritance-language')"))
        pg.select_option("#langA", "de"); pg.select_option("#pJ", "IT"); pg.click("#ppriv"); pg.select_option("#langB", "fr"); self.assertEqual(lang(), "fr"); self.assertIsNone(pg.evaluate("localStorage.getItem('inheritance-language')"))

    def test_profiles_saved_under_the_old_name_survive(self):
        pg = self.open()
        pg.evaluate("""localStorage.setItem('eredita-profili-v2', JSON.stringify([{id:'a',name:'Old',s:{J:'LU',kids:2},t:1}]))""")
        pg.reload(); self.assertIn("Old", pg.inner_text("#plist")); self.again(pg)
        self.assertEqual(pg.input_value("#law"), "LU")
        self.assertIsNone(pg.evaluate("localStorage.getItem('eredita-profili-v2')"))

    def test_every_example_opens_and_gives_the_data_back(self):
        pg = self.open(); self.new(pg); pg.fill("#home", "123456"); n = pg.locator("#cb option").count() - 1
        self.assertEqual(n, 17)
        for law in LAWS:
            pg.select_option("#law", law)
            for i in range(n):
                pg.select_option("#cb", str(i)); self.assertGreater(len(pg.inner_text("#cn")), 60); self.assertGreater(len(pg.inner_text("#res")), 20)
        pg.click("#cx"); pg.select_option("#law", "IT"); self.assertEqual(pg.input_value("#home"), "123.456"); self.assertEqual(self.errors, [])

    def test_the_ai_and_responsibility_notes_are_there_in_every_language(self):
        words = {"it": ("intelligenza artificiale", "non risponde"), "en": ("written by an AI", "not responsible"), "fr": ("intelligence artificielle", "pas responsable"), "de": ("KI", "haftet"), "es": ("IA", "no responde"), "pt": ("IA", "não é responsável")}
        for lang, (ai, resp) in words.items():
            pg = self.open(lang); self.assertIn(ai if lang != "en" else "Made with AI", pg.inner_text("#start"))
            self.new(pg); pg.select_option("#langB", lang); t = pg.inner_text("#about")
            self.assertIn(ai, t); self.assertIn(resp, t)
            self.assertEqual(pg.locator("#about a:visible").count(), 5)

    def test_choice_of_law_needs_the_nationality(self):
        pg = self.open(); self.new(pg); pg.click("#lawB"); pg.select_option("#resi", "FR"); pg.select_option("#sc", "GB")
        self.assertIn("legge francese", pg.inner_text("#lex")); pg.check("#nGB")
        self.assertIn("legge inglese", pg.inner_text("#lex"))

    def test_the_law_section_changes_the_numbers_above(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#langB", "en"); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.click("#p-kids"); pg.fill("#mov", "900000")
        # lives in France, chose Italian law: one third each, French tax
        pg.click("#lawB"); pg.select_option("#resi", "FR"); pg.select_option("#langB", "en"); before = pg.inner_text("#tax"); pg.check("#nIT"); pg.select_option("#sc", "IT")
        self.assertIn("300,000", pg.inner_text("#res")); self.assertIn("38,194", pg.inner_text("#tax")); self.assertNotEqual(before, pg.inner_text("#tax")); self.assertIn("Italian law", pg.inner_text("#lex"))
        # a country that is not in the app: no shares; living there with Italian law: shares, no tax
        pg.check("#nZZ"); pg.select_option("#sc", "ZZ"); self.assertIn("not in the app", pg.inner_text("#alerts")); self.assertNotIn("300,000", pg.inner_text("#res"))
        pg.select_option("#sc", "IT"); pg.select_option("#resi", "ZZ"); self.assertIn("300,000", pg.inner_text("#res")); self.assertIn("Not calculated", pg.inner_text("#tax"))
        pg.reload(); self.again(pg); self.assertEqual((pg.input_value("#resi"), pg.input_value("#sc"), pg.is_checked("#nZZ")), ("ZZ", "IT", True)); self.assertEqual(self.errors, [])

    def test_a_gift_to_the_spouse_shows_a_warning_in_france_and_luxembourg(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#langB", "en"); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.click("#addD"); pg.fill("#dv0", "50000"); pg.select_option("#opt", "part") if pg.is_visible("#opt") else None
        for law, there in (("IT", False), ("FR", True), ("LU", True)):
            pg.select_option("#law", law); pg.select_option("#langB", "en"); pg.select_option("#dt0", "C")
            self.assertEqual("already made a gift to the spouse" in pg.inner_text("#alerts") + pg.inner_text("#res"), there, law)
        self.assertEqual(self.errors, [])

    def test_an_amount_in_another_currency(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#langB", "en"); pg.click("#p-kids"); pg.click("#p-kids"); pg.click("#addD"); pg.click("#addD")
        # lire: the rate is fixed by law, 1,936.27 for one euro
        pg.click("[data-fx=dv1]"); pg.select_option("#fxc", "ITL"); pg.fill("#fxv", "100.000.000"); self.assertEqual(pg.input_value("#dv1"), "51,646"); self.assertEqual(pg.locator("#fxp").count(), 0)
        # dollars: either rate can be typed, with a comma or a point
        pg.click("[data-fx=mov]"); pg.select_option("#fxc", "USD"); pg.fill("#fxv", "500000"); pg.fill("#fxp", "1,25"); self.assertEqual((pg.input_value("#mov"), pg.input_value("#fxq")), ("400,000", "0.8"))
        pg.fill("#fxq", "0.5"); self.assertEqual((pg.input_value("#mov"), pg.input_value("#fxp")), ("250,000", "2")); pg.fill("#fxd", "2015-03-12"); pg.click(".fx .btn:not(.cu)")
        self.assertIn("500,000 USD · 1 € = 2 USD (12 March 2015)", pg.inner_text("#estR"))
        pg.evaluate("dispatchEvent(new Event('beforeprint'))"); t = pg.evaluate("document.getElementById('paper').textContent"); self.assertIn("250,000\u00a0€ (500,000 USD", t); self.assertIn("51,646\u00a0€ (100,000,000 ITL", t)
        # deleting the first gift keeps the entry with its own gift, also after a reload
        pg.click("[data-del='0']"); pg.reload(); self.again(pg); pg.select_option("#langB", "en"); self.assertIn("100,000,000 ITL", pg.inner_text("#dons")); self.assertIn("500,000 USD", pg.inner_text("#estR"))
        # typed over by hand: the old entry goes away
        pg.fill("#mov", "300000"); self.assertNotIn("USD", pg.inner_text("#estR"))
        for lang in ("it", "fr", "de", "es", "pt"):
            pg.select_option("#langB", lang); pg.click("[data-fx=deb]"); pg.select_option("#fxc", "CHF"); self.assertLessEqual(pg.evaluate("document.documentElement.scrollWidth"), pg.evaluate("innerWidth")); pg.click(".fx .btn:not(.cu)")
        self.assertEqual(self.errors, [])

    def test_english_law_with_amounts_in_euros_asks_for_a_rate(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#langB", "en"); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.fill("#mov", "600000"); self.assertFalse(pg.is_visible("#gp"))
        pg.click("#lawB"); pg.check("#nGB"); pg.select_option("#sc", "GB"); pg.click("#lawD"); self.assertIn("type the exchange rate", pg.inner_text("#alerts")); pg.click("#gbB"); pg.fill("#gp", "0.8")
        self.assertIn("402,500", pg.inner_text("#gpS")); self.assertIn("501,250", pg.inner_text("#res")); self.assertEqual(self.errors, [])

    def test_installed_it_opens_without_internet_and_offers_a_new_version(self):
        import functools, http.server, shutil, threading
        dist = pathlib.Path(__file__).resolve().parent.parent / "dist"; root = pathlib.Path(tempfile.mkdtemp()); web = root / "tool"; shutil.copytree(dist, web); asked = []
        class Quiet(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *a): asked.append(self.path)
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(root))); threading.Thread(target=srv.serve_forever, daemon=True).start()
        ctx = self.browser.new_context(locale="en"); pg = ctx.new_page(); errors = []; pg.on("pageerror", lambda e: errors.append(str(e))); outside = []
        ctx.on("request", lambda q: outside.append(q.url) if "127.0.0.1" not in q.url and not q.url.startswith(("data:", "blob:")) else None)
        def until(js):  # wait_for_function is refused by the page's own security policy
            for _ in range(80):
                if pg.evaluate(js): return
                pg.wait_for_timeout(100)
            self.fail(js)
        try:
            url = f"http://127.0.0.1:{srv.server_port}/tool/"; pg.goto(url); pg.wait_for_selector("#off:not([hidden])"); until("!!navigator.serviceWorker.controller")
            pg.click("#verB"); until("document.getElementById('vst').textContent.includes('latest')")
            # a new version: the page says so, and changes only when the person presses the button
            old = json.loads((dist.parent / "package.json").read_text())["version"]; page = (web / "index.html").read_bytes(); new = page.replace(f'VERSION="{old}"'.encode(), b'VERSION="9.9.9"'); self.assertNotEqual(page, new)
            script = lambda b: base64.b64encode(hashlib.sha256(re.findall(rb"<script[^>]*>([\s\S]*?)</script>", b)[-1]).digest()); new = new.replace(script(page), script(new))
            h = lambda b: hashlib.sha256(b).hexdigest(); sw = (web / "sw.js").read_text(); good = sw.replace(h(page), h(new)).replace(f'VERSION="{old}"', 'VERSION="9.9.9"').replace(f"tool-{old}-", "tool-9.9.9-")
            # first a copy that does not match its fingerprint: it is refused, and the old version stays
            (web / "sw.js").write_text(good); pg.click("#verB"); until("document.getElementById('vst').textContent.includes('could not be saved')"); self.assertTrue(pg.locator("#upd").is_hidden())
            (web / "index.html").write_bytes(new); pg.click("#verB"); until("document.getElementById('updT').textContent.includes('9.9.9')")
            with pg.expect_navigation(): pg.click("#updB")
            pg.wait_for_selector("#done:not([hidden])"); self.assertIn("9.9.9", pg.inner_text("#doneT")); pg.click("#doneX"); self.assertFalse(pg.is_visible("#done"))
            pg.reload(); pg.wait_for_selector("#off:not([hidden])"); pg.wait_for_timeout(300); self.assertFalse(pg.is_visible("#done"))  # said once
            pg.wait_for_selector("#off:not([hidden])"); srv.shutdown(); srv.server_close()
            # no connection at all: it opens, works, and says that it could not check
            pg.goto(url); pg.select_option("#pJ", "IT"); pg.click("#ppriv"); pg.select_option("#langB", "en"); self.assertIn("9.9.9", pg.text_content("#srcd")); self.assertIn("Spouse", pg.inner_text("#part"))
            self.assertEqual((errors, outside), ([], [])); self.assertEqual(sorted(set(asked) - {"/tool/", "/tool/sw.js", "/tool/manifest.webmanifest", "/tool/icon-180.png", "/tool/icon-192.png", "/tool/icon-512.png"}), [])
        finally: ctx.close()

    def test_the_value_of_the_use_for_life_comes_from_the_age(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#langB", "en"); pg.click("#p-kids"); pg.click("#addP"); pg.fill("#pv0", "200000"); self.assertFalse(pg.is_visible("#pa0"))
        pg.check("#pn0"); pg.fill("#pa0", "70"); self.assertIn("120,000", pg.inner_text("#uv")); self.assertIn("120,000", pg.inner_text("#res"))
        pg.fill("#uvV", "100000"); pg.fill("#uvA", "80"); self.assertIn("75,000", pg.inner_text("#uvO")); self.assertEqual(self.errors, [])

    def test_hostile_file_is_cleaned(self):
        f = pathlib.Path(tempfile.mkdtemp()) / "x.json"
        f.write_text(json.dumps({"app": "inheritance-calculator-tool", "name": "<img src=x>", "s": {"kids": "<img>", "dons": [{"to": '"><img>', "val": 1}], "will": {'"><img>': 5}, "aH": '"><img>', "aS": {'"><img>': 50}, "nat": ['"><img>'], "sc": '"><img>', "res": '"><img>', "own2": '<img>', "px": {'"><img>': {"d": True, "p": '<img>'}}, "two": True, "fx": {"mov": {"c": '"><img>', "v": 1, "p": 1}, "home": {"c": "USD", "v": '<img>', "p": 2, "d": '"><img>', "m": '<img>'}}, "gp": '<img>', "gd": '"><img>', "items": [{"k": '"><img>', "v": '<img>', "to": '"><img>', "sp": {'"><img>': 5}, "w": '"><img>'}], "ins": [{"to": '"><img>', "val": '<img>', "prem": '<img>'}], "props": [{"v": 1000, "n": True, "a": '"><img>', "to": "*", "sp": {'"><img>': 5}}]}}))
        pg = self.open(); pg.set_input_files("#pfile", str(f)); pg.wait_for_selector(".pf"); self.again(pg)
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
        s = {k: bad for k in ("J", "part", "kids", "home", "age", "reg", "opt", "aH", "aI", "ex", "prev", "act", "pc", "ca", "cl", "wh", "wm", "wd", "hx")}
        s.update(dons=[{"to": "F1", "val": bad, "mode": bad, "y": bad, "a": bad, "nuda": True}, {"to": bad, "val": 1}], will={bad: 50, "__proto__": 5}, hasW=True, kids=2, props=[{"v": bad, "cad": bad, "w": bad, "to": bad, "ds": bad, "ow": bad, "tp": bad}, bad], nm={"home": bad, "F1": bad, "t0": bad}, items=[{"v": 5, "k": "ob", "to": "F1", "nm": bad, "ds": bad, "ow": bad, "tp": bad}], how=bad, htp=bad, hd=bad, sb={"F1": bad, bad: "ch", "C": "ch"})
        f.write_text(json.dumps({"app": "inheritance-calculator-tool", "name": bad, "s": s}))
        pg = self.open("en"); before = pg.locator("script").count(); pg.set_input_files("#pfile", str(f)); pg.wait_for_selector(".pf")
        pg.click("#plist [data-a=ren]"); pg.click("#plist [data-a=rs]"); self.again(pg)
        for law in reversed(LAWS): pg.select_option("#law", law)
        pg.evaluate("window.print=()=>0"); pg.locator("#draft [data-dp]").last.click(); self.assertIn("<img", pg.text_content("#paper")); self.assertEqual(pg.locator("#paper img").count(), 0)
        pg.evaluate("dispatchEvent(new Event('beforeprint'))"); pg.wait_for_timeout(100)
        self.assertEqual((pg.locator("img").count(), pg.locator("script").count(), pg.evaluate("window.bad ?? null")), (0, before, None)); self.assertEqual(self.errors, [])

    def test_a_gift_of_the_bare_ownership_in_italy(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#langB", "en"); pg.click("#p-kids"); pg.click("#addD"); pg.fill("#dv0", "200000")
        pg.check("#db0"); self.assertTrue(pg.is_checked("#di0")); pg.fill("#da0", "80")
        t = pg.inner_text("#tax"); self.assertIn("taxed on 75%", t); self.assertIn("4,500", t); self.assertIn("full value of the property", pg.inner_text("#why"))
        pg.click("#uv summary"); self.assertEqual(pg.locator("#uv tbody tr").count(), 18)
        self.assertTrue(pg.evaluate("document.querySelector('#uv table').scrollWidth<=document.querySelector('#uv').clientWidth"))
        pg.click("#back"); self.again(pg); self.assertEqual(pg.input_value("#da0"), "80")
        pg.evaluate("dispatchEvent(new Event('beforeprint'))"); pg.select_option("#langB", "en"); pg.evaluate("dispatchEvent(new Event('beforeprint'))")
        self.assertIn("giver aged 80", pg.text_content("#paper")); pg.select_option("#law", "FR"); self.assertEqual(pg.locator("#db0").count(), 1); pg.select_option("#law", "DE"); self.assertEqual(pg.locator("#db0").count(), 0); self.assertEqual(self.errors, [])

    def test_whose_child_each_one_is(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#langB", "en"); pg.fill("#home", "0"); pg.fill("#mov", "600000")
        for _ in range(2): pg.click("#p-kids")
        self.assertEqual(pg.locator("[data-o]").count(), 0)  # nobody to be the other parent
        pg.select_option("#part", "spouse"); self.assertEqual(pg.locator("[data-o=ori]").count(), 2)
        pg.select_option("#ori-1", "s"); t = pg.inner_text("#res"); self.assertIn("300,000", t); self.assertNotIn("Child 2", t)
        self.assertIn("did not adopt", pg.inner_text("#why"))
        pg.select_option("#ori-1", "b"); self.assertIn("Child 2", pg.inner_text("#res"))
        pg.select_option("#ori-1", "s"); pg.click("#back"); self.again(pg); self.assertEqual(pg.input_value("#ori-1"), "s")
        pg.select_option("#part", "none"); self.assertEqual(pg.input_value("#ori-1"), "s")  # never turned into an heir in silence
        pg.click("#m-kids"); pg.click("#p-kids"); self.assertEqual(pg.locator("[data-o]").count(), 0)
        self.assertEqual(self.errors, [])

    def test_the_old_tick_about_another_relationship_is_kept(self):
        pg = self.open("en"); pg.evaluate("localStorage.setItem('inheritance-profiles', JSON.stringify([{id:'a',name:'Old',s:{J:'FR',part:'spouse',kids:2,mix:true},t:1}]))")
        pg.reload(); self.again(pg); self.assertEqual((pg.input_value("#ori-0"), pg.input_value("#ori-1")), ("d", "b")); self.assertFalse(pg.is_visible("#optR"))

    def test_report_leaves_the_profile_name_out(self):
        pg = self.open(); self.new(pg, "SecretName"); pg.fill("#rmsg", "test"); pg.click("#rinc")
        self.assertNotIn("SecretName", pg.evaluate("(()=>{navigator.clipboard.writeText=()=>Promise.reject();document.querySelector('#rcopy').click();return new Promise(r=>setTimeout(()=>r(document.querySelector('#rout').value),200))})()"))

    def test_the_paper_copy_holds_the_case_and_nothing_else(self):
        for law, name, sign in (("IT", "Figlio 1", "€"), ("LU", "Enfant 1", "€"), ("FR", "Enfant 1", "€"), ("GB", "Child 1", "£"), ("IE", "Child 1", "€"), ("DE", "Kind 1", "€"), ("ES", "Hijo 1", "€"), ("PT", "Filho 1", "€"), ("CH", "Child 1", "CHF"), ("AT", "Child 1", "€"), ("BE", "Child 1", "€"), ("NL", "Child 1", "€"), ("DK", "Child 1", "DKK"), ("FI", "Child 1", "€"), ("NO", "Child 1", "NOK")):
            pg = self.open({"IT": "it", "LU": "fr", "FR": "fr", "DE": "de", "ES": "es", "PT": "pt"}.get(law, "en")); self.new(pg, "SecretName", law); pg.select_option("#cb", "10")
            pg.evaluate("window.print=()=>{window.printed=true}"); pg.click("#print")
            self.assertTrue(pg.evaluate("window.printed")); self.assertFalse(pg.is_visible("#paper"))
            pg.emulate_media(media="print"); self.assertTrue(pg.is_visible("#paper")); self.assertFalse(pg.is_visible("#f"))
            t = pg.inner_text("#paper")
            for x in (name, "100%", sign, "https://giopas.github.io/inheritance-calculator-tool/", "Inheritance Calculator Tool", VERSION): self.assertIn(x, t)
            foot = pg.inner_text("#paper tfoot"); self.assertIn(VERSION, foot); self.assertIn(str(datetime.date.today().year), foot); self.assertRegex(foot, "(?i)AI|KI|IA|artifici")
            self.assertNotIn("SecretName", t); self.assertNotIn("undefined", t); self.assertNotIn("NaN", t)
            self.assertEqual(pg.locator("#paper ol li").count(), pg.locator("#why li").count())
            pg.emulate_media(media="screen"); pg.click("#back"); self.assertEqual(pg.inner_html("#paper"), "")
            self.assertEqual((self.errors, self.net), ([], []))

    def test_the_paper_copy_starts_with_the_chart_and_the_three_figures(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.click("#p-sib"); pg.fill("#home", "0"); pg.fill("#mov", "600000"); self.assertFalse(pg.is_visible("#keyN"))
        pg.click("#addD"); pg.fill("#dv0", "60000"); note = pg.inner_text("#keyN"); self.assertIn("660,000", note); self.assertIn("60,000", note); self.assertIn("440,000", pg.inner_text("#key")); self.assertIn("220,000", pg.inner_text("#key"))
        pg.emulate_media(media="print", color_scheme="dark"); pg.evaluate("document.documentElement.dataset.theme='dark';dispatchEvent(new Event('beforeprint'))"); t = pg.inner_text("#paper .top")
        for x in ("600,000", "440,000", "220,000", "660,000"): self.assertIn(x, t)
        svg = pg.inner_html("#paper .chart"); self.assertIn("Spouse", svg); self.assertIn("excluded", svg); self.assertNotIn('"#fff"', svg)
        box = lambda x: pg.locator(x).first.bounding_box(); self.assertLess(box("#paper .chart")["y"], box("#paper .note")["y"]); self.assertGreater(box("#paper .chart")["height"], 120); self.assertEqual(self.errors, [])

    def test_the_paper_copy_lists_only_the_sources_of_the_country_and_region(self):
        src = json.loads((pathlib.Path(__file__).resolve().parent.parent / "sources.json").read_text())
        pg = self.open("en"); self.new(pg)
        def urls(): pg.evaluate("dispatchEvent(new Event('beforeprint'))"); return set(pg.locator("#paper .url").all_text_contents())
        for law in LAWS:
            pg.select_option("#law", law); got = urls(); others = {x["url"] for x in src if x["J"] not in (law, "*") and x.get("url")} - {x["url"] for x in src if x["J"] in (law, "*") and x.get("url")}
            self.assertTrue(got); self.assertEqual(got & others, set(), law)
            uk = any("rdrm20050" in x for x in got); self.assertEqual(uk, law in ("GB", "NI")); self.assertEqual(any("succession/ie_en" in x for x in got), law == "IE")
        pg.select_option("#law", "ES"); pg.select_option("#ca", "CT"); pg.select_option("#cl", "CT"); t = urls()
        self.assertTrue(any("BOE-A-2008-13533" in x for x in t)); self.assertTrue(any("BOE-A-2024-6951" in x for x in t)); self.assertFalse(any("bizkaia" in x or "BOCM" in x for x in t))
        pg.select_option("#ca", "BI"); self.assertTrue(any("bizkaia" in x for x in urls())); self.assertEqual(self.errors, [])

    def test_which_country_to_choose_is_said_before_and_after_the_choice(self):
        pg = self.open("en"); self.assertIn("had their habitual residence", pg.inner_text("#start")); self.new(pg, law="PT"); pg.select_option("#langB", "en")
        self.assertIn("Country chosen: Portugal", pg.inner_text("#whereR")); pg.click("#whereR .tip"); self.assertIn("Choose Italy", pg.inner_text(".help")); self.assertEqual(pg.get_attribute("#whereR .tip", "aria-expanded"), "true")
        pg.click("#whereR .tip"); self.assertEqual(pg.locator(".help").count(), 0)

    def test_before_and_after_the_wedding_and_separate_properties(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#langB", "en"); self.assertFalse(pg.is_visible("#reg"))
        pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.select_option("#reg", "com"); pg.fill("#home", "200000"); pg.fill("#mov", "0")
        self.assertIn("100,000", pg.inner_text("#key")); pg.select_option("#wh", "pre"); self.assertIn("200,000", pg.inner_text("#key"))
        for i, v in enumerate(("80000", "60000")): pg.click("#addP"); pg.fill(f"#pv{i}", v)
        self.assertIn("270,000", pg.inner_text("#key")); pg.check("#hasW"); self.assertEqual(pg.locator("#will [data-k=to]").count(), 2)
        pg.locator("[data-pdel]").first.click(); self.assertEqual(pg.input_value("#pv0"), "60,000"); self.assertIn("230,000", pg.inner_text("#key"))
        pg.click("#back"); self.again(pg); self.assertEqual((pg.input_value("#wh"), pg.input_value("#reg")), ("pre", "com")); self.assertEqual(self.errors, [])

    def test_the_will_shows_the_protected_minimum_and_can_be_brought_back_to_it(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#langB", "en"); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.fill("#home", "300000"); pg.check("#hasW")
        self.assertIn("at least 33.34%", pg.inner_text("#will [data-m=C]")); self.assertEqual(pg.inner_text("#wmsg"), "")
        pg.fill("#w-C", "50"); pg.fill("#w-F1", "10"); pg.fill("#w-E", "40"); self.assertIn("below a protected share", pg.inner_text("#wmsg")); self.assertIn("low", pg.get_attribute("#will [data-m=F1]", "class"))
        pg.click("[data-w=fix]"); self.assertEqual(pg.inner_text("#wmsg"), ""); self.assertGreaterEqual(float(pg.input_value("#w-F1")), 33.33); self.assertFalse(pg.is_visible("#actR"))
        pg.select_option("#law", "GB"); pg.select_option("#langB", "en"); self.assertEqual(pg.inner_text("#will [data-m=F1]"), ""); self.assertEqual(self.errors, [])

    def test_the_chart_shows_friends_charities_and_the_state(self):
        pg = self.open("en"); self.new(pg); pg.fill("#home", "300000"); pg.check("#hasW")
        for law in LAWS:
            pg.select_option("#law", law); pg.select_option("#langB", "en"); pg.fill("#w-T", "30"); pg.fill("#w-E", "20"); t = pg.text_content("#tree")
            for x in ("Friend", "Charity", "State", "30%", "20%", "50%"): self.assertIn(x, t, law)
            self.assertIn("State", pg.inner_text("#res"))
        pg.uncheck("#hasW"); self.assertIn("State100%", pg.text_content("#tree")); pg.click("#rel"); self.assertIn("Relatives100%", pg.text_content("#tree")); self.assertNotIn("State", pg.text_content("#tree")); self.assertEqual(self.errors, [])

    def test_a_new_canton_or_country_forgets_what_belonged_to_the_old_one(self):
        pg = self.open("en"); self.new(pg); pg.click("#p-kids"); pg.fill("#home", "200000"); pg.click("#addP"); pg.fill("#pv0", "300000")
        at, ca = "[data-r='0'][data-k=at]", "[data-r='0'][data-k=ca]"
        for first, region, then in (("BE", "WA", "ES"), ("ES", "MD", "BE")):
            pg.select_option(at, first); pg.select_option(ca, region); self.assertIn("Tax there", pg.inner_text("#away"))
            pg.select_option(at, then); self.assertEqual(pg.input_value(ca), ""); self.assertIn("not calculated", pg.inner_text("#away")); self.assertNotIn("(", pg.inner_text("#away p b"))
        pg.select_option("#law", "CH"); pg.select_option("#kt", "FR"); pg.fill("#cr", "70"); pg.select_option("#kt", "LU"); self.assertEqual(pg.input_value("#cr"), ""); self.assertEqual(self.errors, [])

    def test_the_chart_stays_on_top_while_scrolling(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#langB", "en"); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.fill("#home", "300000"); pg.check("#hasW")
        for size in ({"width": 360, "height": 780}, {"width": 1200, "height": 800}):
            pg.set_viewport_size(size); pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(120); self.assertFalse(pg.is_visible("#pin"))
            pg.locator("#w-E").scroll_into_view_if_needed(); pg.wait_for_timeout(120); self.assertTrue(pg.is_visible("#pin")); self.assertLess(pg.locator("#pin").bounding_box()["height"], size["height"] * .3)
            pg.fill("#w-C", "50"); pg.fill("#w-F1", "10"); pg.fill("#w-E", "40"); t = pg.text_content("#pinT"); self.assertIn("10%", t); self.assertIn("40%", t); self.assertIn("▼", t); self.assertIn("less than the protected share", pg.inner_text("#will [data-m=F1]"))
            pg.click("[data-w=fix]"); self.assertNotIn("▼", pg.text_content("#pinT"))
            pg.click("#pinX"); self.assertFalse(pg.is_visible("#pin")); pg.click("#pinO"); self.assertTrue(pg.is_visible("#pin"))
            self.assertLessEqual(pg.evaluate("document.documentElement.scrollWidth"), size["width"])
        pg.locator("#srcs").scroll_into_view_if_needed(); pg.evaluate("scrollTo(0,document.body.scrollHeight)"); pg.wait_for_timeout(120); self.assertFalse(pg.is_visible("#pin")); self.assertEqual(self.errors, [])

    def test_no_choice_is_cut_off_on_a_phone(self):
        pg = self.open("de"); self.new(pg, law="DE"); pg.select_option("#part", "spouse"); pg.set_viewport_size({"width": 340, "height": 700}); pg.wait_for_timeout(100)
        self.assertIn("Zugewinngemeinschaft", pg.inner_text("#regR .full")); self.assertLessEqual(pg.evaluate("document.documentElement.scrollWidth"), 340)

    def will(self, law="IT", lang="it-IT"):  # a couple, two children, a home and two single things in a will
        pg = self.open(lang); self.new(pg, law=law); pg.evaluate("window.print=()=>dispatchEvent(new Event('beforeprint'))"); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.click("#p-kids"); pg.fill("#home", "300000"); pg.fill("#mov", "300000"); pg.check("#hasW")
        for i, (v, n, d, to) in enumerate((("5000", "Vaso", "azzurro, in salotto", "T"), ("2000", "Anello", "", "F2"))): pg.click("#addI"); pg.fill(f"#iv{i}", v); pg.fill(f"#im{i}", n); pg.fill(f"#is{i}", d); pg.select_option(f"#it{i}", to)
        pg.select_option("#aH", "F1"); [pg.fill(f'[data-p="{i}"]', n) for i, n in (("C", "60"), ("F1", "10"), ("F2", "30"))]; return pg

    def test_the_list_and_the_draft_will(self):
        pg = self.will(); t = pg.inner_text("#draft")
        for x in ("Vaso", "azzurro, in salotto", "607.000", "Lascio a ______ (Figlio 2), mio figlio / mia figlia", "Anello", "Nomino eredi di tutto il resto", "copialo tutto a mano", "Luogo e data"): self.assertIn(x, t)
        self.assertEqual(pg.locator("#draft .x2").count(), 0)  # one language: the official one is the one on the screen
        pg.evaluate("document.getElementById('nmD').open=true"); pg.fill("#nm-F2", "Anna"); self.assertIn("Lascio a Anna, mio figlio / mia figlia", pg.inner_text("#draft"))
        pg.select_option("#sb-F2", "ch"); self.assertIn("Se Anna muore prima di me, prendono il suo posto i suoi figli", pg.inner_text("#draft"))
        pg.reload(); self.again(pg); self.assertEqual((pg.input_value("#sb-F2"), pg.input_value("#is0")), ("ch", "azzurro, in salotto")); self.assertIn("Se Anna muore", pg.inner_text("#draft")); self.assertEqual(self.errors, [])

    def test_the_questions_of_the_will_follow_the_percentages_as_they_are_typed(self):
        pg = self.open("en"); self.new(pg); pg.click("#p-kids"); pg.click("#p-kids"); pg.fill("#home", "100000"); pg.fill("#mov", "200000"); pg.check("#hasW"); pg.select_option("#aH", "F1"); pg.fill("#w-F1", ""); pg.fill("#w-F2", "")
        self.assertEqual(pg.locator("#htp").count(), 0); pg.click("#w-F2"); pg.keyboard.type("66.75"); pg.click("#w-F1"); pg.keyboard.type("33.25"); self.assertEqual((pg.input_value("#w-F1"), pg.input_value("#w-F2")), ("33.25", "66.75"))
        self.assertEqual(pg.locator("#htp").count(), 1); self.assertEqual(pg.locator("#sb-F2").count(), 1); t = pg.inner_text("#draft .dw"); self.assertIn("33.25%", t); self.assertIn("66,75%", t)
        pg.fill("#w-F1", ""); self.assertEqual(pg.locator("#htp").count(), 0); self.assertEqual(self.errors, [])

    def test_a_contract_that_gives_all_to_the_survivor_writes_no_draft(self):
        pg = self.open("en"); self.new(pg, law="FR"); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.fill("#home", "300000"); pg.check("#hasW"); pg.select_option("#reg", "all"); pg.evaluate("document.getElementById('which').open=true"); pg.set_checked("#nIT", True); pg.select_option("#sc", "IT")
        self.assertIn("nothing left for a will", pg.inner_text("#draft")); self.assertEqual(pg.locator("#draft .dw").count(), 0); self.assertEqual(self.errors, [])

    def test_the_draft_in_two_languages_and_on_paper(self):
        pg = self.will("DE", "fr"); head = pg.inner_text("#draft .hd"); self.assertIn("Deutsch", head); self.assertIn("Français", head); t = pg.inner_text("#draft .x2"); self.assertIn("Als Erben für alles Übrige", t); self.assertIn("Je lègue à", t)
        pg.select_option("#pw", "all"); pg.click("[data-dp=draft]"); self.assertIn("Cette page ne fait pas partie du testament", pg.text_content("#paper")); last = pg.text_content("#paper .pg"); self.assertIn("Ich widerrufe", last); self.assertNotIn("Je ", last); self.assertNotIn("Inheritance", last)
        pg.evaluate("dispatchEvent(new Event('afterprint'))"); pg.evaluate("dispatchEvent(new Event('beforeprint'))"); self.assertEqual(pg.locator("#paper .pg").count(), 0)  # the ordinary copy comes back
        pg.evaluate("dispatchEvent(new Event('afterprint'))"); pg.click("[data-dp=list]"); self.assertIn("Vaso", pg.text_content("#paper")); self.assertEqual(pg.locator("#paper .dw").count(), 0); self.assertEqual(self.errors, [])

    def test_a_shared_home_in_england_asks_how_it_is_shared(self):
        pg = self.will("GB", "en"); pg.select_option("#how", "dk"); self.assertIn("Not calculated", pg.inner_text("#rT")); self.assertIn("cannot write the draft", pg.inner_text("#draft"))
        pg.select_option("#how", "jt"); self.assertIn("The other owner", pg.inner_text("#draft")); self.assertIn("left out of the shares", pg.inner_text("#alerts")); self.assertNotIn("my home", pg.inner_text("#draft .dw"))
        pg.select_option("#how", "tc"); self.assertIn("only my part of my home", pg.inner_text("#draft .dw")); self.assertIn("two witnesses", pg.inner_text("#draft .dw")); self.assertEqual(self.errors, [])

    def test_a_suggested_change_respects_the_protected_shares(self):
        pg = self.open("en"); self.new(pg); pg.click("#p-kids"); pg.click("#p-kids"); pg.fill("#home", "100000"); pg.fill("#mov", "100000"); pg.click("#draft [data-dw]"); self.assertTrue(pg.is_checked("#hasW"))
        for i, to in enumerate(("T", "F1")): pg.click("#addI"); pg.fill(f"#iv{i}", "60000"); pg.select_option(f"#it{i}", to)
        pg.select_option("#aH", "F1"); self.assertTrue(pg.locator("#draft .low").count()); b = pg.locator("#draft [data-mv]"); self.assertTrue(b.count()); b.first.click(); self.assertEqual(pg.locator("#draft [data-mv], #draft table .low").count(), 0); self.assertEqual(self.errors, [])

    def walk(self, lang, part=1):  # in two halves, so that they run side by side
        random.seed(3 + part); pg = self.open(lang); self.assertEqual(pg.evaluate("document.documentElement.lang"), lang)
        self.new(pg)
        for i in range(16): pg.select_option("#cb", str(i))
        pg.click("#cx")
        for _ in range(100):
            pg.select_option("#law", random.choice(LAWS)); pg.select_option("#langB", lang); pg.select_option("#part", index=random.randrange(3))
            for x in random.sample(STEPS, 3): pg.click(("#p-" if random.random() < .45 else "#m-") + x)
            if pg.locator("[data-o]").count(): pg.locator("[data-o]").last.select_option(index=random.randrange(2)); pg.locator("[data-o=ori]").count() and pg.locator("[data-o=ori]").first.select_option(index=random.randrange(3))
            if random.random() < .3: pg.click("#rel")
            if random.random() < .4: pg.click("#hasW")
            if random.random() < .3: pg.click("#addD")
            if pg.locator("#db0").count() and random.random() < .5: pg.click("#db0")
            if pg.locator("#de0").count() and random.random() < .4: pg.click("#de0")
            if pg.locator("#du0").count() and random.random() < .7: pg.select_option("#du0", index=random.randrange(3))
            n = pg.locator("[data-w]:enabled").count()
            if n and random.random() < .5: pg.locator("[data-w]:enabled").nth(random.randrange(n)).click()
            if pg.locator("[data-w=fix]:enabled").count() and random.random() < .5: pg.click("[data-w=fix]")
            if pg.is_visible("#opt"): pg.select_option("#opt", index=random.randrange(2))
            if random.random() < .3: pg.fill("#home", random.choice(["0", "300000"]))
            if random.random() < .3 and pg.locator("[data-pdel]").count() < 3: pg.click("#addP"); pg.locator("#props input").first.fill("90000")
            elif random.random() < .2 and pg.locator("[data-pdel]").count(): pg.locator("[data-pdel]").first.click()
            if random.random() < .3 and pg.locator("[data-tdel]").count() < 3: pg.click("#addI"); pg.locator("#items input").first.fill("30000")
            elif random.random() < .2 and pg.locator("[data-tdel]").count(): pg.locator("[data-tdel]").first.click()
            if random.random() < .3 and pg.locator("[data-ldel]").count() < 3: pg.click("#addL"); pg.locator("#ins input").first.fill("400000")
            elif random.random() < .2 and pg.locator("[data-ldel]").count(): pg.locator("[data-ldel]").first.click()
            if pg.locator("#px input").count() and random.random() < .3: x = pg.locator("#px input").nth(random.randrange(pg.locator("#px input").count())); x.click() if x.get_attribute("type") == "checkbox" else x.fill("20000")
            if pg.locator("[data-z]").count() and random.random() < .5: pg.locator("[data-z]").nth(random.randrange(pg.locator("[data-z]").count())).fill("40")
            for x in ("#kt", "#br"):
                if pg.is_visible(x): pg.select_option(x, index=random.randrange(pg.locator(x + " option").count()))
            for x in ("#cy", "#cr", "#kc"):
                if pg.is_visible(x) and random.random() < .5: pg.fill(x, random.choice(["", "0", "1", "6"]))
            if pg.is_visible("#ca"): pg.select_option("#ca", index=random.randrange(20)); pg.select_option("#cl", index=random.randrange(8))
            for x in ("#reg", "#wh", "#wm", "#wd", "#pl0", "#ltr", "#sltr", "#pw", "#pw0", "#pt0", "#liv", "#aH", "#wuh", "#ik0", "#iw0", "#it0", "#lt0", "#how", "#htp", "#po0", "#px0", "#io0", "#ix0", "#sb-C", "#sb-F1"):
                if pg.is_visible(x) and random.random() < .5: pg.select_option(x, index=random.randrange(pg.locator(x + " option:not([disabled])").count()))
            if random.random() < .3: pg.locator(".tip:visible").nth(random.randrange(pg.locator(".tip:visible").count())).click()
            if pg.locator("#draft [data-mv]").count() and random.random() < .3: pg.locator("#draft [data-mv]").first.click()
            if random.random() < .2 and pg.locator("#draft [data-dp]").count(): pg.evaluate("window.print=()=>0"); pg.locator("#draft [data-dp]").last.click(); pg.evaluate("dispatchEvent(new Event('afterprint'))")
            if random.random() < .2 and pg.locator("#dm0").count(): pg.select_option("#dm0", index=random.randrange(pg.locator("#dm0 option").count()))
            if random.random() < .3: pg.evaluate("dispatchEvent(new Event('beforeprint'))")
            for x in ("#nir", "#act", "#tnrb", "#wusu", "#two", "#lo0", "#dc0"):
                if pg.is_visible(x) and random.random() < .5: pg.click(x)
        for law in LAWS if part == 1 else ():
            pg.select_option("#law", law); pg.select_option("#langB", lang); pg.evaluate("document.getElementById('which').open=true"); pg.select_option("#resi", law)
            for c in ("", *(x for x in LAWS if x not in ("SC", "NI"))):  # one nationality for the whole United Kingdom
                pg.select_option("#sc", c)
                if c: pg.set_checked(f"#n{c}", True); pg.set_checked(f"#n{c}", False)
        pg.click("#rcopy"); pg.fill("#rmsg", "x"); pg.click("#rcopy")
        pg.click("#back"); pg.click("[data-a=ren]"); pg.click("[data-a=rs]"); pg.click("[data-a=del]")
        pg.click("#ppriv"); pg.select_option("#langB", lang); pg.click("#back"); pg.click("#back")
        self.assertEqual(pg.evaluate("[...__miss]"), []); self.assertEqual(self.errors, [])
        self.assertLessEqual(pg.evaluate("document.documentElement.scrollWidth"), 390)

    def test_every_amount_shows_its_currency_and_the_new_parts_work(self):
        pg = self.open("en"); self.new(pg); pg.select_option("#langB", "en"); pg.select_option("#part", "spouse"); pg.click("#p-kids"); pg.click("#p-kids")
        pg.fill("#home", "300000"); pg.fill("#mov", "100000"); pg.click("#addI"); pg.fill("#iv0", "10000"); pg.click("#addL"); pg.fill("#lv0", "50000"); pg.click("#addD"); pg.click("#addP")
        for law, sign in (("IT", "€"), ("GB", "£")):
            pg.select_option("#law", law); pg.select_option("#langB", "en")
            for x in ("home", "mov", "deb", "pv0", "iv0", "dv0", "lv0"): self.assertEqual(pg.evaluate(f"document.getElementById('{x}').parentNode.dataset.u"), sign, x)
        pg.select_option("#law", "IT"); pg.select_option("#langB", "en"); pg.click("[data-del='0']"); pg.check("#hasW"); pg.select_option("#aH", "*"); pg.fill("#z-aH-F1", "50"); pg.fill("#z-aH-F2", "30"); pg.fill("#z-aH-T", "20")
        self.assertIn("60,000", pg.inner_text("#res")); self.assertIn("50,000\u00a0€ from life insurance", pg.inner_text("#res"))
        pg.check("#two"); self.assertEqual(pg.locator("#own2").count(), 0); self.assertIn("start a new family for the survivor", pg.inner_text("#second")); self.assertIn("Second death", pg.inner_text("#second")); pg.evaluate("dispatchEvent(new Event('beforeprint'))")
        t = pg.evaluate("document.getElementById('paper').textContent"); [self.assertIn(x, t) for x in ("If the survivor dies later", "Life insurance", "Second death")]
        pg.reload(); self.again(pg); self.assertEqual(pg.input_value("#z-aH-F2"), "30"); self.assertEqual(self.errors, [])

    def test_every_sentence_in_italian(self): self.walk("it")
    def test_every_sentence_in_italian_second_half(self): self.walk("it", 2)
    def test_every_sentence_in_french(self): self.walk("fr")
    def test_every_sentence_in_french_second_half(self): self.walk("fr", 2)
    def test_every_sentence_in_german(self): self.walk("de")
    def test_every_sentence_in_german_second_half(self): self.walk("de", 2)
    def test_every_sentence_in_spanish(self): self.walk("es")
    def test_every_sentence_in_spanish_second_half(self): self.walk("es", 2)
    def test_every_sentence_in_portuguese(self): self.walk("pt")
    def test_every_sentence_in_portuguese_second_half(self): self.walk("pt", 2)


def parallel():
    names = [f"Page.{n}" for n in unittest.defaultTestLoader.getTestCaseNames(Page)]
    walks = [n for n in names if "every_sentence" in n]
    rest = [n for n in names if n not in walks]
    groups = [*([w] for w in walks), *(rest[i::6] for i in range(6))]
    # as many at a time as the computer has processors, so that none of them is starved
    with ThreadPoolExecutor(os.cpu_count() or 2) as pool:
        runs = list(pool.map(lambda g: subprocess.run([sys.executable, __file__, "-v", *g], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True), groups))
    for r in runs:
        print(r.stdout, flush=True)
    return int(any(r.returncode for r in runs))


if __name__ == "__main__":
    sys.exit(parallel()) if sys.argv[1:] == ["--parallel"] else unittest.main()
