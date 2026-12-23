# Lessons from the four earlier games

Every new Pip game took the repairs of the one before as requirements, and that worked. **The lists of [Starfish](https://github.com/taurgis/pips-starfish/blob/develop/docs/lessons.md) and [Fireflies](https://github.com/taurgis/pips-fireflies/blob/develop/docs/lessons.md) still count here.** Most of it arrives with the copied code. Do not take it out while adapting.

Below is what came to light later, some of it only on a real iPad or in Safari, and what this game asks for itself. The last column says which package of [plan.md](plan.md) has to meet it. A package reads the lines with its name before it starts, and its report says how it met them.

## Found late in an earlier game, so in from the start here

| Lesson | Packages |
| --- | --- |
| **The first level of a visit stuttered on an old iPad.** Kinds of figures that nobody had drawn yet, and the reverb that was made whole at the first tap. Draw each kind once behind the start screen, also an empty one, and make the reverb in small steps (Fireflies, `docs/progress/hitch.md`) | A0, A2, B1, D1 |
| **Safari before 26 squeezed buttons to nothing,** because a button there does not stretch what is in it. One line for all buttons, and a look in WebKit | A0, U1, H1, R1 |
| **Korean words were cut in half** where a part of the page has a rule of its own for breaking. The general rule needs `!important` | A0, TR |
| `storageWorks()` said "no" while there was a good save | A0, S1 |
| Words were cut off or broken at 320 px wide and on a phone on its side. Look at both sizes with a long language, for every card | U1, H1, R1, TR |
| Making more than the one next level ahead threw away what was needed. One level ahead, no more. Keep the scenery of places that were seen | B1, D1, V1-V3 |
| A finger that lands while a level loads or a card slides in did something nobody meant. Guard every call that a finger can cause | A0, B1, D1 |
| The hand and the rings have to come back after a tap on nothing | B1, ON |
| The last card of the journey needs its own words. "Next" led nowhere | U1, V3 |
| Without a voice on the device a switch for reading aloud may not promise one | S1, U1 |
| Tablets: buttons at the sides, and the size for tablets starts at 600 px high | U1, H1 |
| Two functions with nearly the same name, `giveExtraTime` and `moreTime`, did the same thing and grew apart. One of them | S1 |
| Playing by keyboard broke without anyone seeing. A test plays ten levels with it | B1, D1 |
| Round boxes with few triangles look like pillows on Battery saver | G1, F1, G2-G4 |
| The text "more is coming" has to go when nothing more is coming | V3, Z1 |

## Building side by side

| Lesson | Packages |
| --- | --- |
| Stubs that meet the contract let many packages work at once, when `app/` is wired from A0 on and every package looks at its part in the real game before it is done | A0, all |
| A function that nobody calls is not done. Sounds and hooks stayed without a caller until D1 | A2, B1, U1 |
| One package makes an idea completely: look, sound, words, help and its place in the level tools | I1-I5 |
| One event in the rules is one sound and one jump | C1, B1 |
| What a file needs from another package belongs in the report at once, with the name of that package | all |
| **Links to conversations slipped into commits of a public repository.** The tools propose such a line. Look at `git log -1` before you push | all |
| Browser tests grew to over ten minutes on one runner. They run on three from the start | A0, D1 |
| Tests with a time limit failed on a busy runner. They count only on a local machine | A0, all |

## Speed

| Lesson | Packages |
| --- | --- |
| On a slowed processor the longest steps were the first figure of a kind, the first step of a place, pictures of signs and shader programs: 80 to 126 ms. Split those from the start, and measure at six times slower | G1, F1, B1, K1-K3 |
| The start screen makes its figures one mesh per frame, Pip first. Heavy work for the board waits until they are all in (`onSettled`) | H1, D1 |
| The build machine has no graphics chip. It counts calls and long steps, and says nothing about frames per second | all |

## Levels

| Lesson | Packages |
| --- | --- |
| **Drafts by a program were nearly all thrown away,** in two games. Every rule was met, and they still looked like heaps. Shape and sentence first, search second | L1-L7 |
| A finder that uses the very rules of the check, and a sheet with ten levels side by side, made the difference. **Changing a near miss one step at a time and keeping what the check complains less about** found boards where chance gave one in 200 | T1 |
| A level can pass and still have something in it that does nothing. In more than half of our own drafts Pip never had to walk | T1, L1-L7 |
| Play each level in the game before handing it in. A plan can look wrong when it moves | L1-L7 |
| Compare each level with its neighbours, not only with its own rules | L1-L7 |

## What a child feels

| Lesson | Packages |
| --- | --- |
| Levels that teach open one at a time | A0 |
| Show first, then say. The picture of the slide comes before Pip's words | B1, ON |
| Help a step at a time, never the solution unasked. A tap on the help button always gives the next step | C1, ON |
| No touch is lost: a finger that lands while something moves is answered in that frame | B1, D1 |
| Rewards only for a real achievement, and never "for the first time" on a level that was solved before | C1, R1 |
| A card that covers the board asks the board for room | U1, D1 |
| What is lovely the first time stands in the way the twentieth time. A dive and a chain are over soon, and a tap ends them | SW, B1 |
| One passer-by at a time on the start screen. More was a crowd | H1 |

## Own to this game

| Lesson | Packages |
| --- | --- |
| **The owner saw swimming penguins pass through each other in the sketch and asked for that never to happen.** One lane, a place for each, and a test that measures it for every level | SW, B1, I1-I5, L1-L7, V1-V3 |
| On the ice they still touch in the sketch, by up to 0.12 while sliding. Not good enough here | SW, B1 |
| The first rule for leaning (the side with most sinks) made the floe lean to one side only. Measure a rule on thousands of boards before drawing it | C1 |
| Two penguins with the same hat are the same to the rules and not to the picture. Mixing that up makes them change places in mid-air | C1, B1 |
| Pip is a helper in some levels and a playing piece in others. The help button stays at one place, so that a tap on Pip can mean walking | U1, I1 |
| A hat hides the penguin behind it when the camera is too low | B1, F1 |
| An animal that slides like a statue was turned down in Starfish. Look up how the real one moves, write it down, then make it | F1, I4, G2-G4, K1-K3 |
| A side that Pip holds must be the side a child sees him hold. With two floes that was not so in the first sketch | C1, I5 |
| With a hole or a basket a level is lost for another reason, and needs other words | I4, I5 |

## Sound and signs

| Lesson | Packages |
| --- | --- |
| Measure loudness: music between -21 and -25 LUFS, effects against their targets | A2 |
| Every effect can be heard on a small speaker | A2 |
| Signs never cover a face, and never lie behind a hat | F1, B1 |
| Look at everything in grey: the four hats standing and lying, snow and block, frozen and free | F1, G1-G4, I1-I5 |

## Documents

- They fall behind unless the change that makes one wrong also corrects it, in the same push. In `docs/research/`, keep what was found and add what changed.
- Screenshots and measurements stay out of the repository, except the few sketches that the documents show.
- Say what was not checked. A phone-sized browser is not a phone, and a simulated child is not a child.
- What improves one Pip game may suit the others. Each report has a line about it.
