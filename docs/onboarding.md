# The first levels: rows, leaning and order

Written on 2026-12-23. The rules: [design.md](design.md) section 3. The levels as data, with their plans: [`reference/rules/levels.mjs`](reference/rules/levels.mjs).

This document leads for levels 1 to 10, Pip's lines and when help comes. It takes over what worked on paper in Pip's Fireflies and Pip's Starfish ([the research](https://github.com/taurgis/pips-fireflies/blob/develop/docs/research/onboarding.md)). The owner approved these ten levels with the game plan. **No child has played them yet.**

## 1. What a child should know afterwards

> Three equal hats jump. The heavy side sinks, and everybody slides to it. Sometimes it is clever to let a row wait.

1. **One new thing per level.** Level 1 asks for one swipe and nothing else.
2. **Show the gesture, not the solution.** A hand shows the first swipe once. After that only the child swipes.
3. **The floe explains itself.** It lies a little down where it is heavy, and every dive answers with the side that sinks. Pip only gives it a name, afterwards.
4. **Picture first, words second.** With the sound off and nothing read, it still has to work.
5. **Being stuck is never the child's fault, and never lasts.** The game sees it first, says it kindly and offers the way out.
6. **Help fades and comes back,** counted per idea and not per level.

## 2. Level by level

A button appears when it is first of use. A child that comes back to a solved level sees all of them.

| | The child does | It learns | Swaps | Wins without a step back | Buttons besides Home |
| --- | --- | --- | --- | --- | --- |
| 1 | Swipes one penguin, shown by a hand. Three jump | Swipe. Three equal hats jump | 1 | 100% | none |
| 2 | One swap: three jump, the floe leans, and by themselves three more jump | The others slide, and can make a row | 1 | 100% | none |
| 3 | Sends everybody to the heavy side, more each time | **The heavy side sinks** | 3 | 100% | Step back |
| 4 | Chooses who goes first. One of the two is wrong. **Here it can get stuck for the first time** | The order counts | 3 | 50% | and Help |
| 5 | Rest: one jump becomes a chain of three | A chain | 2 | 100% | and Again |
| 6 | Chooses between six swaps | Holding a penguin over the next spot shows what will happen | 3 | 60% | all |
| 7 | Jumps from the middle, and the heavy side still sinks | **The weight decides** | 3 | 33% | all |
| 8 | Rest: one jump after which it goes on by itself | Nothing new | 2 | 100% | all |
| 9 | The hardest of the ten | A row may wait | 5 | 25% | all |
| 10 | A feast: 18 penguins, four hats | Nothing new | 3 | 100% | all |

"Wins without a step back" is a simulated player who looks one move ahead. It says which level is harder than another, not what a child does.

Levels 1 to 4 open one at a time. **Level 3 shows whether the leaning landed,** level 9 whether waiting did.

**Holding is never explained in words before level 6.** It happens by itself from level 1 on, because every swipe passes through it.

### What Pip says

Dutch leads. At most six words where possible, twelve when he explains. Every line is a message key.

| | At the start | When solved |
| --- | --- | --- |
| 1 | Veeg de pinguïn naar beneden! · *Swipe the penguin down!* | Drie dezelfde mutsen, en plons! · *Three of the same hats, and splash!* |
| 2 | Kijk wat de schots doet. · *Watch what the ice does.* | De rest glijdt vanzelf weg! · *The others slide away!* |
| 3 | De zwaarste kant zakt. · *The heavy side goes down.* | Allemaal naar de zware kant! · *All to the heavy side!* |
| 4 | Wie laat je eerst springen? · *Who do you let jump first?* | De volgorde telt. Goed gezien! · *The order counts. Well spotted!* |
| 5 | Eén sprong kan een feestje worden. · *One jump can start a party.* | Drie rijtjes in één keer! · *Three rows in one go!* |
| 6 | Houd je vinger even stil. Wat gebeurt er? · *Hold your finger still. What happens?* | Eerst kijken, dan loslaten. Slim! · *Look first, then let go. Clever!* |
| 7 | Uit het midden? Het gewicht beslist. · *From the middle? Weight decides.* | Goed gewogen! · *Well weighed!* |
| 8 | Zoek de sprong die vanzelf doorgaat. · *Find the jump that keeps going.* | Dat ging vanzelf! · *It went all by itself!* |
| 9 | Een lastige! Terug mag altijd. · *A tricky one! You can always go back.* | Wauw, dat was goed bedacht! · *Wow, that was well planned!* |
| 10 | Iedereen is er. Zwemfeest! · *Everybody is here. Swimming party!* | Allemaal in het water! · *Everyone is in the water!* |

While playing, and only while the idea is fresh (section 4):

