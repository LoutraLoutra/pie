# Build brief: Hearthmere comes alive (all ten reveal items)

Approved by Loutra on 16 Dec 2026 ("Build all ten"). The plan is at https://claude.ai/artifact/Wy2XrZ7kAs7mXbuFPdh9z3 and the canon is in the world bible, https://claude.ai/artifact/6P2zCPcBqKyVLcRt843Lwh.
This file holds all the words. The prototype thread owns the build, the layout and the money and UI tooltips.

**Ground rules**
- Hearthmere is felt, never lectured. Each item adds presence: a place, a person, or news about the player's own town.
- Never name Old Stoker, the Crumbwardens' secret, the Wardens' Question or the Far Shore's history. Cookies and Lastlines stay unexplained.
- In-world words only on screen; real-world meanings live inside tooltips.
- Region keys match the code: kiln, gild, spark, bright, hollow, long, salt.
- Defaults I chose where Loutra hasn't decided yet (easy to change):
  - The person who cut the birthday pie gives the first-turn tips.
  - Real-world names (ISA, National Insurance, "like the UK") appear only inside tooltips, never on screen (Loutra, 16 Dec).
  - About a third of the lore is visible.
- After any change that touches money logic, run a quick money audit. Don't run full playtests without asking Loutra.

---

## 1. Map of Hearthmere (size L)
One illustrated island map in the toy-box style (soft shading, light from the top left). It shows:
- the seven regions
- the Commons in the centre
- the Ember Isles offshore to the south
- the Far Shore as a faint coastline at the top edge, with no label

| Key | Place | Where | Label on the map (shown on hover or tap) |
| --- | --- | --- | --- |
| kiln | Kilnbury | South-east, on the tidal river Wend | The capital. Highest pay, highest prices. |
| long | Longfield | Centre-west, around the Commons | Farms, villages and bakeries. Cheap, slow and kind. |
| bright | Brightwater | East coast port | Shops, trains, trade. Two lighthouses. |
| spark | Sparkwright | Just north of Kilnbury | Tech firms, labs and studios. Everything new. |
| gild | Gildhaven | Sunny south coast | Old money, galleries, grand houses, care homes. |
| hollow | Hollow Downs | Northern hills | Old mining towns where the trades are learnt. Cheap. |
| salt | Saltmarsh | Far north-east | Fishing coast, marshes and storms. Cheapest homes. |
| (none) | The Commons | Centre | Commons Hall (parliament) and the Long Table. |
| (none) | Ember Isles | Off the south coast | The holiday everyone dreams of. |

**Where the map appears**
- The opening (item 4).
- A small map pin icon in the meeple's header. It opens the map with the home pin; another timeline's home shows as a faint pin.
- Job offers and moves. A job in another region shows a mini-map, or a line such as "In Gildhaven (south coast): starts…". When the meeple moves, the pin moves too.
- In the Album, a family map shows where each generation lived.

## 2. A home town that matters (size M)

**The table scene**
- The window shows the home region. winScene already does this.
- The carer's line names the region: "Seven years old, in Saltmarsh. Make a wish."

**The look-back at 18**
Add one line about home, chosen by region:

| Region | Line |
| --- | --- |
| kiln | "Kilnbury never sleeps, and neither does the rent. Everything's here, if you can afford it." |
| long | "Longfield is fields and bakeries and everybody knowing your business. Quiet. Maybe too quiet." |
| bright | "Brightwater's loud and busy. Mum says only fools steer by the brighter lighthouse." |
| spark | "In Sparkwright the shops change names every summer. Everyone's building the next big thing." |
| gild | "Gildhaven is beautiful and old and expensive. Half my street is galleries, half is care homes." |
| hollow | "Hollow Downs is cheap and proud. Gran still keeps a jar of coins on the mantelpiece." |
| salt | "Saltmarsh is cheap and kind, and there's not much work. I might have to leave." |

**Diary lines about home**
At most one every other turn. Pick by region, without repeats:
- kiln: "Walked along the Wend after work. Every window lit, every one of them paying more rent than me."
- kiln: "Compact Day queues at the Bakehouse went right round the block."
- long: "Pear blossom on every lane. Old Joe Mulder says this year's trees will fruit when I'm fifty."
- long: "The village bakery had a queue on Hearthday. Same faces, a bit greyer."
- bright: "Watched the ferries come in. Somebody's always arriving in Brightwater."
- bright: "The Tall Light was on all night. I steered home by the Low one."
- spark: "Another café on our street closed and opened as something with an app."
- spark: "Everybody at the bus stop was talking about a coin I'd never heard of."
- gild: "Sea-front benches all have little brass plaques now. Somebody's Gran on every one."
- gild: "Gallery night on the front. Free wine, and prices I can't say out loud."
- hollow: "Brass band practising up the hill again. You can hear it from the old pithead."
- hollow: "Helped a neighbour fix a boiler. Paid in cake. Fair."
- salt: "Storm off the marsh last night. Half the street was out at dawn checking boats."
- salt: "Fish was cheap at the harbour, petrol wasn't."

