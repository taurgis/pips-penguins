# Penguins: best practices for a matching puzzle, and how to keep 200 levels varied, fun and fair

Researched and measured on 2026-12-23, before anything was built. Tools: [`../reference/level-variety/tools/`](../reference/level-variety/README.md). Raw output: `ideas.txt` and `pairs.txt` in `../reference/level-variety/data/`.

**Since then.** The 200 drafts that section 9 asks for were made and compared the same day: [level-variety.md](level-variety.md). They led to one correction of the rules: with two floes Pip only holds the floe he stands at. The numbers for "Pip × two floes" in section 6 were measured before that. What the game does is in [design.md](../design.md) and [level-plan.md](../level-plan.md); where those differ from this page, they lead.

**And on 2026-12-25 the tipping rule changed: the heavier side sinks.** The rule below, "where they jump off comes up", let the floe rise on a side where nobody was left, which looked wrong in play. What was measured below still stands. Measured on the same kind of random boards (5 x 4, 12 penguins) with the new rule, in which the jump decides between two equally heavy sides: 8.6% can be solved (7.8% with the old rule) and 57% of those ask for thought (46%). Over the 200 levels, searched for this rule, the floe goes more than one way in 95 solutions (143 before). A simple count, no lever, was chosen first: most children of 4 to 6 predict rightly that the side with more weight sinks, and hardly ever what distance does ([study, 2017](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2017.00534/full)). The same day distance was added after all, so that the floe behaves as a real one does: weight times distance from the middle ([design.md](../design.md) section 3). The study still says that a child will not work it out; the floe at rest and under a holding finger has to show it. To be watched in the child test.

**How to read this.** *Source* has a link to a page that was opened; most were read as a machine summary, so details can differ slightly. *Measured* was run here. *Inferred* is our own conclusion. A "player" in a measurement is always a simulated one. No child has played this yet. Most studies are about adults; where children were studied, it says so.

**The rule of the game.** Swap two neighbours; only a swap that makes a row of three equal hats counts. Those three jump into the sea, the side of the floe where they stood comes up, and everyone left slides to the other side. That can make a new row. Nothing is refilled and nothing is random. Everyone in the sea is the goal.

## 1. In short

1. **Our own rule had a fault, and it was fixed.** In the first sketch the floe tipped to the side with the most penguins. Measured: after the first tip everyone stands on one side, so it tipped to more than one side on 0 to 1% of the solvable boards. Now the side where three jump off comes up. That gives 95 to 98%, needs no counting, and lets the player choose the side.
2. **Big matching games keep players with luck, lives and timers. We leave all of that out**, so variety must come from ideas and board shapes, not from refills.
3. **The makers of the big games agree on one thing:** a new element earns its place only if it asks for other behaviour, one at a time, first alone and easy. Something light follows something hard.
4. **The closest relatives without luck** (Tumblestone, the puzzle mode of Bejeweled 2) show what goes wrong: sets that are too long, being stuck with no way on, and sameness. Hence sets of ten, step back at any time, and skipping allowed.
5. **Ten ideas were measured, all ten change the puzzle or give rest.** A hole with one penguin too many and the rainbow hat change the thinking most; frozen penguins hardly do and serve as a breather.
6. **How full the floe is, is the main difficulty dial.** 12 penguins on 20 places: 20% of the boards need thought. 15 on 20: 75%.
7. **Easier than you think is better.** Several large experiments found that easier games are played longer. Half of all levels stay easy to the end.

## 2. What the makers of matching games say

