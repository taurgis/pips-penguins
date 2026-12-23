# The tunes

Eight themes for the music engine that the Pip games share (`src/audio/music/`). **The owner has listened to all eight and approved them on 2026-12-23. Change no note without a reason.** `tunes.js` and `themes.js` take the place of those files in the engine; the engine itself stays as it is. `tests/` goes to `tests/audio/`; correct the import paths. `themeForScene` here is a stand-in: write a real one.

**Built in (package A2).** The files the game plays are `src/audio/music/tunes.js` and `themes.js`: the same notes and bands, with a real `themeForScene`. The engine there is that of Pip's Starfish, which only plays written tunes, so `tests/audio/` holds Starfish' tests with these theme names instead of the ones here.

**Origin.** The tunes come from tracks generated with Google Flow Music (AI). They were arranged for this game with software and by AI. We claim no rights in the tunes themselves. The game plays them with its own code; there are no recordings. The README and `THIRD_PARTY_NOTICES.txt` must keep saying this.

| Theme | Where | Mood | Beats a minute | Key |
| --- | --- | --- | --- | --- |
| `menu` | Start screen, map, colony | Cosy, curious | 90 | C |
| `floe` | Sunny floe | Playful, waddling | 100 | C |
| `slide` | Snow slide | Cheerful, sliding down | 104 | C |
| `crystal` | Ice grotto | Wonder, on tiptoe | 90 | E |
| `bay` | Whale bay | Rocking, in 3/4 | 80 | F |
| `aurora` | Northern lights | Calm, bedtime | 76 | B flat |
| `storm` | Snowstorm | A brave march | 100 | D |
| `party` | Penguin party | Festive, the busiest | 102 | B flat |

Measured on the mix of Wind-Ups: loudness -20.9 to -23.0 LUFS (`bay` is 0.1 above the target of -21 to -25), notes 4.0 to 5.7 MB a theme (limit 6), no hole in the sound longer than 0.05 s. The song, music and instrument tests were green.

Traps when a note has to change:
- Keep tune notes on even steps before a quiet stretch. An odd step after a long note gave waits of up to 0.76 s.
- In the last bar of a phrase no note may last longer than 10 steps if another follows. The bells hold a note 8 steps at most.
- `bay` has the fewest different phrases, exactly as many as the test asks. Changing its chords can break that.
- `storm` is the heaviest theme. Another instrument in it may break the 6 MB test.

Not checked: Safari, a real phone or tablet, and the tunes together with effects. Effects take their pitch from `harmonyTonic(theme)`.
