# School choice and number of children (v70.41, Real, 3 generations, 50 seeds per arm, same seeds 30000–30049)
Harness: sound plan; every generation takes the first university offer if one comes (so the degree rate shows offers, not choices); the parent chooses the same school at both stages; 2 children per generation in the school arms.

## School choice (2 children each generation; the parent's choice at both stages, heir outcomes are generation 2)

| School | n | parent's choice stuck* | heir degree | heir subject hi/mid/lo/voc | heir pay 30 | heir pay 50 | heir score | parent score | parent wealth at last turn | family score |
|---|---|---|---|---|---|---|---|---|---|---|
| local | 50 | 96% | 92% | 20/20/5/1 | ◕37k | ◕53k | 58.4 | 56.8 | ◕1557k | 272 |
| catch | 50 | 96% | 94% | 23/20/0/4 | ◕38k | ◕58k | 57.2 | 55.9 | ◕1238k | 276 |
| priv | 50 | 50% | 92% | 18/25/3/0 | ◕42k | ◕57k | 55.1 | 52.2 | ◕857k | 261 |

*share where the recorded first-stage school matches the arm (private falls back to local when the bursar says no).

## Number of children (same seeds; target children per generation)

| Target | n | actual kids per gen (mean) | gen scores (mean) | family score ×N (game) | family score 1+0.5(N−1) | gen-1 wealth at last turn |
|---|---|---|---|---|---|---|
| 0 | 50 | 0.00 | [66.3, 73.9, 72.8] | 213 | 213 | ◕3196k |
| 1 | 50 | 1.00 | [59.0, 61.2, 62.0] | 182 | 182 | ◕2277k |
| 2 | 50 | 1.97 | [55.9, 57.2, 54.5] | 330 | 249 | ◕1238k |
| 3 | 50 | 2.58 | [53.0, 52.7, 53.1] | 407 | 283 | ◕550k |

## Reading
- School choice barely moves the heir under current rules. Degree rates are 92–94% in every arm, and the subject mix is similar. Heir pay is ◕37–42k at 30 and ◕53–58k at 50, and heir scores are 55–58 across arms. Private gives the highest pay at 30 (+◕5k), but scores lower for heir and parent. It costs the parent about ◕700k of wealth by their last turn (◕857k vs ◕1.56m), and half the private arm couldn't afford it (the bursar sent them local). Moving near a top school costs about ◕320k of wealth and gains ◕5k of pay at 50, within noise.
- Children: each extra child lowers every generation's own score (66 → 59 → 56 → 53) and the parent's wealth (◕3.2m → ◕2.3m → ◕1.2m → ◕0.55m).
  - Family score ×N (the game now): 0 children 213, 1 child 182, 2 children 330, 3 children 407. Having more children is strongly rewarded, and one child scores worst of all.
  - Family score ×(1+0.5 per extra child): 213, 182, 249, 283. More children still pay, by less.
  - With either formula, a childless line (with an orphan heir) beats a one-child family. That's because the heir in a childless line still plays and inherits the whole estate.
- The target of 3 children reached 2.58 on average (fertility odds and age limits).
