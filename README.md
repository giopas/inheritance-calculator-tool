<p align="center"><img src="src/icons/icon-192.png" width="128" height="128" alt="Logo of the Inheritance Calculator Tool: a small family tree"></p>

# Inheritance Calculator Tool

When someone dies, who gets what? This app gives you a first idea in a few minutes, in plain words, for 31 European countries: Austria, Belgium, Bulgaria, Croatia, Czechia, Denmark, Estonia, Finland, France, Germany, Greece, Hungary, Iceland, Ireland, Italy, Latvia, Liechtenstein, Lithuania, Luxembourg, Malta, the Netherlands, Norway, Poland, Portugal, Romania, Slovakia, Slovenia, Spain, Sweden, Switzerland and the United Kingdom, where England and Wales, Scotland and Northern Ireland each have their own law.

**Open it: https://giopas.github.io/inheritance-calculator-tool/**

## See it in two minutes

[![Watch the two-minute video: when someone dies, who gets what?](screenshots/video-poster.png)](https://giopas.github.io/inheritance-calculator-tool/video/)

The picture opens a page that plays the video, in English with captions. To keep a copy or send it on: [the video](https://github.com/giopas/inheritance-calculator-tool/releases/latest/download/Inheritance_Calculator_Tool.mp4) (about 15 MB, made for a phone) or [the slides as a PDF](https://github.com/giopas/inheritance-calculator-tool/releases/latest/download/Inheritance_Calculator_Tool.pdf). Both are made again with every version.

## What it is

![A family tree with each person's share](screenshots/02-family.png)

You describe the family, the home, the savings and the debts, any large gifts made in the past, and the will if there is one. The app shows:

- what each person would get;
- the part the law keeps for close family, and the part you can leave to anyone;
- whether a will or a gift leaves someone with too little, and how much is missing;
- roughly how much tax each person would pay;
- a list of what you own, and a first draft of a will;
- the rule behind each result;
- a clean copy to print, or to save as a PDF, for the notary, with the names you choose for people and homes.

## Which country do I choose?

The country where the person who died had their **habitual residence**: where they normally lived, with their home and their daily life. If they are still alive, the country where they normally live now.

The place of death does not count: for someone who lived in Italy and died on holiday in Spain, choose Italy. The country of the heirs, the nationality and the place of the assets do not count either. In Spain, choose the region too, because the rules and the taxes change from one to another. In Belgium the region, and in Switzerland the canton, decide the tax.

There are a few exceptions. A will can choose the law of the person's nationality, and buildings in the United Kingdom or Ireland follow the law of the place. The app has a section on this, "Which law applies?".

## Please read this first

- **Made with AI.** The code, the texts, the translations and the tests were written by an AI (Claude, by Anthropic), guided by one person. AI makes mistakes.
- **Not checked by an expert.** So far no inheritance expert has looked at the rules or the results of any country. We do our best, without liability. Comments and corrections are welcome: [write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose).
- **A first idea, not legal advice.** Use it to understand and to prepare your questions, not to decide. A result may be wrong, incomplete or out of date.
- **No guarantee.** As far as the law allows, the author is not responsible for decisions taken or losses suffered because of it. Before you act, ask a notary or a lawyer.

## Why it exists

The law on inheritance is hard to read, and it changes at every border. This is a small public service for anyone who wants a quick, rough picture before talking to a professional: free, no adverts, no account.

It is inspired by [Dove vanno i nostri soldi](https://www.dovevannoinostrisoldi.com/), an open project that explains how public money is spent in Italy and shows the source of every number. No code or data comes from it.

## Is it safe?

- **Nothing you enter leaves your browser.** There is no server, no account and no tracking. The page also tells your browser to refuse any contact with other sites while you use it, and to run only the app's own code.
- **It looks for a new version, and nothing else.** When you open the app at its web address with a connection, your browser asks that same address whether a new version is out. Nothing you entered goes with that question. The file you can download never asks.
- **A security check before every release.** Automatic tests look for passwords or personal data left in the code, anything that sends data out, and files made to do harm. A version that fails is not published. The last check, for version 0.8.0, found nothing dangerous in the app.
- **What it does not promise.** The checks are made by the AI that writes the app. No outside security expert has looked at it.
- **On a shared computer, use private mode.** Saved families are not encrypted: someone who uses the same browser can read them. So can anyone who has a file you exported, or a code you made without a password.

## Learn more

The [wiki](https://github.com/giopas/inheritance-calculator-tool/wiki) has a guide to the app in English, Italian, French, German, Spanish and Portuguese, the rules of each country in tables, and the legal words explained simply.

## You can help

- **Report a mistake.** A wrong rule, figure or translation.
- **Share a case.** A family the app does not handle, with invented names and amounts.
- **Add a country.** You know the rules of another country, or where to read them.

[Write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose). It is public: never write real names or real amounts.

## What it does

- **31 countries, 33 laws.** Choose one from the list when you start and switch whenever you like. One view compares the same family under all the laws. For Spain the app covers the Civil Code, the regions with their own inheritance law, and the tax of every region. For Switzerland it has the tax of all 26 cantons, and for Belgium that of the three regions.
- **A chart that stays in sight.** It shows what each person receives, also a friend, a charity or the State, and changes as you type.
- **Example families.** Seventeen to start from: a married couple with two children, an unmarried couple, a couple with no children and a father-in-law, and more.
- **Wills.** Say who gets the home and split the rest by percentage, or pick a ready-made will such as "as much as possible to the spouse". Next to each person you see the least the law protects, and a warning if the will goes below.
- **A list of what you own, and a draft will.** Name each thing and who should receive it. The app adds up what each person gets, says who gets too little, and writes a first draft in the language of the country, next to yours. It tells you how to make it valid there: copied by hand, signed in front of witnesses, or with a notary.
- **Before or after the wedding.** Choose the couple's property regime, and say for each home, piece of land or savings whether it came before or after. Where it makes no difference, the app says so.
- **As many properties as you need**, each with its own value and its own heir.
- **"?" buttons** explain the difficult words, with examples.
- **Whose child each one is.** Of both, only of the person who died, or only of the surviving spouse or partner, by birth or by adoption.
- **Single items, company shares and life insurance.** Leave a car or a painting to one person, split a home between several, or name a town or the State in the will.
- **Other currencies.** Enter any amount in dollars, pounds, old lire or another currency, with the exchange rate and its date. The app shows both amounts. For a country with its own currency, such as Sweden or Poland, everything is in that currency. It looks up no rate.
- **Two deaths in a row.** See where the part of the surviving parent goes next, and what each child has in all.
- **The use of a home for life (Italy, Luxembourg, France).** Enter the age of the person who uses it, and the app works out what the use and the bare ownership (nuda proprietà) are worth.
- **Ties to more than one country.** Enter the habitual residence, the citizenships and the law chosen in the will. The shares follow the chosen law, the taxes the country of residence. If the law is that of a country the app does not know, it says so and shows no shares.
- **A home or land in another country.** Say where each property is. You see the tax there, what the country of residence takes off for it, and the total. Accounts and shares abroad are not covered. In the United Kingdom, Spain and Ireland the app also asks who lived where, because some people are not taxed on what is abroad.
- **How each tax is worked out**, step by step, under each person.
- **Six languages.** The first page starts in the language of your browser. It can be Italian, French, German, Spanish, Portuguese or English, and it stays the same when you choose a country. You can switch at any time. The legal name of a rule stays next to the plain words, so you can look it up.
- **A form in parts.** Open only what you need. A closed part says in a few words what it holds.
- **Light or dark.** The page follows your device, or the look you choose. The text follows the size set in your browser.
- **Saved families.** They stay in your browser. You can move one to another device with a file, or with a code to copy and paste. You can lock the code with a password. In private mode nothing is saved, unless you then press “Save as a profile”.
- **Sources.** Each rule names its source and says whether it has been fully checked. Twice a month a program opens the pages again and [lists what changed](https://github.com/giopas/inheritance-calculator-tool/issues?q=%22Check+of+the+sources%22), and a person decides what to do. The printed copy lists only those of the country you chose.
- **What we could not find is said.** Where a rule or a rate is missing, the app writes "not calculated: information missing" and does not guess.
- **Share the app.** A button, also next to the result, sends the link and a short description in your language, and nothing you entered.
- **Report an error.** The app writes the text, you send it.

![The same family under the twenty-six laws](screenshots/03-all-laws.png)

## How to run it

Open the address above, on a phone or a computer. Nothing you enter leaves your browser. After the first time, it also opens without internet.

You can install it like any other app. The steps for iPhone, Android and computers are at the bottom of the first page and [in the wiki](https://github.com/giopas/inheritance-calculator-tool/wiki/How-to-use-the-app). When a new version is out, a message asks whether you want it.

You can also keep a copy: download the .html file from the [releases page](https://github.com/giopas/inheritance-calculator-tool/releases) and open it in a browser on a computer. Phones often open a downloaded page in a preview, where saving may not work.

To build it yourself you need Node.js 22, and nothing else:

```
npm test
npm run build      # dist/ is the web page, build/ the single file to download
```

## What it leaves out

No draft will for the Netherlands and Malta: a will there needs a notary or, in Malta, a court that keeps it. None for Denmark, Sweden, Finland, Norway, Iceland, Poland, Czechia, Slovakia, Hungary, Slovenia, Croatia, Greece, Romania, Bulgaria, Estonia, Latvia and Lithuania either: the app does not have their languages. In the draft will: guardians for children, conditions, funeral wishes, digital accounts, animals, and a will for two people. In the calculation: trusts, the tax reliefs for company shares and businesses (the app explains them and taxes the full value), and the tax a second country can ask for on accounts, shares or anything else that is not a home or land. In the United Kingdom, a home in one part owned by someone who lived in another part: two laws would divide the estate, and the app does not put them together yet. The full list is in the app, under Limits.

## Licence

[GNU GPL v3](LICENSE). Anyone can use, study and change the code. Anyone who passes on a changed version must share its code too, under the same licence.

See also the [changelog](CHANGELOG.md), the [roadmap](ROADMAP.md) and [how to contribute](CONTRIBUTING.md).