## 3. A small Crier every turn (size M)
- In each recap, add a folded paper above or beside the diary: one headline and one local story.
- Headline: the chapter's world event with its nickname, e.g. "THE HOLLOW WINTER: firms cut jobs across Hearthmere".
- Local story: one line about the player's home region. It comes from the national figures (nation()) and the region, and it doesn't comment.
- The full front page stays at act starts and handovers.

**Headlines, by event type** (pick from NICK):
- crash: "{NICK}: shares fall a third at the Counting Rows"
- slump: "{NICK}: firms cut jobs across Hearthmere"
- boom: "{NICK}: prices soar, Hype coins go wild"
- infl: "{NICK}: shop prices up again, savers lose ground"
- rates: "{NICK}: Bakehouse Bank raises rates"
- calm: "{NICK}: a quiet year at the Counting Rows"
- flat: "{NICK}: markets go nowhere, again"

**Local stories, by region** (two or three each; numbers from nation()):
- kiln: "Kilnbury rents hit {rent}% of pay." / "Commons Hall debates the Hearth Pension age late into the night." / "Bakehouse queue for the Register of Births stretches down the Wend."
- long: "Longfield harvest festival draws record crowds." / "Village bakery saved by a neighbours' share scheme." / "Longfield Ten runners raise ◕40,000 for the Hearth Service."
- bright: "Brightwater docks hire for the busy season." / "Port rents up again; families move inland." / "Ferry strike strands holidaymakers bound for the Ember Isles."
- spark: "Sparkwright start-up sold for a fortune; staff learn the news online." / "Half the high street changes name in a year." / "Hype coin seller fined for 'guaranteed' returns."
- gild: "Gildhaven care homes full; waiting lists grow." / "Grand house sold to a family from Kilnbury." / "Gallery prices break records on the front."
- hollow: "Hollow Downs apprentices win national trades medal." / "Old pithead reopens as a climbing wall." / "Town hall jar drive raises ◕9,000 for flood families."
- salt: "Storms close Saltmarsh harbour {storms} days." / "Fish prices up as boats stay in." / "Sea wall repairs promised for the third year running."

## 4. A short opening (size M, replaces the four INTRO cards)
- About 40 seconds, captions only, skippable, plays on the map.
- Replay it via How to play and the Register's "Tell me the story again".
- Keep the existing four cards' facts as a "More about Hearthmere" link at the end.