| Moment | Pip says |
| --- | --- |
| Somebody slides | Daar is het zwaarst. Glijden maar! · *That side is heavier. Off they slide!* |
| It stays level: both sides as heavy | Even zwaar. Niemand glijdt. · *Both the same. Nobody slides.* |
| Two rows or more after one swap | Twee rijtjes in één keer! · *Two rows in one go!* (three, four: the same; five or more: Heel veel rijtjes in één keer! · *So many rows in one go!*) |
| A swap that makes no row | Zo staan er geen drie naast elkaar. · *That makes no row of three.* |
| Two equal hats | Die twee zijn hetzelfde. · *Those two are the same.* |
| It cannot be won any more, always | Zo lukt het niet meer. Eén stap terug! · *This won't work any more. One step back!* |

One remark for a swap, the first that fits and is fresh: the rows (`party`), the floe that stayed level (`middle`), the slide (`tip`). Making no row and two equal hats are explained while `row` is fresh.

| With a step of help | Pip says |
| --- | --- |
| Step 1 · 2 · 3 | Deze kunnen samen springen. · Deze pinguïn moet verhuizen. · Kijk, zo doe ik het. |
| Pip has to walk first | Ik moet naar de overkant. · Ik loop even naar de overkant. |

## 3. Getting stuck

In levels 1 to 3 it is impossible. In level 4 two of the seven positions are dead, in level 9 more than half. That is on purpose: one or two steps back mend it.

1. The game knows it as soon as the swap is made, and waits for the picture to end before it says so.
2. The penguins that are left look up at Pip. Pip shakes his head kindly and says the line.
3. Step back lights up and pulses. Nothing else is blocked: a child that wants to try may.
4. Did the child make more than one dead swap, then the button keeps pulsing until it can be won again.

The first time ever, the hand points at Step back. A step back is never counted, named or shown. **Pip never says that it was nearly right.** After being stuck three times in one level, he also offers another level.

## 4. The coach: when help comes

The save keeps a number from 0 to 9 for each idea: how often it went well without help. **Below 2 the idea is fresh, from 2 on it is known.** Ideas of part 1: `row`, `tip` (the floe leans), `order`, `middle`, `party`. A level counts for the idea of its own lesson only. So `row`, `middle` and `party`, with one level each, stay fresh through part 1: what Pip says about them goes on.

| Event | What happens |
| --- | --- |
| Solved without help, and hopeless at most once | The number goes up by 1 |
| Three swaps in a row that make no row, while `row` is fresh | Step 1 of help by itself, once |
| The same position for the third time | The child wanders. Step 1 of help by itself, once. The number goes down by 1, once per level |
| Still wandering | Step 2 by itself |
| After that | The help button pulses. Step 3 comes **only when the child taps it** |
| Nobody touches the screen | A fresh idea: step 1 after 8 seconds, step 2 after 16 more. A known idea: only step 1, after 30. Before the first swipe of level 1 the hand comes at once, elsewhere only Pip's line again. A swap that makes no row is a swipe too: after it, help comes as above |
| A tap on the help button | The next step, always |

Any step of help counts as help, also one that came by itself. An open menu, a finger on the glass, something that still moves and everybody swimming are not silence. On a level that is won by the swap, Pip skips the remark about it.

**Pip walking to and fro** is not a mistake. Five walks without a swap, twice in one level, count as wandering.

## 5. Later ideas, taught the same way

First level of a part, up to half full, that idea alone, no other new thing, **no wrong first swap**. The first or second swap shows the idea by itself, and nothing can go badly wrong. The help for that idea starts at 0.

