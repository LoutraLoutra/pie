# Stage 0–2 rerun on v70.35 vs v70.28 (and v70.22): addendum to report 2
Same bots and seeds as round 2: 24 three-generation games on Real (360 lives), 12 each on Gentle and Harsh; strategy search 700 random-strategy lives on Real, 70 each on Gentle and Harsh. Raw: results-v7035.json, results-v7028-v7022.json (this folder).

## Stable or better (Real, v70.35 vs v70.28)
- Death by 68: men 12% / women 5% (v70.28 5% / 7%, v70.22 27% / 35%). Median death 83. Small samples per sex; the bt seeds skew female.
- Partner deaths per life 0.16 (v70.28 0.09), closer to evidence. Divorces 0.38 (0.44).
- Job loss per 10 working years: public 0.11, services 0.18, tech 0.29; slumps 0.35. Unchanged.
- Boilers 1 in 15 owned years (target 12–13). Unchanged.
- Pay by decade (all): 24.7k / 30.1k / 33.3k / 31.4k / 27.1k, the same shape as before.
- Careful bots' life score: cass 51.6, sita 57.2 (v70.28 48.0, 49.9). Steady job is still the strongest option (+6.3). Hustle is −4.1. No dominant option.
- Random strategies: bankrupt 69% (v70.28 68%). Luck is 80% of score variance.

## New flags
1. Home ownership halved. Owner-turns per life fell from 2.08 to 0.89 on Real (Harsh 0.52), and boilers per life from 0.83 to 0.34. The 4.5× lending cap (v70.33) is the likely cause. UK owner-occupation is about 65% of households, so the game is probably now too hard to buy in. Check: share of lives owning by 35/45/55 against ONS/EHS figures, and whether the cap should count joint income or a deposit.
2. Graduate pay premium shrank: grads at 50 earn ◕34.1k vs non-grads ◕31.2k (+9%; v70.28 +34%). Mid-subject 40–59 median ◕36.5k vs ◕32.3k (+13%). Few grads in the sample (~60 lives), but well below the ~20%→40% target. Worth a look (did the creep or cap change who studies, or is it pay?).
3. Investing barely shows in the pie score here too. In random play, Balanced: pension +1.2 (v70.28 +4.1), index vs cash +0.1 (+2.4). Pension now lifts Wealth but slightly lowers Health, People and Purpose, where in v70.28 it lifted every slice. This matches the lesson test (cash calm); the evidence thread's saturation fix should help.
4. PAR has drifted: measured w 28.4, pi 30.3, h 36.9, r 44.6, p 41.5, f 26.2 against the approved w 22.7, pi 24.7, h 34.7, r 42.8, p 38.1, f 22.9. Re-measure after the next balance changes, before updating.
5. Big estates are still there: 23 of 360 handovers over ◕5m (v70.28 18), max ◕37.9m. The top 5 are still the untouched inheritance jar compounding over three generations (known; fix in the next balance pass).
6. Pre-existing, not new: childless 46% (UK ~18–20% by 45) and mean mother's age at birth 38 (UK ~31). These come from bot behaviour (baby choice timing) more than the rules; human-play data needed.
Gentle and Harsh (n=12 games, 70 strategy lives) agree in direction; Harsh lesson checks are too noisy to read (n=10 per mode).