**Beats**
1. Dark screen, an oven glows. "Long ago, on an island called Hearthmere, people grabbed everything they could, and nearly starved."
2. Bakers break bread at a long table. "The bakers made a promise: keep back the seed, feed the oven, return a slice to the table." Small line under it: "Save some. Invest some. Give some."
3. The map draws itself, region by region. "388 years later, the island still keeps the promise, mostly." (The real-world comparison lives only in the Hearthmere tooltip, per Loutra's 16 Dec rule.)
4. A Pie Coin spins and lands: six slices and a gap. "Its money is the Pie Coin." Don't explain the gap.
5. The camera drops onto the home town, then a window. "This is where your story starts." Go to the family table.

The title card keeps its Lastline (titleLL), as now.

## 5. First-turn guide (size M, first game only)
- The carer who cut the birthday pie gives the tips. Show their face from the table scene.
- Show one tip at a time, next to the panel it explains. Each tip can be dismissed, and they don't come back after the first game.
- Each tip shows only the in-world line on screen. The plain line, with any real-world name, goes in its tooltip.

| Panel | In-world line (on screen) | Plain line (tooltip only) |
| --- | --- | --- |
| Safety jar | "Keep a jar on the mantelpiece, love. Three months of bills, at least." | Cash for emergencies stops a bad year turning into debt. |
| Pension (Baker's Half) | "If the boss adds to your pension, take every coin. That's the Baker's Half: free bread." | A workplace pension with an employer match is free money, locked until 58. |
| Hearth Basket | "Keep back the seed. Whatever you can spare goes in the Hearth Basket, where the Tithe Office can't touch it." | An ISA: up to ◕20,000 a year grows tax-free. |
| Debts | "Pay the card off first. That kind of debt grows faster than any garden." | High-interest debt costs more than investing earns. |
| Slices | "Money's one slice. Don't forget the others, or the pie goes lopsided." | Health, people, purpose and fun count too, and they help each other. |

## 6. Familiar faces (size M)
Surnames follow the regional name pools in regional-names.md (approved 16 Dec).
- Each region has three townsfolk who appear two or three times in a life, through diary lines and the odd life card. They age along with the meeple.
- Use a seeded face (nestFace).
- Diary lines go by life stage: young (18 to 35), middle (36 to 60), old (61 and up).
- Familiar faces should be told apart from the meeple's friends by role, e.g. "Ola from the bakery". The pang() lines can borrow a face's name for envy moments.

| Region | Name | Role | Young | Middle | Old |
| --- | --- | --- | --- | --- | --- |
| kiln | Ola Baxter | Runs the corner bakery | "Ola slipped me an extra roll. 'You look like you need it.'" | "Ola's bakery put its prices up. She looked embarrassed about it." | "Ola retired today. She gave me the last loaf for free." |
| kiln | Tomas Bolter | Neighbour, works in the Counting Rows | "Tomas from upstairs says he's going to be rich by thirty." | "Tomas has a new car. Again." | "Tomas and I sat on the step. He said he wished he'd stopped sooner." |
| kiln | Priya Nanbai | Old school friend, nurse | "Priya's doing nights at the Hearth Service. She still found time for my birthday." | "Priya's ward has a waiting list longer than her arm." | "Priya held my hand at the clinic. Same as at school." |
| long | Joe Mulder | Pear farmer | "Old Joe Mulder planted a row of pears. 'Not for me,' he said." | "Joe's pears fruited this year. He sent a crate round." | "Joe's grandson runs the orchard now. The pears are better than ever." |
| long | Amara Sowerby | Village baker | "Amara let me help knead on Loaf Day." | "Amara's bakery nearly closed. The whole village bought shares." | "Amara's daughter makes the bread now. Tastes the same." |
| long | Sam Oatley | Childhood friend | "Sam and I biked to the Commons and back." | "Sam moved to Kilnbury. Calls less." | "Sam came home to Longfield. We picked up where we left off." |
| bright | Kemi Bakare | Harbour pilot | "Kemi from the docks taught me to read the lights." | "Kemi's boat had a bad year. Didn't stop her laughing." | "Kemi's ashes went out on the tide, between the two lights." |
| bright | Rafi Khabbaz | Shop owner | "Rafi gave me my first Saturday job." | "Rafi's shop went online. He hated it, and it saved him." | "Rafi's shop is a café now. They kept his sign." |
| bright | Lin Pereira | Neighbour, bus driver | "Lin drove the night bus and knew everyone's name." | "Lin's rent went up again. She's thinking of moving inland." | "Lin moved to Longfield in the end. Sends postcards." |
| spark | Dev Kvarnström | Start-up founder | "Dev says his app will change everything. He needs ◕5,000." | "Dev's third company went bust. He's started a fourth." | "Dev mentors kids at the library now. Says he wishes someone had told him." |
| spark | Maya Myllymäki | Coder, old friend | "Maya stayed up all night fixing something. She loved it." | "Maya burnt out and took a year off. Came back lighter." | "Maya taught her grandkids to build robots on Hearthday." |
| spark | Jin Bager | Shop owner (they change every year) | "Jin's shop changed name for the third time." | "Jin finally found something that stuck: repairs." | "Jin's repair shop is the oldest on the street now." |
| gild | Bashir Molinari | Painter | "Bashir sold his first painting on the front for ◕40." | "Bashir's paintings hang in Kilnbury now. He still lives in the attic." | "Bashir painted the sea from the care home window every day." |
| gild | Tia Marrow | Neighbour from an old family | "Tia from the big house invited the whole street to her party." | "Tia's family sold the big house. She didn't talk about it." | "Tia and I share a bench on the front now. Hers has a plaque." |
| gild | Ewa Fournier | Care worker | "Ewa works at the care home and sings to everyone." | "Ewa's pay hasn't moved in ten years. Her smile hasn't either." | "Ewa looks after me now. She still sings." |
| hollow | Luca Molnár | Electrician, mentor | "Luca let me carry his tools. 'Watch, don't touch.'" | "Luca's knees are going. He's teaching apprentices instead." | "Luca's apprentices carried his coffin. Every one of them." |
| hollow | Nell Prys | Brass band leader | "Nell wants me in the brass band. I can't play anything." | "Nell's band played at the flood fundraiser." | "Nell's band played me a tune on my birthday. Still terrible. Still lovely." |
| hollow | Owen Piekarski | Pub landlord | "Owen's pub does a free meal on Hearthday for anyone alone." | "Owen kept the pub open through the Hollow Winter, somehow." | "Owen's pub still does the Hearthday meal. I help now." |
| salt | Ines Rugland | Fisher | "Ines took me out on the boat at dawn. I was sick. She laughed." | "Ines lost a boat to the storms. The town bought her another." | "Ines can't go out any more. She watches the boats from the wall." |
| salt | Abe Milne | Harbour master | "Abe says the sea gives and the sea takes." | "Abe's harbour closed for a month. Again." | "Abe's daughter is harbour master now." |
| salt | Rosa Brewster | Teacher | "Miss Brewster said I could do anything. I almost believed her." | "Rosa still teaches. Our kids have her now." | "Rosa's old pupils filled the church." |

## 7. World event nicknames (size S)
NICK already exists. Show it on the event card title and in the Crier, e.g. "Recession: the Hollow Winter". Use the same nickname for the whole chapter.

## 8. Days of the year (size S)
- One or two lines per act, never in the same turn as a familiar-face line.
- Calendar facts for canon: Compact Day is the first day of the year. Loaf Day is autumn harvest. Hearthday is the weekly family day.
- Lines:
  - "Compact Day. The kids put the seventh slice on the windowsill again." (has kids)
  - "Compact Day. Broke the first loaf with the neighbours, like every year."
  - "Loaf Day. The whole street brought bread to the long table at the end of the road."
  - "Loaf Day. Took a loaf to the old couple next door. They cried a bit."
  - "Hearthday dinner. Everyone talked at once. Best meal of the week."
  - "Quiet Hearthday. Just me and the radio. Maybe next week."
  - "Compact Day parade in {town}. Somebody dressed as a giant pear."

## 9. A field guide that fills itself (size M)
- A "Hearthmere guide" tab in the Album, about 30 pages.
- Each GLOSS term the player has hovered or seen glossed fills in its page: the title, a small picture (reuse icons or a map crop), the tooltip text and one extra line from below. Unfound pages show blank with "?".
- Save it in localStorage 'pie-guide' so it carries across games.

**Extra lines, for the guide only**:
- Pie Coin: "Children always ask where the missing slice went."
- Compact: "Children learn the three lines before they can read."
- Long Table: "It is 388 paces long. Nobody remembers why."
- Bakehouse Bank: "Its first oven has never gone out."
- Counting Rows: "Old hands say: stay calm, stay spread out."
- Tithe Office: "Everybody grumbles about it. Everybody uses the roads."
- Hearth Basket: "Named after the baskets villagers kept seed in."
- Walled Garden: "Named after the walled orchards where the first new trees were planted."
- Baker's Half: "Employers once added half a loaf for every loaf a worker set aside."
- Table Tithe: "A slice back to the table, they say."
- Kilnbury Plan: "Hearthians argue for ever about whether it's a loan or a tax."
- Hearth Relief: "Nobody should face winter alone. That was the idea."
- Hype coin: "First minted in Sparkwright. Not illegal, not backed, very loud."
- Ember Isles: "Postcards from the Isles never mention the weather back home."
- Longfield Ten: "Older than the Compact, some say."
- Regions: use the map labels from item 1.

## 10. Rhymes and sayings (size S)
- Kids aged 6 to 12 in the family say one of these, about once a life. Use the child's name.
- {kid} came home skipping to: "Keep the seed, feed the oven, one slice back to the table, one slice for the stranger, and the rest is yours if you're able!"
- {kid} asked why the coin has a slice missing. Nobody had a good answer.
- {kid} learnt the Compact at school and recited it at dinner, very seriously.
- {kid} put a coin in the mantelpiece jar "for a rainy day". It wasn't raining.
- {kid} asked if Grandad's name will go on the Long Table.

---

## Lore tooltip wording (GLOSS updates, lore entries only)
The prototype thread's audit owns all money and UI tooltips. These replace only the lore entries:
- The Commons: "The old common land at the heart of the island, and Commons Hall, Hearthmere's parliament, where laws and budgets are voted on. The Long Table stands outside."
- Longfield: "Farming country in the middle of the island: fields, villages, bakeries and pear orchards. Cheap, lower pay."
- Hollow Downs: "Old mining towns in the northern hills, now where builders, mechanics and electricians learn their trades. Cheap homes."
- Gildhaven: "An old, wealthy town on the sunny south coast: artists, galleries, grand houses and care homes."
- Saltmarsh: "The far north-east fishing coast: marshes, harbours and storms. The cheapest homes on the island."
- Kilnbury: "The capital, on the river Wend: offices, courts, the Bakehouse Bank, the Crier and the highest rents."
- Tablekeepers: "Volunteers who look after the Long Table outside Commons Hall and carve the names of people who gave to strangers."
- Compact: leave as it is.
- New: Compact Day ("New Year's Day in Hearthmere: the first loaf is broken"); Loaf Day ("Autumn harvest day, when neighbours share bread"); Kilnbury Crier ("Hearthmere's oldest newspaper"); Register of Births ("Kept at the Kilnbury Bakehouse since the Compact. Every Hearthian's name is written there").
- Add to REALW: 'Compact Day':'New Year', 'Loaf Day':'harvest festival', 'Commons Hall':'parliament'.
