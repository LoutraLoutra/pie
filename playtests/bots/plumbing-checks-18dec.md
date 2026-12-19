# Plumbing checks for the evidence thread (18 Dec 2026)

Builds: v70.28 (frozen copy t28p.html) for the controlled runs, and v70.29 for the partner-death rerun.
Tools: /tmp/t/bt (ss4.js with a fixed strategy, seeded, one life, Real setting).

## 1. Frugal: does the freed money reach Wealth?
Controlled run: the same 100 seeds (2000–2099), Balanced mode, the same sound plan (steady job, pension, insurance, index investing, home), only the budget differs.

| | Frugal | Comfortable |
|---|---|---|
| Score, mean / median | 35.9 / 32.5 | 36.6 / 35.9 |
| Net worth at death, p10 / median / p90 | -12k / 16k / 1.08m | -23k / 0 / 184k |
| Pots at 58, median | ◕144k | ◕65k |
| Bankrupt at some point | 39% | 74% |
| Slice points: Wealth / Passive / People / Fun | 24.7 / 24.1 / 51.4 / 23.9 | 13.8 / 17.7 / 63.7 / 32.0 |

Paired score difference: -0.7 (se 1.0), so the two are level.
Yes, the freed money reaches Wealth: the pots at 58 more than double and bankruptcy halves.
The cost shows up in People and Fun, as intended.
So frugal is now a real trade-off, not a dead option.

## 2. Index vs cash (Treasure Keeper and Family First)
Controlled run: seeds 3000–3099, normal budget, the same plan, only the investment choice differs.

| | TK index | TK cash | FF index | FF cash |
|---|---|---|---|---|
| Score mean | 38.6 | 38.5 | 34.0 | 34.3 |
| Paired diff (se) | +0.1 (0.7) | | -0.4 (0.5) | |
| Net worth p90 | 576k | 498k | 564k | 434k |
| Pots at 58, median | 65k | 66k | 65k | 66k |

The gap from the random-strategy data was noise.
But index barely beats cash here either, because in most of these lives there is little left over to invest.
The trace of a typical bankrupt life (seed 3028) shows why: a lifelong teaching assistant on ◕22.6k, renting, single again after a split, taking random costly life cards (a wedding abroad, a romance scam, holidays). The card debt grows from ◕3k to ◕56k at 20%.
**The bots pick life cards at random, so even a "sound plan" accepts costly temptations.** That inflates bankruptcy (about 56% here) and hides the investing lesson. A human who declines temptations would not see this.
Suggestion for stage 1 of the programme: re-run the lesson checks with a card policy (decline temptations, take cheap options), so the test measures the plan, not the coin flips.

## 3. Partner deaths
The fall from v70.22 to v70.28 is mostly less exposure: more divorces (0.44 vs 0.26 per life) and fewer partnered years at 60+ (4.8 vs 6.4 per life).
On the ×0.4 in ptRisk: 0.4 is the sudden share. The other 0.6 comes through the warned path (foreWarn), so the total is the full life-table rate, not 40% of it.
v70.29 adds the partner's own Health to their death risk, as for the player.
Confirm rerun (24 three-generation games, seeds 5000–5023): partner deaths 40 (v70.28: 34); per 1,000 years of ended partnerships, 9.5 vs 9.4.
Small sample, but in the expected direction, with no blow-up.

## 4. The ◕37.7m estate (seed 5015, Sita, generation 3)
No leak.
Generation 1 opened a ◕144k Walled Garden for the grandchild. It grew to ◕772k, then sat untouched in the family pot from about 48 to 88, with several lucky five-year jumps (+107%, +115%).
It reached ◕12.4m at 88, and the life extension to 100 (lucky world years, about 9.7% a year) tripled it. Table Tithe took ◕14.9m.
This is compounding plus luck on a pot nobody spends. The fix belongs to the "runaway fortunes" item in the next balance pass (for example, heirs drawing on the pot), not to returns.

## 5. PAR (typical slice) re-measure
From v70.28 three-generation Real games, all lives: Wealth 22.7, Passive 24.7, Health 34.7, People 42.8, Purpose 38.1, Fun 22.9 (average 31.0).
The PAR in the code is older: 22.6 / 18.9 / 42.6 / 54.4 / 50.3 / 25.6.
Proposal: use the three-generation figures. Not changed yet; needs Loutra's OK, since it moves every values mode a little.

## 6. Insurance and the bad tail (Real, about 350 lives each, random strategies)
With vs without insurance: p10 score 15.1 vs 14.6, median 27.7 vs 26.7; bankruptcy 70% vs 66%; net worth p10 the same.
In random play, insurance barely moves the bad tail, because random card picks and budgets swamp it.
The same card-policy re-run (item 2) is the right test.

## Found along the way: a pension-access bug (UK rules)
When money runs short, take() sells the pension before 58 (with a 25% haircut) before it lets debt build up.
In the UK, a pension can't be touched before the minimum pension age (55, rising to 57 in 2028), except for ill-health. So the game lets people drain their pension early, which teaches the wrong thing.
Fix proposed to the thread that now owns index.html: no pension access before 58 unless the meeple is forced out of work by ill health.
