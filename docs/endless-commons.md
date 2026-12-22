# The falling commons (endless mode)

Loutra's premise (22 Dec 2026): unless the rules change, things get worse until society breaks down. The way out is for the player, and the society they live in, to gain the wisdom to change the rules before that happens.

## What the game does
- After generation 3 a hidden level, the commons (`S.com`, 100 to 0), falls at every handover. It falls faster as more families struggle, so decline feeds itself.
- Every turn it takes the same amount from Health, People, Purpose and Fun. Wealth is a shield worth up to 80%, and the shield thins as the commons falls.
- The Crier's figures and stories follow the same level.
- At zero, society breaks down and the game ends for every family.
- No tax, pay, pension or investment rule is touched. Home prices keep outrunning pay up to a ceiling (`HPTOP`).

- Food slowly gets dearer (`foodArr` in `02-rules.js`): 0.3% a year on Real-world, 0.67 points more in five-year spells with storms, up to twice the first price. It lifts the food share of living costs only, so families with little left over feel it most.

There is no way out yet. Changing the rules together comes after the small-pacts pilot.

## Evidence and design choices
Sources and the full table: https://claude.ai/artifact/MK5t3KtiNiBitusZwVRbmF
- **Evidence:** housing takes far more of poor households' income than it did, and little more of rich ones'; UK public wealth is below zero and public debt is on an unsustainable path; historical crises usually end badly, but some societies reformed in time.
- **Evidence on food:** [real farm prices](https://www.ers.usda.gov/data-products/charts-of-note/76174) fell about 1% a year from 1900 to 2010 but have risen since about 2001. Warming could add [0.9 to 3.2 points a year to food prices by 2035](https://www.scimex.org/newsfeed/food-prices-might-be-rising-already-but-climate-change-could-make-it-worse), and 0.3 to 1.2 to all prices. The 2022 heat added about 0.67 points in Europe. The poorest fifth in the UK spend [15% of their money on food, against 11% on average](https://www.gov.uk/government/statistics/family-food-fye-2025/family-food-fye-2025).
- **Judgement on food:** the game's yearly rises sit below that range, because they run for centuries and farms adapt. The ceiling of twice is a guess.
- **Design choice, not evidence:** how fast the commons falls, how thick the shield is, and when society breaks. That even the richest lose in the end is plausible, not proven.

## Bot results when it was built (average life score by thirds of estate)
| Real-world, 12 games | Gen 3 | Gen 4 | Gen 5 | Gen 6 | Gen 7 | Gen 8 | Gen 9 |
|---|---|---|---|---|---|---|---|
| Poorest third | 25 | 18 | 11 | 8 | 6 | 3 | 3 |
| Middle third | 59 | 54 | 46 | 41 | 28 | 19 | 13 |
| Richest third | 78 | 66 | 66 | 58 | 53 | 41 | 30 |

Society breaks after generation 8 or 9 on Real-world, 12 or 13 on Gentle and 7 on Harsh. With the commons switched off, the poorest third still falls from 25 to 13 by generation 5: most of their early fall comes from the older drift (rents, safety nets) and from the spender and gambler bots' own habits.

With dearer food (v72.04), 12 matched games, same seeds:
| Real-world | Gen 3 | Gen 4 | Gen 5 | Gen 6 | Gen 7 | Gen 8 | Gen 9 |
|---|---|---|---|---|---|---|---|
| Poorest third, before | 26 | 20 | 16 | 11 | 11 | 7 | 5 |
| Poorest third, with food | 26 | 20 | 14 | 9 | 7 | 4 | 4 |
| Middle third, before | 67 | 59 | 50 | 45 | 33 | 24 | 21 |
| Middle third, with food | 67 | 60 | 47 | 30 | 18 | 15 | 16 |
| Richest third, before | 78 | 73 | 63 | 55 | 54 | 41 | 28 |
| Richest third, with food | 78 | 71 | 57 | 47 | 42 | 34 | 26 |

Food costs about 38% more by the start of generation 5 and reaches its ceiling around generation 6. The middle third loses most, because the poorest have little left to lose.

`tools/decline-check.js` keeps this under review on every pull request.
