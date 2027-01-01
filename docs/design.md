# Game design

Players are about 7. They play on a phone or tablet, often without reading much. A level takes one to three minutes.

## 1. Decisions

| Topic | Decision |
| --- | --- |
| Type of game | Three in a row, as in the well-known matching games, but nothing is refilled and nothing is luck. **Where three jump off, the floe comes up, and everybody else slides to the other side** |
| Theme and look | Penguins with hats on an ice floe, in 3D, in the soft-toy style of Pip's Pocket Forts |
| Size | 200 levels in seven places, with ten later ideas. The first 10 come first, and a child tests them while building goes on |
| When it goes wrong | Step back, without limit. The game says at once when a level can no longer be won. No lives, no clock, no stars, no limit on moves |
| Nobody passes through anybody | A demand of the owner, for the water above all. It is measured for every level (section 7) |
| Animals | Every animal moves like the real one, with a calm version |
| Reward | Something lasting only for a real achievement: a guest for Pip's colony after ten levels, and a treasure for a clever moment |
| Music | Eight tunes, approved by the owner on 2026-12-23, played by the game's own instruments |
| Languages | The 16 of the other Pip games: nl, fr, de, en, es, pt, it, pl, tr, id, ru, ar, hi, zh-Hans, ja, ko |
| Money and data | No ads, tracking, accounts or purchases. Crash reports are off until an adult turns them on |

The owner approved the game plan on 2026-12-23, with the rule of the leaning floe and all ten ideas. Details below that the plan did not spell out are ours and can still change.

## 2. The game in one picture

![Holding a penguin halfway, and the slide that follows](pictures/hold.jpg)

1. The child swipes a penguin to the spot beside it. The two change places. An empty spot is fine too.
2. That only works when it makes a row of three equal hats, across or in depth.
3. Those three dive into the sea. The side where they stood comes up.
4. Everybody else slides on the belly to the other side. Does that make a new row, then it dives too, and so on.
5. Is everybody in the sea, then the level is solved.

On the left a finger holds a penguin: rings show who would jump, and the floe already leans a little. On the right it has let go. (An early sketch: now the neighbour has already made room.)

## 3. Rules

These are exact. [`reference/rules/`](reference/rules/README.md) implements them, and `node docs/reference/rules/check.mjs` runs them.

**Swapping.** Two neighbours, beside or behind each other. Both are a penguin that can move, or one of them is an empty spot. It counts only when one of the two ends up in a row of at least three equal hats. A swap that does not count changes nothing.

**A row** is three or more equal hats next to each other, across or in depth. All rows on the floe dive at the same moment. A penguin in two rows dives once.

**Leaning. The side that weighs most goes down,** as on a seesaw. After a dive, everybody who is still on the floe counts their weight times their distance from the middle of the floe. A penguin weighs one, also frozen or with a rainbow hat, the sea elephant six, the fish basket nothing. So two columns out counts twice as much as one next to the middle, and the middle column counts nothing. The heavier side sinks and everybody slides to it, also after a jump from the middle. Both sides as heavy: the side they jumped from was the one that hung down, so it springs up and they slide the other way; after a jump from the middle, or as many from both sides, the floe stays level and nobody slides.

**At rest** a floe stays a little down on its heavier side, more when the difference is bigger (the most from six on, in penguins times columns), and level when both are equal. It floats higher the less is on it, and water runs over its low edge. So a child sees before a swap where the weight is. This is only the picture: nobody slides before a dive.

**On the water.** Who jumps pushes their side down first, and the floe answers a moment later. It comes up, swings through and dies out in about a second and a half, holds nearly its full lean while the others slide, and never leans further than full. In calm motion nothing is pushed and nothing swings; the floe goes to its rest in one smooth turn. Real ice with animals this size leans only a few degrees; the game shows up to about 13, so that a child sees it. A finger never waits for the water: what still moves then goes by in under half a second (in calm motion it is where it belongs at once).

**Sliding.** Everybody slides in that direction until the edge or somebody else stops them, those in front first. Then the rows are looked at again. This goes on until there is no row.

