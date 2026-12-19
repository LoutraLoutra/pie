# Lesson visibility test: results (18 Dec 2026, ~19:50)
Loutra's ask (10:29): make sure the changes aren't drowning out the insights players should pick up.
Method: paired lives on the same seed, habit ON vs OFF, everything else the same; sensible card choices for the player (scams refused, safest option first); one life each unless noted.
Builds: v70.35 (live at 11:27, frozen for the run), v70.22 (before the evidence work). v70.29 skipped to save time (it sits between the two).
Real: 100 pairs per lesson (v70.35), 60 (v70.22). Gentle and Harsh: 30 pairs each, so read them as direction only.
win = share of pairs where the habit ends richer at 68 (pension: pot at 68; debt: lower peak card debt), ignoring pairs where the habit never came into play (tie).
score Bal = change in the Balanced pie score from the habit. Raw JSON: res_*.json in this folder.
The three cost fixes in v70.33–v70.35 (lending cap, couples' rent, lifestyle creep) came from this test's first runs.

| Lesson | v70.35 win | wealth gain | p10 on/off | bankrupt on/off | score Bal | v70.22 win | v70.22 score | Gentle win/score | Harsh win/score |
|---|---|---|---|---|---|---|---|---|---|
| pension | 0.99 (n100) | ◕+248k | 2k / 0k | 9% / 12% | +1.6 | 0.84 | +3.3 | 1.00 / +3.0 | 0.96 / +2.8 |
| index | 0.83 (n100) | ◕+253k | 87k / 82k | 9% / 11% | +0.1 | 0.66 | -0.9 | 0.62 / -1.3 | 0.63 / -0.6 |
| fees | 0.79 (n100) | ◕+27k | 93k / 96k | 10% / 7% | -0.1 | 0.56 | -1.1 | 0.61 / -1.0 | 0.63 / +0.2 |
| early | 0.64 (n100) | ◕+35k | 82k / 82k | 13% / 15% | -0.1 | 0.65 | -0.3 | 0.58 / -1.2 | 0.61 / -0.6 |
| crash | 0.82 (n100) | ◕+59k | 87k / 82k | 9% / 9% | +0.3 | 0.75 | -0.4 | 0.73 / +0.5 | 0.82 / -0.3 |
| hype | 0.82 (n100) | ◕+177k | 93k / 58k | 10% / 11% | +1.7 | 0.66 | +0.9 | 0.72 / +0.3 | 0.63 / +1.8 |
| frugal | 0.83 (n100) | ◕+665k | 116k / -15k | 9% / 43% | +7.1 | 0.85 | -6.3 | 0.70 / +2.8 | 0.87 / +8.5 |
| cushion | 0.38 (n100) | ◕-1k | 98k / 90k | 10% / 10% | +3.0 | 0.38 | +3.1 | 0.29 / +1.6 | 0.37 / +5.9 |
| debt | 0.87 (n100) | ◕+17k | -40k / -84k | 9% / 41% | +8.5 | 0.73 | +5.3 | 0.77 / +7.9 | 0.89 / +8.4 |
| ins | 0.44 (n100) | ◕+40k | 87k / 28k | 9% / 12% | -0.8 | 0.55 | +0.7 | 0.40 / -0.1 | 0.37 / -1.9 |
| wrap | 0.89 (n100) | ◕+112k | 87k / 93k | 9% / 9% | +0.2 | 0.93 | +0.1 | 0.83 / -0.4 | 0.92 / +0.1 |
| skill | 0.67 (n100) | ◕+43k | 87k / 87k | 9% / 11% | +0.9 | 0.64 | +0.0 | 0.44 / +0.2 | 0.50 / +0.7 |
| skillnx | 0.60 (n500) | ◕+53k | 65k / 65k | 12% / 14% | +0.5 | — | — | — | — |
| will | 0.52 (n100) | ◕+164k | 87k / 17k | 9% / 14% | +2.9 | 0.42 | +1.5 | 0.37 / +0.8 | 0.47 / +2.1 |
| scam | 0.61 (n100) | ◕+7k | 87k / 82k | 9% / 8% | +0.2 | 0.42 | -0.2 | 0.40 / -1.1 | 0.56 / +1.1 |
| buy | 0.64 (n100) | ◕+75k | 87k / 70k | 9% / 4% | +1.2 | 0.70 | +4.2 | 0.89 / +0.1 | 0.84 / +1.1 |
| gifts | 0.00 (n50) | ◕-2k | -2k / -2k | 24% / 24% | -0.0 | — | — | — | — |

## Headlines
1. The changes did not drown the lessons. Against v70.22, most lessons are now clearer in money terms: pension .84→.99, index .66→.83, fees .56→.79, hype .66→.82, debt .73→.87, crash .75→.82. Sound-plan bankruptcy fell from 30% to 9%, so luck now drowns out less.
2. Frugal flipped from costing pie score (−6.3 in v70.22) to paying (+7.1). Comfortable spending on a typical wage goes bankrupt 43% of the time (card debt while the pension is locked). Recheck after v70.36's creep retune.
3. The pie score barely rewards the investing lessons. Index (+◕253k), ISA wrapper (+◕112k) and fees (+◕27k) move the Balanced score by only −0.1 to +0.2. Investing lifts Wealth and Passive, but the big cash jar's calm lifts People, Purpose and Fun as much. Evidence thread proposal: cash calm saturates at ~6 months of costs, with investments counting about half.
4. "Fill my ISA" (on by default since v70.31) sends the first ◕20k a year of spare pay into the index before the jar split. So the skills jar, heir gifts and other jars rarely get money. Skills with Fill my ISA off (500 pairs): win .60, +◕53k, Purpose +1.2, score +0.5, so it is faint. The gifts test (3 generations) came back empty for the same reason, so it is untested. Design choice for Loutra.
5. Protective habits work as they should: they guard the bad tail rather than the average. Will + marriage lifts the p10 from ◕17k to ◕87k (score +2.9). Insurance lifts it from ◕28k to ◕87k but costs about 0.8 score on average, and on Harsh (n=30) it lost money. Cushion is wealth-neutral and adds +3 to the score.
6. Start early (25 vs 40, same habit afterwards): win .64, median +◕147k at 68 (◕805k vs ◕657k), score −0.1, because Fun pays for it now. Faint in the score. Never mentioned in the diary or letter text.
7. Scams barely register: refusing them is worth +◕7k on average. The evidence thread will send real loss sizes by scam type. Scams are never mentioned in the text.
8. The "shown" keyword check (lesson words in the diary, letter and recap) hits on both arms for most lessons, so it can't tell them apart. Start early and scams score 0 on both arms. Evidence thread to propose subtle lines.
Still running: stage 0–2 checks on v70.35 (3-generation bots and strategy search), compared with v70.28/v70.22. Results follow as an addendum.
