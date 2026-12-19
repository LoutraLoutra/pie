# PIE scoring system as of v70.22 (17 Dec 2026)

Kept so we can go back to it. A full copy of the game at this version is in `archive/index-v70.22.html`.

## Score
- Score is the average pie over every five-year turn lived (EARLYW = 1, so every turn counts equally).
- Health, People, Purpose and Fun are averaged per turn, then shaped by `100 × (avg/100)^0.8 − 0.5 × scars`.
- Wealth: `wNow = 100 × (1 − e^(−W / 350,000))`, where W is household net worth plus the partner's pension, halved while in a couple. 30 is about ◕125k and 60 is about ◕321k.
- Passive income engine: `piNow = 100 × min(1, passive income ÷ living costs)`.
- Values modes double one slice (base weight 2, doubled 4). The extra weight is measured against PAR = {w 22.6, pi 18.9, h 42.6, r 54.4, p 50.3, f 25.6}, PARAVG 35.7, so every mode averages the same for the same play.

## Slice web (in `slices()`)
| Slice | At 60 or more it lifts | Below its low line it drags | Low line |
|---|---|---|---|
| People | Fun +4, Health +3 | Fun −4, Health −3 | 30 |
| Health | Purpose +2.5, Fun +2 | Purpose −3, Fun −2.5 | 30 |
| Purpose | Health +2, People +1.5 | Fun −3, Health −1.5 | 25 |
| Fun | People +2, Health +1.5 | Health −3, People −1.5 | 20 |

Each effect applies every turn and is scaled by K = years per turn ÷ 10.
Note: Purpose's drag hits Fun and Health, but WEBT (used for captions) says Health and People. Fix this in the balance pass.
- Passive engine at 50% or more (while working): People +2, Health +1.5.
- Wealth at 55 or more: Fun +2 ("No money worries").

## Fun
- Fun fades by (1 − 0.35^K) × Fun every turn ("Good times fade"). With five-year turns, that is about 41% a turn.
- Play time gives +7.5 a point. Fun money gives 14 × √(fun spend ÷ 1,000), capped at 10 a turn.
- Starting slices are Health 52 (68 if fit), People 50 (66 if sociable), Purpose 45 and Fun 45.

## Cushions and ceilings
- fx() cushions negative non-People hits: People 65 or more ×0.6, below 30 ×1.3. Purpose 60 or more ×0.85.
- Fun is capped when People is below 35 or Health is below 30.
- Paid gains are capped at 6 points a turn (Fun 10).
