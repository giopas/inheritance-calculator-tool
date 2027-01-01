#!/usr/bin/env python3
"""Takes the pictures for the video from the app, and reads again the facts the video says.

    npm run build && python3 video/take_pictures.py   # from dist/index.html
    python3 video/take_pictures.py --check            # only reads the facts, takes no picture

Writes pictures/*.png and pictures/facts.json (the version, and each fact found or not).
Ends with an error if a fact has changed: the tests run it with --check.
Only the app's own invented example families are used, in private mode.
Needs Playwright with Chromium. CHROME=/path/to/chrome uses an installed browser.
"""
import json, os, pathlib, re, sys
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "pictures"
PAGE = HERE.parent / "dist/index.html"
WIDTH = 412
# Nothing may move while a picture is taken. clean() also hides the bar at the bottom, which would cover it.
CLEAN = "*{scroll-behavior:auto!important;transition:none!important;animation:none!important}"


def main():
    only_check = "--check" in sys.argv
    if not PAGE.exists():
        sys.exit("There is no dist/index.html yet: npm run build")
    if not only_check:
        OUT.mkdir(exist_ok=True)
        for old in OUT.glob("*.png"):
            old.unlink()
    facts = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--no-sandbox"])
        ctx = b.new_context(viewport={"width": WIDTH, "height": 860}, device_scale_factor=3,
                            locale="en-GB", color_scheme="light", service_workers="block")
        pg = ctx.new_page()

        def clean():
            pg.add_style_tag(content=CLEAN)
            pg.evaluate("""() => document.querySelectorAll('body *').forEach(e => {
                if (['fixed', 'sticky'].includes(getComputedStyle(e).position)) e.style.setProperty('visibility', 'hidden', 'important') })""")
            pg.add_style_tag(content="header.band .menus{visibility:hidden}")   # the title starts the picture

        def y(sel, edge="top"):
            return pg.evaluate("([s, e]) => document.querySelector(s).getBoundingClientRect()[e] + scrollY", [sel, edge])

        def shot(name, top, bottom):
            """The page from height `top` to height `bottom`, as wide as a phone."""
            if only_check:
                return
            pg.wait_for_timeout(200)
            pg.screenshot(path=str(OUT / f"{name}.png"), full_page=True,
                          clip={"x": 0, "y": max(0, top), "width": WIDTH, "height": bottom - max(0, top)})

        def text(sel="body"):
            return re.sub(r"\s+", " ", pg.inner_text(sel))

        def example(n):
            pg.select_option("#cb", str(n)); pg.wait_for_timeout(300); clean()

        pg.goto(PAGE.as_uri()); pg.wait_for_selector("#pJ"); pg.wait_for_timeout(600); clean()
        first = text("#start")
        version = re.search(r"Version (\d+(?:\.\d+)+)", first).group(1)
        facts["countries"] = [x.strip() for x in pg.eval_on_selector_all("#pJ option", "e => e.slice(1).map(x => x.text)")] == [
            "Austria", "Belgium", "Bulgaria", "Croatia", "Czechia", "Denmark", "England and Wales", "Estonia", "Finland", "France", "Germany", "Greece", "Hungary", "Iceland", "Ireland", "Italy", "Latvia", "Liechtenstein", "Lithuania", "Luxembourg", "Malta",
            "Netherlands", "Northern Ireland", "Norway", "Poland", "Portugal", "Romania", "Scotland", "Slovakia", "Slovenia", "Spain", "Sweden", "Switzerland"]   # 26 of the 27 EU countries
        facts["languages"] = pg.eval_on_selector_all("#langA option", "e => e.length") == 6
        rows = y("#pJ", "bottom") + 14
        shot("start", 0, y("#ppriv", "bottom") + 14)
        shot("countries", y("#start h2") - 12, rows)
        shot("private", y("#ppriv") - 60, y("#pnew", "bottom") + 54)

        pg.select_option("#pJ", "IT"); pg.click("#ppriv"); pg.wait_for_timeout(400)
        facts["examples"] = pg.eval_on_selector_all("#cb option", "e => e.filter(o => o.value).length") == 17
        facts["private"] = "Private mode: nothing is saved" in text() and "It is not sent to anyone" in first

        # Married, no children, two siblings, in Italy
        example(3)
        res = text("#res")
        facts["italy_siblings"] = "66.7%" in res and res.count("16.7%") == 2 and "No will" in text("#wilRN")
        shot("result", y("header.band h1") - 22, y("header.band", "bottom") - 3)
        shot("examples", y("#exR") - 8, y("#cx", "bottom") + 16)
        shot("family", y("#famR") - 4, y("#nmD") - 4)
        shot("estate", y("#estR") - 4, y("#donR") - 4)
        shot("shares", y("#rT") - 16, y("#tax") - 44)
        laws = re.split(r"\b(Northern Ireland|Scotland|Poland|Czechia|Slovakia|Hungary|Slovenia|Croatia|Greece|Malta|Romania|Bulgaria|Estonia|Latvia|Lithuania|Italy|Luxembourg|France|Germany|Spain|Portugal|England and Wales|Ireland|Switzerland|Liechtenstein|Austria|Belgium|Netherlands|Denmark|Sweden|Finland|Norway|Iceland)(?= (?:Civil Code \(most of Spain\) )?Shares set by law)", text("#cmp"))
        laws = dict(zip(laws[1::2], laws[2::2]))
        facts["quarter_siblings"] = all("Siblings 1/4" in laws.get(c, "") for c in ("Germany", "Switzerland"))
        facts["spouse_all"] = len(laws) == 33 and sum("Spouse all" in laws[c] for c in laws if c != "Belgium") > len(laws) / 2
        # France and Germany stand next to each other and differ: the spouse takes all, or three quarters
        box = pg.evaluate("[...document.querySelectorAll('#cmp > div')].filter(x => /^(France|Germany)$/.test(x.querySelector('h3').textContent)).map(x => [x.getBoundingClientRect().top + scrollY, x.getBoundingClientRect().bottom + scrollY])")
        facts["france_germany_differ"] = len(box) == 2 and "Spouse all" in laws["France"] and "Spouse 3/4" in laws["Germany"]
        shot("compare", box[0][0] - 12, box[1][1] + 10)

        # A will that leaves out a child, €400,000
        example(10)
        facts["left_out_child"] = "Child 2: 133,333 € less than the protected share of 133,333 €" in text("#alerts") \
            and "400,000 €" in text("#res") and "(1/3)" in text("#res") and "must ask a court" in text("#alerts")
        shot("will_result", y("header.band h1") - 22, y("header.band", "bottom") - 3)
        shot("will_alert", y("#rT") - 16, y("#tax") - 44)

        # The same will, as a draft
        draft = text("#draft")
        facts["draft"] = all(x in draft for x in ("What there is", "What each person receives", "copy all of it by hand", "Good to know about wills")) and "Io, ______" in draft
        head = lambda t: pg.evaluate("t => [...document.querySelectorAll('#draft h3')].find(e => e.textContent.trim() === t).getBoundingClientRect().top + scrollY", t)
        shot("each_person", head("What there is") - 16, head("The draft will") - 14)
        shot("draft_will", y("#draft .dw") - 12, y("#draft .dw", "bottom") + 12)

        # A sister, and a house in France
        example(16)
        pg.evaluate("document.querySelectorAll('#tax details').forEach(x => x.open = true)")
        tax = text("#tax")
        facts["tax_italy"] = "500,000 € at 6% 30,000 €" in tax and "Tax-free amount: 100,000 €" in tax
        facts["abroad"] = all(x in tax for x in ("Tax there: Sibling 1 102,888 €", "−12,500 €", "never more than its own tax", "Accounts, shares and other things abroad"))
        heads = pg.evaluate("[...document.querySelectorAll('#tax *')].filter(e => !e.children.length && /^(Property in another country|Taxes on passing on property)/.test(e.textContent.trim())).map(e => e.getBoundingClientRect().top + scrollY)")
        shot("tax_steps", y("#tax") - 56, heads[0] - 14)
        shot("abroad", heads[1] - 14, y("#tax", "bottom"))

        about = text("#about")
        facts["notes"] = all(x in about for x in ("Made with AI", "no inheritance expert has checked", "ask a notary or a lawyer")) \
            and "This is a rough estimate, not legal advice" in text()
        facts["free"] = "free, no adverts, no account" in about
        help_ = pg.evaluate("[...document.querySelectorAll('#about h3')].find(e => e.textContent.trim() === 'Help it grow').getBoundingClientRect().top + scrollY")
        shot("about", y("#about") + 10, help_ - 14)

        # The printed copy, for the first family
        example(3)
        pg.evaluate("dispatchEvent(new Event('beforeprint'))")
        pg.set_viewport_size({"width": 700, "height": 900}); pg.emulate_media(media="print"); pg.wait_for_timeout(300)
        pg.add_style_tag(content="@media print{body{padding:34px!important}}")
        if not only_check:
            pg.screenshot(path=str(OUT / "paper.png"))
        b.close()

    if not only_check:
        (OUT / "facts.json").write_text(json.dumps({"version": version, "facts": facts}, indent=1) + "\n")
    print(f"What the video says, in version {version} of the app:")
    for k, ok in facts.items():
        print(f"  {'ok     ' if ok else 'CHANGED'} {k}")
    if not all(facts.values()):
        sys.exit("The app no longer shows what the video says. Correct video/script.toml, and the check here.")


if __name__ == "__main__":
    main()
