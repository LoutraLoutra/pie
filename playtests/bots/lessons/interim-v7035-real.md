# Lesson visibility, interim: v70.35 Real (18 Dec, ~14:45)
Paired same-seed lives, 100 pairs per lesson, one life each, sensible card policy.
win = share of decided pairs where the habit ends richer at 68 (own measure); ties = pairs where the habit never came into play.
Raw: res_v7035_real.json (same folder). Columns: win, tie, mean wealth gain, p10 wealth on/off, bankrupt on/off, Balanced score gain, shown on/off.

| Lesson | win | tie | wealth gain | p10 on / off | bankrupt on / off | score Bal | read |
|---|---|---|---|---|---|---|---|
| Pension + match | .99 | .14 | +◕248k | 1.7k / 0 | 9% / 12% | +1.6 | clear |
| Index vs cash | .83 | .08 | +◕253k | 87k / 82k | 9 / 11 | +0.1 | clear in money, nearly invisible in score |
| Fees (index vs star) | .79 | .10 | +◕27k | 93k / 96k | 10 / 7 | −0.1 | clear in money, small (honest) |
| Start early | .61 | .34 | +◕31k | — | 13 / 15 | −0.1 | RERUNNING (OFF arm design fixed) |
| Hold in a crash | .82 | .49 | +◕59k | 87k / 82k | 9 / 9 | +0.3 | clear when a crash happens |
| Don't bet on hype | .82 | .09 | +◕177k | 93k / 58k | 10 / 11 | +1.7 | clear |
| Frugal vs comfortable | .83 | 0 | +◕665k | 116k / −15k | 9 / 43 | +7.1 | very strong (maybe too strong) |
| Cushion | .38 | .05 | ~0 | 98k / 90k | 10 / 10 | +3.0 | costs growth, pays in pie score |
| Pay card debt | .87 | .16 | +◕17k | −40k / −84k | 9 / 41 | +8.5 | clear |
| Insurance | .44 | 0 | +◕40k | 87k / 28k | 9 / 12 | −0.8 | protects the bad tail; slightly lowers average pie |
| ISA wrapper | .89 | .16 | +◕112k | 87k / 93k | 9 / 9 | +0.2 | clear in money |
| Skills jar | .67 | .79 | +◕43k | — | 9 / 11 | +0.9 | mostly untested: see note 2 |
| Will + marriage | .52 | 0 | +◕164k | 87k / 17k | 9 / 14 | +2.9 | clear protective |
| Refuse scams | .61 | .35 | +◕7k | — | 9 / 8 | +0.2 | faint: scams cost little |
| Buy a home | .64 | .27 | +◕75k | 87k / 70k | 9 / 4 | +1.2 | real trade-off |

Notes
1. Index vs cash: Wealth +3.6, Passive +3.9, but People −2.1, Purpose −1.7, Fun −3.5. The big cash jar calms money worries, which cancels the score gain. Real evidence does link savings buffers to wellbeing, so this may be right, but it means the pie barely rewards investing over cash.
2. "Fill my ISA" (default ON since v70.31) sends the first ◕20k/yr of spare pay into the index before the jar split. So for most earners the split (skills, safety, fun jars) gets nothing, and 79% of skills pairs were identical. Rerunning skills with Fill my ISA off. Design question for Loutra: the default quietly makes the split irrelevant.
3. Comfortable lifestyle on a typical wage: 43% bankrupt (card debt builds while the pension is locked; bankruptcy at ~58). Queued v70.36 creep retune should soften this.
4. Insurance lowers every non-money slice by about 1–1.7 (premiums squeeze the fun budget), while lifting the p10 from ◕28k to ◕87k.
5. "Shown" (keyword hits in diary/letter text) is 1.0 on both arms for most lessons, so it doesn't separate. Start early and scams are never mentioned (0/0).
Still to run: gifts (3 generations), start early rerun, skills rerun, v70.22, v70.29, Gentle, Harsh, stage 0–2 checks.
