# The first sketch

Parts of a playable sketch: the board and its movement (`game.js`), penguins, sea elephant, basket and ice (`models.js`), the floe, the sea and the lane of the swimmers (`scenes.js`), and the measurement that nobody passes through anybody (`clip.mjs`). It is here for the **look, the feel and the numbers**: shapes, colours, how a floe leans, how a penguin slides, dives and swims. Pictures: [`hold.jpg`](../../pictures/hold.jpg), [`ideas.jpg`](../../pictures/ideas.jpg), [`swimming.jpg`](../../pictures/swimming.jpg).

It is not something to merge and it does not run from this folder. Texts are Dutch and in the code, lines are very long, every penguin is a mesh of its own, and Pip is another version of the figure.

**What to keep, in numbers**

| | |
| --- | --- |
| The floe | Columns 1 apart, rows 1.2. It leans 0.17 radians to the side, 0.13 to the front or back; while a finger holds, 0.42 of that |
| A swap | 0.32 s. The one that was picked is lifted 1.25 over the other, or 0.28 to an empty spot |
| A dive | 0.62 s and a little longer from further away, 0.18 s after the one before, on the side that comes up |
| A slide | 0.45 s and 0.09 for each spot of the longest way, faster towards the end. On the belly, head first, 0.24 higher than standing |
| Swimming | One lane round the floe and Pip, a place every 1.55 or more, 0.7 along it a second |
| Coming down | Free landing points only: nobody else within 0.9 of it within 0.6 s. A swimmer who is there ducks under |

**What `clip.mjs` measured,** on all twenty playable levels, following the shortest way. Every penguin is a string of balls; the number is the smallest gap between two of them in world units.

| | Smallest gap |
| --- | --- |
| Swimmer and swimmer | 0.11 |
| Swimmer and the ice | 0.13 |
| Swimmer and Pip's floe | 0.10 |
| **On the ice, while sliding** | **-0.12**, hats and bellies touch |
| Two that are swapped | -0.10 |

So the water is clean and the ice is not yet. It did not try other orders, a finger that does not wait, or a step back. Package SW does.