| Idea | What the first level shows | Pip says at the start | When solved |
| --- | --- | --- | --- |
| Pip helps | A dive from his side: he pushes and it stays level. Then a dive from the other side | Ik houd deze kant beneden! · *I'll hold this side down!* | Samen gaat het beter! · *Better together!* |
| | When he has to walk, or after 8 seconds without a swap, then with a hand on him: Tik op mij, dan loop ik. · *Tap me and I'll walk.* | | |
| | After a swap that he held: Zie je? Ik houd hem tegen! · *See? I'm holding it down!* | | |
| Fresh snow | Somebody slides on to it and stays there, while the others go on | Verse sneeuw! Daar blijf je staan. · *Fresh snow! That's where you stop.* | Lekker zacht, die sneeuw. · *Nice and soft, that snow.* |
| | After a move that ends on snow: Die blijft in de sneeuw. · *That one stays in the snow.* | | |
| Ice block | Somebody slides against it, and a row forms beside it | Dat blok houdt je tegen. · *That block stops you.* | Bonk! Goed gebruikt. · *Bonk! Well used.* |
| | After a slide up against it: Bonk! Tegen het ijsblok. · *Bonk! Into the ice block.* | | |
| | A tap on it, the first time in a level: Dat ijsblok blijft staan. · *That ice block stays put.* | | |
| Frozen | The first dive is right beside the cube: it melts | Spring vlak naast het ijs! · *Jump right beside the ice!* | Hè hè, lekker warm! · *Ah, nice and warm!* |
| Front and back | The first dive is from the back row: everybody slides to the front | Nu kan het vier kanten op. · *Now it tips four ways.* | Naar voren en terug! · *To the front and back!* |
| Sea elephant | A dive on the other side: fewer penguins stay by the elephant, and its side still goes down | Die is veel te zwaar! · *That one is far too heavy!* | Hij heeft niets gemerkt. · *It didn't notice a thing.* |
| | After a swap in which only its weight took that side down: Zie je? Hij is het zwaarst. · *See? It is the heaviest.* A tap that cannot move it: Veel te zwaar! · *Much too heavy!* | | |
| Hole | The one without friends slides through it | Eén past nergens bij. Door het gat! · *One has no match. Through the hole!* | Plons, die is er ook! · *Splash, that one made it too!* |
| | After somebody plunged: Plons, door het gat! · *Splash, through the hole!* A tap on the hole, the first time in a level: Daar kun je niet staan. · *Nobody can stand there.* | | |
| Rainbow hat | It helps out a pair at the first swap | Die muts past bij iedereen. · *That hat goes with everyone.* | Bij hen paste hij het best! · *That's where it fitted best!* |
| Fish basket | It slides along with the first dive, and back with the second | Schuif mijn vis naar de pijltjes. · *Slide my fish to the arrows.* | Mmm, vis! Dankjewel. · *Mmm, fish! Thank you.* |
| Two floes | A dive from the left one: the right one does nothing | Elke schots kantelt voor zich. · *Each one tips by itself.* | Allebei leeg! · *Both of them empty!* |

**Stuck in another way.** With the hole or the basket a level can be lost while rows are still left. Then the usual line does not explain it: "Er blijft er één over. Eén stap terug!" · *One will be left behind. One step back!* and "De mand komt verkeerd uit. Eén stap terug!" · *The basket ends up on the wrong side. One step back!* The hole or the arrows glow while Pip says it.

The Dutch lines are proposals. Whoever builds an idea may improve them, within the limits of section 6.

## 6. Tests that belong to it

| | Test |
| --- | --- |
| Levels 1 and 2 | The first swap that is possible wins |
| Level 3 | Every slide goes to the side where more stand. No position is dead |
| Level 4 | It can become hopeless, and one step back can always win |
| Level 7 | After a jump from the middle the heavy side still goes down, and every first swap that wins takes its jumpers from the middle |
| All ten | The whole check of [level-plan.md](level-plan.md) section 4, with the exceptions for part 1 |
| The coach | Every row of the table in section 4 |
| Words | At most six, or twelve where Pip explains, in nl and en. No line holds "fout", "wrong", "bijna" or "almost" |

## 7. What to ask in the child test

One adult, one child of about 7, no explanation beforehand. **Say nothing during the levels.** Watching counts for more than asking.

| Watch | It landed | It did not |
| --- | --- | --- |
| Level 3 | Says or points which side goes down, before it lets go | Is surprised by every slide |
| Level 4, stuck | Taps Step back and goes on | Stops, or asks whether it did something wrong |
| Level 6 | Holds a penguin over the next spot, and sometimes puts it back | Swipes whatever is possible |
| Level 9 | Chooses another first swap after a step back | Makes the same swap again |
| All of them | Starts the next one by itself | Wants to stop, or looks for something else |

| Ask afterwards | A good answer holds |
| --- | --- |
| Waarom glijden ze die kant op? · *Why do they slide that way?* | Anything about where it is heavy, where most of them stand or who stands far out, or a hand that shows the leaning |
| Wat kun je doen als het niet meer lukt? · *What can you do when it won't work any more?* | Going back |
| Leg het spel eens uit aan Pip. · *Explain the game to Pip.* | Three equal hats, and the ice that tips |
| Wat was stom of moeilijk? · *What was silly or hard?* | Anything |

**What to do with it**
- It does not see why they slide: the floe leans further as soon as a penguin is touched, and the first twenty levels become smaller.
- It is upset at being stuck in level 4: put a level that cannot go wrong in its place, and let the first dead end come in 6.
- It takes every row at once and never waits: more levels like 4, before 9 asks it.
- Levels 3 and 4 feel the same (our numbers say they are the most alike): replace 4.
- It wants to watch the swimmers: good. The card waits for a tap anyway.
