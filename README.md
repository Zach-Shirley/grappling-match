# Grappling Match

A 3D jiu-jitsu contest in the browser, about balance, grips and timing. No dice, no move menu to memorise.

**Play: https://zach-shirley.github.io/grappling-match/** (keyboard on a desktop is best; touch works)

![A match](docs/match.webp)

All rights reserved; source is public to read.

It is a game, not training advice.

## The idea

Both people push and pull one shared point: where the weight of the person on top is sitting. Every attack is strong only when that point, the grips and the energy suit it. Lean back to open the guard and you invite the hip bump sweep. Put a hand on the mat to stop the sweep and you offer the kimura. Drive forward instead and your neck is there for the guillotine.

- Four positions: closed guard, half guard, side control and mount.
- Sixteen attacks: sweeps, passes, escapes and submissions, with follow-ups when the first one is stopped.
- Seven short lessons that assume no jiu-jitsu, a five-belt ladder, single matches against four styles, and two players on one keyboard.
- Points as in competition: sweep 2, guard pass 3, mount 4, each held for three seconds. A tap ends it.

![Moves in motion](docs/moves.webp)

Left to right in each row: bridge and roll, half guard sweep, turning over from side control, stepping over to mount.

## How the bodies work

There are no recorded animations. Each fighter is a set of joints held at fixed distances, with thickness round every bone. A position says where the joints would like to be. Sixty times a second the solver pulls them there while keeping both bodies apart, off the mat, inside their joint limits and holding what they hold. Moves are paths between positions, and how far along the path you are is the state of the contest itself, so you see a sweep being won or lost.

## How the opponents work

An opponent gets what it could feel or see: the balance point, the grips, a hand on the mat, the direction you are pushing, and an attack once it has begun. All of it arrives late and a little blurred. It is never told what you pressed, and never sees your energy as a number. Belts differ in reaction time, planning, how often they answer correctly, and how well they link attacks.

## Measured

Simulated matches between bots, 100 per pair:

| Pair | Higher belt wins | Ends in a tap |
|---|---|---|
| Blue v white | 76% | 86% |
| Purple v blue | 80% | 93% |
| Brown v purple | 76% | 88% |
| Black v brown | 66% | 78% |

Scripted stand-ins for players, 50 matches each, share won. These are simple programs that press buttons late, not people:

| | White | Blue | Purple | Brown | Black |
|---|---|---|---|---|---|
| Button masher | 8% | 0% | 0% | 0% | 0% |
| Newcomer | 30% | 16% | 8% | 2% | 6% |
| Casual | 66% | 52% | 52% | 28% | 26% |
| Good | 90% | 82% | 76% | 38% | 40% |
| Expert | 100% | 90% | 84% | 64% | 40% |

No attack makes up more than about an eighth of all attacks, and each works between about a fifth and a half of the time it is tried. Someone attacks every 7 to 10 seconds. Bodies overlap by more than 3 cm in about 1% of frames, mostly for a moment in a scramble.

## Not right yet

- No takedowns, back control, knee on belly or leg locks. Matches start in closed guard.
- Hands close on a wrist as a shape; there are no separate fingers.
- The first opponent may still be hard for a complete beginner: the newcomer script beats it only 30% of the time. Do the lessons first.
- Tested in Chrome on Windows only. Phone sizes were checked in an emulator, not on a phone.

## Sources

Names, counters and scoring were checked against these. Where they were thin or disagreed, the game makes a choice, and it may be wrong.

- [IBJJF rule book](https://www.scribd.com/document/590153453/EN-IBJJF-RulesBook-MAR2022) and [Gymdesk on scoring](https://gymdesk.com/blog/jiu-jitsu-point-system)
- [Grapplearts](https://www.grapplearts.com/hip-bump-sweep-from-closed-guard), [Evolve MMA](https://evolve-mma.com/blog/how-to-use-the-hip-bump-sweep-in-bjj/) and [BJJ Fanatics on Lachlan Giles](https://bjjfanatics.com/blogs/news/fine-tune-your-fundamentals-with-the-incomparable-lachlan-giles) on the hip bump, kimura and guillotine
- [Digitsu](https://digitsu.com/t/americana-lock) and [Evolve MMA](https://evolve-mma.com/blog/bjj-101-the-americana/) on the americana

## Run it

```
npm install
npm run dev
npm test
```

Other checks: `node tools/ladder.ts`, `node tools/people.ts`, `node tools/contact.ts`, and with the dev server running, `node tools/flow.ts`.

Third-party notices are in [public/notices.txt](public/notices.txt).