| Topic | Source | What we do with it (*inferred*) |
| --- | --- | --- |
| New elements | King: a new blocker must earn its place by distinct behaviour, and its look must match what it does. Difficulty is a "complexity staircase", and more blockers do not make a better level ([interview](https://www.pocketgamer.biz/crafting-candy-crushs-difficulty-blockers-level-design-ai-and-the-complexity-staircase)) | Each idea is measured alone before it is drawn. Snow looks sticky, ice looks smooth |
| Selecting elements | Playrix goes from 20 to 30 ideas to 2 or 3, uses at most 3 or 4 elements in a level, keeps a table of what goes together, and introduces quickly at first, slower later ([article](https://gameworldobserver.com/2019/09/27/playrix-levels-elements-match-3)) | At most two ideas on a floe, three only in a feast. Table of pairs in section 6 |
| Fun is not difficulty | King measures them apart; harder levels should be shorter; long levels are less fun; the least fun levels are repaired regularly. One famous hard level earned most and lost most players ([article](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/)) | Peaks have at most 6 swaps. After the child test the least liked level of each set is replaced |
| Taste | Timed levels were phased out; finishing many levels does not mean wanting hard ones ([article](https://www.pocketgamer.biz/competitive-or-casual-designing-candy-crush-with-a-spectrum-of-flavours)) | No clock. The curve rises little |
| Boards | Vary the shape, take away unused places, use symmetry, keep one master sheet, play every level many times ([principles](https://www.gamigion.com/match-3-level-design-principles/)) | Shapes from section 7 |
| First levels | Very easy, one to three mechanics, no idea repeated straight away ([part 1](https://gamedeveloper.com/design/smart-casual-the-state-of-tile-puzzle-games-level-design-part-1), [part 2](https://gamedeveloper.com/design/smart-casual-the-state-of-tile-puzzle-games-level-design-part-2)) | Levels 1 to 3 cannot go wrong |
| Testing | Bots estimate difficulty, people judge the feel ([same King interview](https://www.pocketgamer.biz/crafting-candy-crushs-difficulty-blockers-level-design-ai-and-the-complexity-staircase), [testing](https://gamedeveloper.com/design/tile-games-level-design-best-practices-for-testing-like-a-pro), [player model](https://www.gwern.net/doc/reinforcement-learning/imitation-learning/2018-gudmundsson.pdf)) | Solver first, then a look at every level, then children |

**What we leave out on purpose:** refills, boosters, lives, a move limit, a clock, stars, "so close!" messages. Near misses in Candy Crush made 57 students more frustrated and gave them more urge to go on ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5445157/)). That works, and it is why we do not want it. Chains without luck are fine: here a chain is something you planned or can repeat, while in refill games it is partly a [stroke of luck](https://www.pocketgamer.biz/chain-reaction-of-luck/).

## 3. Relatives with a fixed board

| Game | What we learn |
| --- | --- |
| Tumblestone: match three without luck, over 300 puzzles, one new modifier per world of 30 | Worlds felt too long, and being stuck halfway one discourages ([Destructoid](https://www.destructoid.com/reviews/review-tumblestone/)). Easy to get stuck and forced to restart ([Goomba Stomp](https://goombastomp.com/tumblestone-review/)). Skips helped ([Nintendo Life](https://www.nintendolife.com/reviews/wiiu-eshop/tumblestone)). Gets repetitive ([Common Sense Media](https://www.commonsensemedia.org/game-reviews/tumblestone)) |
| Bejeweled 2, puzzle mode | 80 puzzles in groups of five; four of five open the next group; undo and hint exist ([Wikipedia](https://en.wikipedia.org/wiki/Bejeweled_2)) |
| Puzznic | Gravity and chains make planning hard even for solvers; levels can be generated for a wanted solution length ([paper](https://eprints.whiterose.ac.uk/id/eprint/217801/1/ICTAI2024_Puzznic.pdf)) |
| Swapperoo | Tiles that each move differently, introduced gently ([TouchArcade](https://toucharcade.com/2016/01/18/swapperoo-review/)) |
| Threes | Drag slowly and see what a move will do before you let go ([TidBITS](https://tidbits.com/2014/02/21/funbits-threes-is-good-company-for-iphone-and-ipad/)) |
| Patrick's Parabox | List every pair of mechanics, make the easiest level that shows what a pair can do, throw away most drafts ([slides](https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Traynor_Patrick_SystemCentricPuzzle.pdf)) |
| 10,000 handmade puzzles | Generate and curate, alternate hard and flowing, make most easy ([slides](https://media.gdcvault.com/gdc2025/Slides/Grant_Elyot_Designing+10%2C000+Puzzles.pdf)) |

Craft advice from others: undo without limit and never force a restart ([designer's notebook](https://gamedeveloper.com/design/the-designer-s-notebook-tuning-puzzle-games-for-non-puzzle-gamers)); say it when a level can no longer be won ([magicaltimebean](https://www.magicaltimebean.com/?p=390)); one hook per level and do not use all tricks early ([Suzy Cube](https://gamedeveloper.com/design/lessons-from-suzy-cube-level-variety)); combine techniques instead of adding blocks, leave no dead space ([Puzzledorf](https://www.gamedeveloper.com/game-platforms/reflections-on-puzzle-design-in-puzzledorf)).

## 4. What research says about fun and challenge

| Finding | What it means here |
| --- | --- |
| Easier versions of a learning game were played longer: about 63% success gave 34% more play than 29% ([study](https://www.stat.cmu.edu/~brian/463-663/project-part-one/Optimizing%20Challenge.pdf)). Moderate novelty works best, not the most ([CMU](https://hcii.cmu.edu/news/chi-preview-researchers-hcii-believe-difficulty-can-be-overrated-games)) | Half easy. One new thing per ten or twenty levels |
| With some 300,000 players, easier levels gave more days and more rounds ([Columbia](https://business.columbia.edu/research-brief/digital-future/easier-games-more-revenue)) | After a failure the way out is easy: step back, help, skip |
| Among 1,699 players curiosity predicted enjoyment best. Effects for their own sake hurt; feedback that clearly follows from your action helps ([Imperial](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d)) | The dive, the tip and the rising tones follow from the swap. No random fireworks |
| Number of positions does not predict difficulty. Moves that seem to go the wrong way do, and whether a level falls into parts. People spent about 14.5% of their time in dead positions ([study, adults](https://www.fi.muni.cz/~xpelanek/publications/stairs2010-final.pdf)) | "Do not take that row yet" is the real difficulty. A dead end is fine when it is said at once |
| Tutorials did not help in simple games you can discover by doing ([study](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)). Hints lowered performance a little; concrete ones did better ([study](https://grail.cs.washington.edu/wp-content/uploads/2015/08/orourke2014hsm.pdf)) | No tutorial. Help in three steps, starting with "look here" |
| Children under 8 mostly judge a balance by weight alone, not by distance ([study](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5390043/)) | No distance rule. The new tipping rule needs no weighing at all |
| At 6 to 7 children play as if looking about two moves ahead ([Paz 2014](https://carlosdiuk.github.io/papers/Paz2014CognSci.pdf), from our earlier research) | "sees 2" in the tables below is the yardstick for a peak |

## 5. The tipping rule (measured)

Random boards of 5 x 4 with 12 penguins and three hats.

| Rule | Tips to more than one side on the shortest way | Other |
| --- | --- | --- |
| Most penguins decide (first sketch) | 0 to 1% of solvable boards | Asks to count; hard to look ahead |
| **Where three jump off comes up (chosen here)** | **95 to 98%** | The first swap decides the side on 77 to 91% of the boards |
| No tipping at all | (none) | Only 0 to 1% of the boards can be solved, against 14% with tipping |

So tipping is what makes the puzzle work. A jump from the middle column leaves the floe level.

**Is there a trick that always works?** (`thumb.mjs`) Share of solvable boards won at the first try by always following one rule:

| Always choose | 12 of 20 | 15 of 20 | Front and back, 5 x 5 | One too many, with a hole |
| --- | --- | --- | --- | --- |
| The swap that sends most into the sea | 46% | 19% | 21% | 25% |
| The front row first | 46% | 23% | 18% | 29% |
| The swap that leaves most ways on | 78% | 43% | 43% | 53% |

No simple trick wins everything. The last one is real looking ahead, not a trick.

## 6. The ideas (measured)

12 penguins, three hats, 5 x 4, unless noted. **Thinking**: share of solvable boards on which someone who looks one move ahead wins less than half the time. **Needed**: share that cannot be solved without the idea.

| Idea | Thinking | Verdict |
| --- | --- | --- |
| Nothing added, 12 of 20 | 20% | The base |
| Nothing added, 15 of 20 | 75% | Only for peaks; 65% of positions dead on average, so choose carefully |
| **Pip helps**: the side where Pip stands stays down; Pip can walk over | 36%, full floe 89% | In, first. The only idea with a choice of its own |
| **Front and back**: four directions | 22%, 5 x 5 66%; needed on 48% and 78% | In |
| **Hole, one too many**: the odd one must slide through | 54%; needed on 68% | In. A different goal |
| **Ice block**: stops a slide | 33% | In. Also gives other shapes |
| **Fresh snow**: who stands there does not slide | 32% | In |
| **Sea elephant**: its side never comes up | 35% | In |
| **Frozen**: stuck until someone jumps next to it | 7% | In as a breather. First to drop if ten is too many |
| **Rainbow hat**: fits every row | 48% | In |
| **Fish basket**: must end on Pip's side | 32% | In. A different goal |
| **Two floes**: each tips on its own | 73% with 15 penguins, 33% with 12 | In, late |

### Pairs

`pairs.mjs`, 5 seconds a pair. Thinking in %, with 12 penguins. Pairs with few boards found (under 60) are marked *.

| | Pip | Front/back | Hole | Ice block | Snow | Elephant | Frozen | Rainbow | Basket | Two floes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Pip** | 37 | 41 | 81 | 55 | 48 | 56 | 24 | 62 | 58 | 68* |
| **Front/back** | | 23 | 44 | 27 | 29 | 43 | 8 | 49 | 30 | 35 |
| **Hole** | | | 53 | 56 | 58 | 55* | 21 | 59 | 51 | 56* |
| **Ice block** | | | | 29 | 37 | 43 | 10 | 48 | 34 | 35* |
| **Snow** | | | | | 33 | 41 | 13 | 51 | 39 | 35 |
| **Elephant** | | | | | | 42 | 14 | 58 | 47* | 25* |
| **Frozen** | | | | | | | 7 | 26 | 12 | 8* |
| **Rainbow** | | | | | | | | 46 | 52 | 52* |
| **Basket** | | | | | | | | | 36 | 56* |
| **Two floes** | | | | | | | | | | 33 |

- Pip helps with nearly everything and is the best partner for a second idea. With the hole, though, 76% of the positions are dead: only in the last sets, and only boards that pass the limit.
- Frozen plus anything stays light. Use it for rest.
- Front and back plus ice block or basket adds little; choose another partner.
- Two floes with a second idea give very few boards at random. Build those by hand or change a near miss step by step.
- Boards with ideas are rare at random (0 to 16% solvable), so a level tool has to search. The solver takes 1 to 2 ms on these boards.

**Tried and left out:** three matched penguins that turn into one (exists a lot), tapping to turn the board (exists), penguins that change hat (nearly every board clears in one swap).

## 7. Keeping 200 levels different

Without refills two boards with the same shape, size and hats look alike to a child even when the solution differs. So change what you see, not only the solution. Six dials:

1. **Shape of the floe:** square, wide, narrow, a bite out of a corner, a ring round a hole, two floes, blocks as walls.
2. **Size and fullness:** 4 x 3 to 5 x 5 (6 x 4 for two floes), 45 to 75% full.
3. **Hats:** two, three or four colours. Every hat also has its own shape.
4. **Kind of moment:** one long chain; "not that row yet"; walk Pip over; one who must go through the hole; bring the basket home; the last three far apart.
5. **Goal:** everyone in the sea; one through the hole; the basket on Pip's side.
6. **Place:** seven places with their own light, floe edge and music.

**Set of ten**

| Place in the set | Kind | Share full | One move ahead wins |
| --- | --- | --- | --- |
| 1 | The new idea alone, 2 or 3 swaps, cannot go wrong | up to 50% | 100% |
| 2, 3 | Easy, the idea used the other way round | up to 60% | 75% or more |
| 4 | One clear wrong first swap | up to 60% | 50 to 75% |
| 5 | Breather with a chain | any | 80% or more |
| 6, 7, 8 | Thinking, each another kind of moment | 55 to 70% | 35 to 65% |
| 9 | Peak, at most 6 swaps | up to 75% | 15 to 40%, two moves ahead at least 50% |
| 10 | Feast: many penguins, chains, everyone can do it | up to 75% | 60% or more |

**Order of ideas (proposal).** 1 base, 11 Pip helps, 21 fresh snow, 31 ice block, 51 frozen, 61 front and back, 81 sea elephant, 91 hole, 111 rainbow hat, 131 fish basket, 151 two floes. Sets 41, 71, 101, 121, 141, 161 and 171 to 200 mix what is known.

**Rules for makers**

1. A swap must have one visible reason to be right. No level that is only long.
2. Refuse a board with over 60% dead positions, a board with a row already made, and a level 1 to 3 of a set with a wrong first swap.
3. At most two ideas at once; three only in the feast of the last sets.
4. No two levels in a row with the same shape and number of hats. Compare the start pictures of a set side by side.
5. First a shape you recognise, then let the program search the places.
6. Every row of three must be reachable by a swipe of one place; steps are at least 38 px on the narrowest phone.
7. Record length, "sees 1", "sees 2", share dead and the kind of moment for each level, in one sheet.

## 8. Rules for the game around it

- Step back always, to the start, free. No level is ever lost.
- As soon as it cannot be won, Pip says so and Step back lights up. Penguins cannot be stranded without a word.
- Hold a penguin halfway and see who will jump and which way the floe leans. Move back and nothing happened.
- Help in three steps: which hats, which penguin, then Pip does it.
- Skipping is allowed; eight of ten open the next set (as in Bejeweled 2, four of five).
- Hats differ in shape as well as colour.
- Nobody passes through anybody, in the water above all. Every swimmer has a place of its own in one lane round the floe and Pip; there are more places than penguins. `tools/clip.mjs` plays every level and measures the smallest gap (the first sketch had a `clip.mjs` of its own; both are in the git history).
- Sound rises one step for each row in a chain, because the chain follows from your swap.

## 9. Not proven

- That children of about 7 understand the tipping. The numbers say that it matters, not that it is understood.
- Whether ten ideas are too many.
- That 200 levels made this way differ enough. Checked afterwards for drafts by a program ([level-variety.md](level-variety.md)); not yet for finished levels.
- How it feels on a real phone or tablet.
- The makers' articles are often about games that earn from being stuck. We used what they say about variety and left what serves that.
