# Keeping the money rules current

Every UK money figure lives in `prototype/js/00-rulebook.js` with its source, tax year and the date it was checked.
Loutra chose this rhythm on 21 December 2026: an April patch, a note after the autumn Budget, and a quiet monthly check.

## Sources that count
1. **Set a rule:** GOV.UK (HMRC, DWP, Student Loans Company) and legislation.gov.uk.
2. **Set a price, wage or likelihood:** ONS and other official statistics.
3. **Tell us to look, never set a figure:** MoneySavingExpert, the Low Incomes Tax Reform Group, news, AI answers.

Where no official figure exists, use the best source and mark the rule `est:1`.
Only rules in force change the game. Announced changes go in `next`.

Quickest first look: the Treasury's "Annex A: rates and allowances", published with each Budget, lists most tax figures for this year and next on one page (`RULESRC.ann`). DWP's proposed rates (`RULESRC.dwp`) do the same for benefits. Both addresses change every year.

## Monthly check (read-only)
1. Read each page in `RULESRC` and compare its figures with `v`, and with `next.v` for the coming year.
2. Compare figures, not page dates: GOV.UK's "updated" date often doesn't move when a figure does.
3. If nothing differs, say nothing. If something differs, tell Loutra which rule, the old and new figure, the start date and the link.
4. If a page can't be read, try again next month; after two misses in a row, say so.

## After the autumn Budget
Fill in `next` for every published change, marked `proposed` or `announced`. Send Loutra one short "coming in April" note. The game doesn't change.

## April patch
1. Re-read every source. Update `v`, the tax year and the check date, and remove used `next` entries.
2. Have a second, separate reading of each changed figure that hasn't seen the first answer.
3. Update the expected figures in `tools/rules.js` and the hourly rates in `tools/pay-check.js` from GOV.UK, not from the rule book. Update the UK pay figures in `tools/grad-pay-check.js` from the latest ONS pay survey (Table 14.7a).
4. Move pay, rent, living costs and house prices to the new year in the same patch (ONS), so benefits don't drift against prices. Event-card amounts can wait for a sweep every three years.
   Rent has its own tax rates from April 2027 (22%, 42%, 47%, [GOV.UK](https://www.gov.uk/government/publications/changes-to-tax-rates-for-property-savings-dividend-income/changes-to-tax-rates-for-property-savings-dividend-income)): `year()`, `budget()` and `flNet()` all tax rent like pay today, so change the three together.
5. Lives already under way keep the figures they started with. **Not built yet:** it needs last year's figures kept beside the new ones and the tax year saved with each game. Build it before the first patch.
6. Run the money audit, then show Loutra a before-and-after table before release.

## Rules without a figure

`RULELAW` in `00-rulebook.js` holds rules that are words, not amounts (such as what happens when an heir dies before the giver), each with its source and check date. Read them again in the April patch.

## Not in the rule book yet
These are still written where they are used, or have no source recorded:
- the 35 and 10 qualifying years, the defined benefit pension rates and early-pension reductions
- workplace pension minimums and the 25% pension and Lifetime ISA bonuses
- stamp duty percentages, gift-tax taper steps and Gift Aid percentages
- the Pension Credit savings rule and the 85% childcare share
- childcare, council tax and school-meal amounts
- student loan amounts for middle and higher family incomes, and the placement-year fee
- child maintenance percentages
- wages, rents, living costs and house prices (evidence documents hold their sources)

## Housing law to watch
The Home door in Freedom (`js/26-good-life.js`) follows housing law, though no money figure depends on it:
- Renters' Rights Act: no evictions without a reason in England from 1 May 2026; a landlord who sells must give notice. In the game.
- Commonhold and Leasehold Reform Bill (introduced 19 November 2026): would cap ground rents and end forfeiture. Not law yet, so not in the game. Check again each April.

`RULEGAPS` in the rule book lists where the game knowingly differs from the UK.
