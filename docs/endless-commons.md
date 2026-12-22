# The falling commons (endless mode)

Loutra's premise (22 Dec 2026): unless the rules change, things get worse until society breaks down. The way out is for the player, and the society they live in, to gain the wisdom to change the rules before that happens.

## What the game does
- After generation 3 a hidden level, the commons (`S.com`, 100 to 0), falls at every handover. It falls faster as more families struggle, so decline feeds itself.
- Every turn it takes the same amount from Health, People, Purpose and Fun. Wealth is a shield worth up to 80%, and the shield thins as the commons falls.
- The Crier's figures and stories follow the same level.
- At zero, society breaks down and the game ends for every family.
- No tax, pay, pension or investment rule is touched. Home prices keep outrunning pay up to a ceiling (`HPTOP`).

There is no way out yet. Changing the rules together comes after the small-pacts pilot.

## Evidence and design choices
Sources and the full table: https://claude.ai/artifact/MK5t3KtiNiBitusZwVRbmF
- **Evidence:** housing takes far more of poor households' income than it did, and little more of rich ones'; UK public wealth is below zero and public debt is on an unsustainable path; historical crises usually end badly, but some societies reformed in time.
- **Design choice, not evidence:** how fast the commons falls, how thick the shield is, and when society breaks. That even the richest lose in the end is plausible, not proven.

## Bot results when it was built (average life score by thirds of estate)
| Real-world, 12 games | Gen 3 | Gen 4 | Gen 5 | Gen 6 | Gen 7 | Gen 8 | Gen 9 |
|---|---|---|---|---|---|---|---|
| Poorest third | 25 | 18 | 11 | 8 | 6 | 3 | 3 |
| Middle third | 59 | 54 | 46 | 41 | 28 | 19 | 13 |
| Richest third | 78 | 66 | 66 | 58 | 53 | 41 | 30 |

Society breaks after generation 8 or 9 on Real-world, 12 or 13 on Gentle and 7 on Harsh. With the commons switched off, the poorest third still falls from 25 to 13 by generation 5: most of their early fall comes from the older drift (rents, safety nets) and from the spender and gambler bots' own habits.

`tools/decline-check.js` keeps this under review on every pull request.