**Solved** when no penguin is left on the floe.

Nothing else counts: no points, no number of swaps.

### Why these rules
Measured by a program ([research/best-practices.md](research/best-practices.md) section 5):
- **Weight decides,** since 2026-12-25. Before, the side they jumped from came up, whoever stayed. Then the floe could rise on a side where nobody was left, and everybody slid there from the side where they all stood. In play that looked wrong: a child expects the heavy side of a floe to go down.
- **Distance counts too,** since the same day: a floe that goes down on the side with fewer but further out is what a real floe does. Young children judge a balance by number and hardly by distance ([research/best-practices.md](research/best-practices.md)), so the floe shows its answer before anything happens: it lies down on its heavier side, and a finger that holds shows where it would go.
- The price is less to and fro, because after one slide everybody is on one side. In the 200 levels everybody slides both ways at some point in 50 solutions; under the first rule it was 143. With both sides as heavy the jump decides, and the boards are searched for ones that do go both ways.
- Without leaning hardly any board can be solved. Leaning is the puzzle, not decoration.
- How full the floe is, is the main dial for how hard it is: with 12 penguins on 20 spots one board in five asks for thought, with 15 three in four.
- No simple trick wins everything.

## 4. Later ideas

![Ten small floes, one for each idea](pictures/ideas.jpg)

Without ideas 200 levels grow alike ([research/level-variety.md](research/level-variety.md)). So every part or two brings something, one at a time, first alone and easy. All ten were chosen by the owner on 2026-12-23 and were playable in a sketch. In the picture, above: Pip, front and back, hole, ice block, fresh snow. Below: sea elephant, frozen, rainbow hat, fish basket, two floes.

| Idea | First level | Level data | Exact rule | How it looks |
| --- | --- | --- | --- | --- |
| Pip helps | 11 | `pip` | Pip stands left or right. That side does not come up: would it, then the floe stays level. A tap makes him walk to the other side, as often as the child likes; it is not a move | Pip has his front paws on the edge from a small floe in front of the big one, haunches up, and pushes it down when it wants to come up; on the other side an empty small floe with two paw prints |
| Fresh snow | 21 | `~` | Who comes to it stays on it and does not slide any more. A penguin can still be swapped off it | A soft round heap with footprints. Looks sticky, where ice looks smooth |
| Ice block | 31 | `#` | Stops who slides against it. Nobody can stand there | A clear blue block with a smaller one on top |
| Frozen | 51 | A capital | Cannot be swapped, slides with nobody and is in no row, until somebody dives from a spot right beside it. Then it is an ordinary penguin | A penguin in a clear cube, blinking. The cube cracks and melts |
| Front and back | 61 | `four` | The floe also leans to the front and the back. The larger difference counts. As much across as in depth: the way that agrees with the jump, else across | Two dashed lines, one across |
| Sea elephant | 81 | `E` | It weighs as much as six penguins, so its side mostly goes down. It slides along, stops at a hole, cannot be swapped and does not have to go | Large, brown, lying down. Wobbles over the ice like a big caterpillar |
| Hole | 91 | `o` | Who slides over it dives in and is gone. **In these levels one penguin has no two friends:** it has to go through the hole. Nobody can be swapped into it | A dark blue hole with a rim, a few bubbles |
| Rainbow hat | 111 | `*` | Fits in every row. A row with it needs equal hats among the others | A white woollen hat with a pompon in all colours. A striped band lights up under the row it helps |
| Fish basket | 131 | `F`, `goal` | Slides along like the sea elephant but weighs nothing and cannot be swapped. When all penguins are gone, it has to be on the side of `goal`, not in the middle | A woven basket with fish. The edge where it has to go has a fish sign and small arrows, which grow and nudge outward when it ends up wrong |
| Two floes | 151 | `floes: 2` | Each leans by itself, by who is on it, after a dive from it. Penguins can be swapped across the gap, and rows may cross it. Nobody slides across | A gap of water between them |

