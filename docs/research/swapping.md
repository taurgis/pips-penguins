# A penguin under a finger

Looked up on 2026-12-23, when the owner asked for a clearer and nicer swap that already answers while the finger swipes. Touch in general, with sources: `docs/research/touch.md`, `touch-gesture-audit.md` and `interaction-graphics.md` in Pip's Pocket Forts.

## What was wrong
Seen in our own game, picture by picture:
- Nothing moved until the finger had gone 14 px. Then the penguin went **up** while the finger went sideways: with the finger at a third of the way it was at about a tenth.
- The neighbour hung half way under it, so nobody could see what the board would look like.
- It showed what would happen from a third of the way, but did it from half. In between it showed something that did not happen.
- From one neighbour to another it jumped. After letting go the rest took less than 0.2 s.
- A swap that makes no row felt just like one that does, until it was refused. A sea elephant could be lifted.

## What was found
| Finding | Source |
| --- | --- |
| What is dragged stays attached to the finger, from where it was taken hold of | [Apple, Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/?time=587) |
| Where there is nothing to go to, it goes along less and less: a soft edge, not a wall | The same talk |
| A movement hints at what comes of it, and can be turned round at every moment | The same talk |
| In a drag, people can notice a few thousandths of a second of delay; with a tap they did not notice 60 | Studies quoted in [a paper of 2014 on latency](https://sites.ualberta.ca/~wfb/publications/C-2014-GI-Latency.pdf); read in a summary |
| Children under 9 can swipe, tap and drag on glass, but not precisely, and a near miss frustrates them. Offer more than one way | [Nielsen Norman Group](https://www.nngroup.com/articles/children-ux-physical-development/) |
| Of 28 children of 8 and 9, 12.6% of drags with a finger missed, 20.6% to small targets and about 8% to large ones | [FittsFarm, 2019](https://www.yorku.ca/mack/interact2019.html) |
| What hangs loose comes along later and swings on for a moment | [Follow through](https://en.wikipedia.org/wiki/Follow_through_and_overlapping_action) |
| Players of a small swapping game complained when pieces appeared in each other's place without moving there | [Triple Slime, devlog](https://michaelsk.itch.io/triple-slime/devlog/251527/devlog-player-movement) |

No study was found of how the well-known matching games answer a finger, nor of children of 7 and swapping. What follows from the above for this game is our own choice.

## What the game does with it
1. **A finger that comes down is answered at once:** the penguin comes up a little, flippers out.
2. **It sticks to the finger.** It first goes up above the hats (about 0.15 s), because nobody may pass through anybody, and is from then on exactly where the finger is. It hangs from it: the feet swing behind.
3. **One moment for everything.** From 0.45 of the way the neighbour walks under it to the free spot, the rings and the leaning floe come, and letting go does it. It stops at 0.3, so a finger that shakes or rolls as it comes off changes nothing. What you see is what you get.
4. **At the new spot it hangs low,** right under the finger. So nobody behind it is hidden, and the board is what it will be.
5. **A white ring** lies where it will come down.
6. **What cannot be done pulls back** like elastic, at most 0.43 of the way, and the neighbour flaps because it has nowhere to go. The words come only after letting go, as before. What cannot be lifted (frozen, sea elephant, basket) only shivers. Towards the front it comes along least, because Pip's ears are there.
7. **It comes down** with a small puff of snow. From two taps the whole swap takes 0.9 s (it was 0.36), so that a child can follow who goes where. The row is there to see for 0.1 s before it dives.
8. **A picture earlier:** the first movement in a frame is told at once instead of in the next one.

In calm motion it is the same without the swing, the flapping and the snow.

## Not chosen
- **Swapping as soon as the finger is far enough, without letting go.** Then a child cannot look first, and that is what level 6 teaches.
- **Carrying a penguin across the whole floe, everybody making room.** That is another game: a swap here is one step.
- **The two pass side by side.** There is no room: two neighbours have 0.08 between them.