- **With Pip and two floes,** he holds the outer side of the floe he stands at, and nothing of the other one.
- **With Pip and front and back,** he only holds left or right.
- **With Pip and the basket,** the signs at the edge say where it has to go, because Pip himself can walk away from there.
- A floe that Pip holds also lies level at rest.

Two ideas in one level at most, three only in a feast of the last parts. Every idea in a level has to count: without it the level would go another way.

The rules know all ten from the first version. The board, the sounds, the words and the help get them one package at a time ([architecture.md](architecture.md) section 3).

## 5. Playing, help and mistakes

**Fingers.**
- **Swipe:** a finger on a penguin lifts it a little, at once. As it moves the penguin sticks to it, above the others. From 0.45 of the way to the next spot the board shows what would happen: the neighbour walks under it to the free spot, who jumps gets a ring, a double ring, white in a dark one, lies where the penguin will come down, and the floe shows which way it would go. **Letting go does what is shown.** Going back to 0.3 undoes it, and nothing has happened.
- Towards a swap that makes no row it comes along less and less, as if on elastic, and the neighbour flaps because it has nowhere to go ([research/swapping.md](research/swapping.md)).
- **Tap, tap:** a tap picks a penguin, which spreads its flippers, a tap on a spot beside it swaps. A tap on another one picks that one instead. A tap beside the floe lets go.
- A tap counts for the nearest spot within reach. The child never has to aim.
- **Every touch is answered.** If something still moves, the finger or button waits: the rest of the turn goes by in under half a second, and then what was asked happens. The turns of a level that shows something new keep their own pace the first time. In calm motion nothing waits: everything is where it belongs in that same frame, and the tap counts. Where nothing else answers a touch, a ring shows under it, with a very soft tick.
- **Keys, switches and screen readers.** The keyboard walks over the floe with the arrows, Enter picks and an arrow swaps. A real, named button that nobody sees lies over every spot of the floe, and over Pip where he can walk. A press is a tap there: a penguin, then the spot beside. A button says where it is and what is there, and after a press it says who dived, how the floe lies and how many are left. A finger never meets the buttons.
- One finger plays. A palm or a second finger changes nothing, and a hand that rests on the sea does not keep the next finger from playing. When the system takes the finger away, the penguin goes back.

| Something that cannot be done | What happens |
| --- | --- |
| A swap that makes no row | It goes part of the way over the other and back. "That makes no row of three." |
| Two equal hats | The same. "Those two are the same." |
| A frozen penguin | It shivers in its cube. "Brr, frozen. Jump right beside it." |
| The sea elephant, the basket | It yawns; the fish rattle. "Much too heavy!" · "The basket only slides along." |
| An ice block, a hole | It sparkles; a bubble comes up. Words only the first time |

Never a buzzer, a cross or "wrong".

**Step back** takes back one swap with everything that followed from it, without limit, and puts Pip where he stood. **Again** puts the level back to its start, and Step back undoes that too. Leaving a level through Home keeps the position. The last level that was left half way is also kept in the save, so it is still there after the page was closed or loaded again, as an iPad does with a page in the background: the floe, Pip and Step back are as they were. Has the level been changed since, it starts fresh.

**When it can no longer be won** the game says so at once: Pip says "This won't work any more. One step back!", and Step back lights up. The child may go on trying. Boards are small, so the game always knows in time.

**Help comes in three steps,** one for each tap on the help button:
1. These penguins can jump together: they get rings.
2. This one has to move.
3. Pip does it.

Does Pip have to stand on the other side for it, then that comes first. After any move of the child the steps start over. Is it hopeless, then the help is a step back. When help comes by itself: [onboarding.md](onboarding.md) section 4.

**The help button is always at the same place,** in the bottom row, with Pip's face on it. A tap on Pip himself does the same, except in levels where he can walk: there it makes him walk.

## 6. Seven places

Pip travels from the sunny sea to the big penguin party.

| Place | `place` | Parts | Colour and light | Around the floe | Tune |
| --- | --- | --- | --- | --- | --- |
| Sunny floe | `floe` | 1-2 | Light blue, warm sunlight | Other floes drift by | `floe` |
| Snow slide | `slide` | 3-5 | White with little red flags | Penguins toboggan down a hill on a floe of its own, behind or beside the level; a flag on each back corner of the floe | `slide` |
| Ice grotto | `crystal` | 6-8 | Deep blue, crystals that give light | Drops and shining ice; rocks and crags with crystals, and crystals on the back corners of the floe | `crystal` |
| Whale bay | `bay` | 9-11 | Blue-green, morning mist | A whale comes up and blows | `bay` |
| Northern lights | `aurora` | 12-15 | Dark, with green and purple bands | Stars and a quiet sea | `aurora` |
| Snowstorm | `storm` | 16-17 | Grey-blue, with lanterns | Flakes behind and beside the floe, lanterns afloat and one beside Pip, icicles | `storm` |
| Penguin party | `party` | 18-20 | Evening red, garlands and small lamps | An emperor, Adélies, gentoos, a rockhopper and a sea elephant look on | `party` |

- Snow, mist and light never come in front of a hat. The floe itself reads equally well everywhere.
- Nothing stands in the lane of the swimmers.
- The hill, the whale and the friends are scenery: they do nothing for the puzzle, take turns, and rest in calm motion.

## 7. How the animals move

**The rule.** Every animal moves the way the real one does. Never a stiff figure that slides away. Look up how it moves, with a source, before making it, and write that in the report.

| Animal | Movement |
| --- | --- |
| Penguin on the floe | Stands and looks about, shifts from foot to foot. [Toboggans on its belly](https://www.whoi.edu/know-your-ocean/did-you-know/did-you-know-why-do-emperor-penguins-toboggan/), head first, steering with flippers and feet, and gets up again |
| Penguin in the sea | Dives in one after the other with [a trail of bubbles](https://www.nationalgeographic.com/animals/article/emperor-penguins-behavior-adaptation-diving). Flies under water with its flippers, comes up to breathe, leaps now and then |
| Sea elephant | Slides along when the floe leans. By itself it hobbles like a big caterpillar, and rests a lot |
| Whale in the bay | Comes up slowly, blows, and shows its tail when it dives |

### Nobody passes through anybody

![Eighteen penguins swim one behind the other round the empty floe and round Pip](pictures/swimming.jpg)

- **One lane.** All swimmers go round the floe and Pip in one closed lane, in the same direction. Each has a place of its own in it, and there are always at least two places more than penguins. At the party those who pass Pip swim a little round him, so that nobody comes through him while he cheers.
- **The floe comes first.** While playing the camera comes near, on a phone so that a finger has room and on a tablet so that the penguins fill the screen. On a phone the lane also keeps closer to the ice. Whoever dives off is still seen to splash, and may swim out of view further on; for the party the camera eases out to everybody.
- **Who comes in** takes a free place near to where it landed and swims to it along the lane under water, never across.
- **Who dives** lands where nobody else lands at that moment. A swimmer who is there ducks under for a moment.
- **On the ice too.** Sliders start from the front, keep a hat's distance and lie still before the next one touches them. Two that change places go over and under each other: the one that is carried goes sideways only above the hats. Who rocks for balance or slips touches nobody either.
- **It is measured, not believed.** Every figure is a string of balls. The smallest gap between two that can be seen has to stay above 0, in every level, also with other orders of swaps, a finger that does not wait, and steps back ([architecture.md](architecture.md) section 2).

In calm motion swimmers lie still in their places and move their flippers a little; a slide is short and even.

## 8. Pip and rewards

Pip guides and cheers, in a scarf. He is a playing piece only where he can hold a side. He never blames the child. His lines have at most six words where possible, and at most twelve when he explains something; a test counts this in every language that writes spaces between words. Everything he says is also shown.

He moves as a fox does ([research/fox-motion.md](research/fox-motion.md)). A paw on the floor never slides: it steps. His feelings are in his ears, tail, back and mouth, and he waves no arm beside his head.

- **Waiting** he sits and breathes, and by himself tilts his head, sniffs, shakes, washes a paw, stretches or wags.
- **Across the water** he gathers with his ears forward, leaps stretched out to his other floe and lands on his front paws.
- **Holding** he presses the ice down with both front paws.
- **Pointing** his whole body turns, nose out and one front paw up, as a dog that points, and then he looks back at the child.
- **Cheering** he pounces twice, with a play bow after each, his body turned aside and his face to the child: from the front it is all behind his head. **Waving** is a paw held out before him.
- **Sorry** he shrinks back, ears down, and rubs his nose over his wrist, then looks up at the child over that paw. **Tired** he yawns and lies down, chin on his paws and tail round to his nose.

In calm motion he goes to one pose and stays there; only his breath, his blinks and his face go on, and on his way across the water he is simply there.

- **Ordinary level.** Everybody swims and leaps, with stars from where the last ones dived; a moment later (0.95 s, or at a tap) a low card with one large Next and a small Again. The next level comes in behind a flurry of snow. No prize, no counter.
- **The colony.** When all ten levels of a part are solved, a guest comes to live on Pip's island. A tap makes it do something of its own.

| After part | Guest | After part | Guest |
| --- | --- | --- | --- |
| 1 | Gentoo penguin | 11 | Magellanic penguin |
| 2 | Rockhopper penguin | 12 | Royal penguin |
| 3 | Adélie penguin | 13 | Yellow-eyed penguin |
| 4 | King penguin | 14 | Fiordland penguin |
| 5 | Little penguin | 15 | Snares penguin |
| 6 | Macaroni penguin | 16 | Erect-crested penguin |
| 7 | Chinstrap penguin | 17 | Galápagos penguin |
| 8 | African penguin | 18 | Northern rockhopper penguin |
| 9 | Sea elephant | 19 | A huddle of chicks |
| 10 | Humboldt penguin | 20 | Emperor penguin with a chick on its feet |

Each guest differs in more than its markings: it has something to do that this species really does. A rockhopper hops from stone to stone, a gentoo brings a pebble, a little penguin comes home at dusk. **The list started from general knowledge.** The guest packages look every species up first and correct it where it is wrong: all twenty are looked up and were right ([progress/K1.md](progress/K1.md), [progress/K2.md](progress/K2.md), [progress/K3.md](progress/K3.md)). The order may change until part 1 is live with its guest.

- **Treasures.** Eight clever moments bring something for the island, the first time only, the rarest first. On the card stands what the child did.

| Treasure | For | Exactly (a thinking level has 2 or 3 dots) |
| --- | --- | --- |
| Igloo | `shortest` | A level with 3 dots in the fewest swaps there are, without help |
| Snow penguin | `own` | A thinking level solved without help, with another first dive than in Pip's plan |
| Ice slide | `chain` | Three rows or more after one swap in a thinking level, without help |
| String of lamps | `crowd` | A thinking level with 15 penguins or more, without Pip making a move |
| Sledge for two | `double` | Two rows that dive at the same moment in a thinking level, without help |
| Flag | `pip` | A thinking level in which Pip walked and held a side at least once, without help |
| Ice star | `straight` | A thinking level without a step back and without help |
| Warm lantern | `onward` | Solved after it was hopeless three times, without Pip making a move |

At most one of all these after a level. A level that was solved before never counts as the first time. **Nothing shows what is still missing:** no empty places, no outlines, no counts. Praise says what the child did, never what the child is, and never that it was nearly right.

## 9. Screens

| Screen | Contents |
| --- | --- |
| Start | As in the other Pip games: globe, speaker and gear in the top row, Pip, the name, one large yellow Play with the level on its second line, and smaller buttons for the map and the colony. Two columns on a device on its side. Pip sits on a small floe in the light of the place of the next level, with up to three guests; the button for the colony comes with the first guest or treasure. Behind him lies the coast of that place, each with a shape of its own: a shelf of ice under peaks (sunny floe), round snow hills with flags (snow slide), crystals among the peaks (ice grotto), dark rock and a glacier (whale bay), low hills under the empty sky (northern lights), crags in driving snow (snowstorm), round hills with warm lamps (party). Icebergs and small floes with a blue side lie on the water, none where a penguin swims past. In four places a few soft clouds drift very slowly. Now and then a penguin swims past behind it all, one at a time. In calm motion nobody passes and nothing drifts or bobs. In a browser tab that can show the whole screen, a button for it stands before the speaker (pips-engine `ui/base/fullscreen.js`); the settings have the same as a switch. An iPad has neither, because a drag there would leave the full screen: its settings name the home screen instead. |
| Map | One winding way through seven places and twenty parts, the first at the bottom: a walk up through the places themselves, each a picture of its sea and what floats far off, that lies as a hill before the next, over the whole width. Pip sits beside the part where the child is. Only parts that can be played have a sign, a flag on a floe, and tapping it shows their levels. A finished part flies its flag |
| Game | Top: Home and the level, and after three times stuck in one level a small "Another level". Bottom, from left to right: a small Again, Step back beside it, and the help button with Pip's face. A button that is not of use yet keeps its place. Left-handed turns this round; a phone or tablet on its side has them in a column, and Pip's words in the other column. Pip stands in front of the floe, or beside it where he can hold a side |
| Solved | Low card at the edge. For the party the camera eases out, on a phone and on a tablet, until all swimmers are in view; in calm motion it is there at once |
| End of a part | Calm. The guest climbs on to the island, Pip waves, and two buttons of the same size and colour offer "Done for now" and "On we go" (the map, after the last part that is live) |
| End of the journey | The card of the last part to be finished: the whole colony, Pip cheers, and "Done for now" beside "Map". Nothing says that there is more |
| Colony | The guests and treasures that were earned, on one island with a beach, stones and snow. Tapping one makes it do something and says what it was for |
| Settings, grown-ups corner | The same names, order and texts as in the other Pip games. The title, Back and the close button stay at the top while a page scrolls, and an arrow at the foot says that there is more |
| How it is going | The first part of the grown-ups corner, behind the sum, as pips-engine draws it (its `docs/parents.md`). Tiles: the minutes of the last seven days, the levels solved with a block for each place, the clever moments once there is one, and one question to ask the child. The details are behind a tap. No score, no time per level, nothing that compares. Four weeks of days, on this device only; starting again empties them |

**A button that has only just appeared,** on a new level or a card, waits 0.6 s before a finger counts, so that a child who taps again does not press what came in its place. A card comes by itself, so its buttons also wait until there was no tap for 0.5 s, at most 2 s: a child who keeps on tapping sees what was earned. Home and keys do not wait. A quick second tap where another button has just come is dropped on every screen.

**A tap that slides a little** on a button still counts, up to 30 px: a browser gives up near 15 px, which a child's finger often passes.

**Which level is open.** Nobody has to solve a level to go on.
- A part opens when eight of the ten levels of the part before it are solved.
- Within a part the first level comes first. After it, a level is open when at most two before it in that part are unsolved.
- Levels 1 to 4 open one at a time, so that nobody passes over the row, the leaning or the order.
- A solved level stays open.
- **Next** goes to the first open unsolved level after the highest one that was solved, else to the first open unsolved one. The card also offers another open level, small. Pip offers it too when a child has been stuck three times in one level.

A play-time limit never stops a level. A break is only a nudge.

**A phone on its side** is not played on. A picture over everything asks to hold it upright, with one line that is also read aloud where reading aloud is on. The game stands still meanwhile and goes on where it was when the phone is turned back (`src/ui/base/turn.js`). A phone is a touch screen with a short side under 600 px; a tablet and a computer keep both ways up. Where this document or architecture.md still says "a phone on its side" about a layout, that layout is now only for a low, wide window.

## 10. Look and sound

- Soft-toy look: toon light, thin teal ink line, rounded shapes, everything made by code. No downloaded models, pictures or recordings.
- **The floe stands out.** Round it the sea and the scenery step back into a thin mist of the colour of the water, paler by day and darker in the grotto, the aurora and at the party. Every figure wears a line in its own hue, on every quality, and shade keeps its own colour.
- **Extra clear,** a switch of a grown-up (settings, accessibility), off unless it is put on; on by itself where the device asks for more contrast. All of the sea steps back to its deepest colour, so that only the floes are white; the line round a figure and the cream edge get thicker; the scenery that drifts or lives beside the floes goes, and a win comes without stars. Nothing else changes.
- **Hats differ in shape, colour and lightness:** a red bobble hat with white, a yellow party hat, big light blue earmuffs, a dark green top hat, a rainbow hat. Scarves have the colour of the hat. In grey and with colour blindness they still read, also lying on the belly: from light to dark it goes party hat, earmuffs, bobble hat, top hat.
- **The hats are large** (1.35 times their first size, earmuffs less to the sides where the neighbour is), and the bobble hat, the top hat and the rainbow hat sit a little high and pushed back, so that no hat covers the eyes.
- **Friendly from above.** That is how a child sees them. The white round each eye is round and lower towards the outside: level patches looked like a frown. The eyes are large, each with a light spot. The macaroni, the king and the gentoo who look on keep their colours, with a thin ring round a large pupil.
- **Pip covers no penguin,** in no level: not where he sits, and not where he holds a floe (`tests/render/scene/pip-clear.test.js` lays both drawings on the screen).
- **Who is picked up stands in a double ring,** white in a dark one: white alone did not show on the ice.
- The middle column is a little darker: who stands there weighs on neither side. With front and back there is a middle row too, on floes that have one.
- Penguins are smaller than their spots, and the camera looks down steeply enough (about 56 degrees) that a hat never hides the penguin behind it.
- Leaning is shown by the whole floe: the heavy side goes down, the other one rises with water running off, and only then the first one slides. Afterwards it settles to where the weight is now. It tips, and they slide, slowly enough for a child to follow ([research/pace.md](research/pace.md)).
- **Two floes that both lean do it one after the other,** first the left one and a moment later the right one, so that a child sees two floes move and not one.
- **Keeping their balance.** While the ice tips, everybody on it flaps, rocks and leans into the slope, each at its own beat. Who stays only wobbles. Who slides gives in and flops onto its belly, and paddles along with snow flying up behind it.
- **Now and then one slips.** Somebody who slides to another spot loses its feet: they shoot out from under it, it comes down on its back and goes on like that, turning round and kicking, lies a moment, scrambles up and stands there with three little stars going round its head. Rarely: never on the first turn after the game is opened, never two turns in a row, at most one in a turn, and only where it touches nobody. It is funny, never sad: no sound of pain, nothing is lost, and the child did nothing wrong. It changes nothing in the rules, and a tap hurries it like any movement.
- **Every row in a chain sounds one step higher,** because the chain follows from the child's own swap. No fireworks that did not.
- Every sound tells something: a dive has a splash with the size of the group, a slide hisses, an ice block knocks, snow thuds softly, a level floe hums.
- Sound is off the first time, with one friendly invitation. Off means off, also for reading aloud. With sound off the speaker in Pip's bubble is struck through; a tap on the bubble then shows a "Sound on" button in it, and the next tap puts the sound on and reads the line. So no tap there is dead, and no sound comes unasked.
- Calm motion (the system's setting or the game's own switch) stops swaying, leaping, stars, snow and passers-by, and the card comes after 0.3 s. Floes still lean and penguins still slide, short and even, because that shows what happens. Nobody flaps for balance or slips then.

## 11. The child test

It runs beside the build, as soon as levels 1 to 10 are online. One or two children of about 7, ten minutes, on a real phone or tablet. The adult says nothing about the rules. No photos, recordings or names. The questions: [onboarding.md](onboarding.md) section 7.

Not proven until then: that a child of 7 understands why everybody slides, and finds this fun.
