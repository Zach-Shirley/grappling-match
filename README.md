# Grappling Match

A 3D jiu-jitsu contest in the browser, about balance, grips and timing. No dice, no move menu to memorise.

**Play: https://zach-shirley.github.io/grappling-match/** (keyboard on a desktop is best; touch works)

![A match](docs/match.webp)

All rights reserved; source is public to read.

It is a game, not training advice.

## The idea

Both people push and pull one shared point: where the weight of the person on top is sitting. Every attack is strong only when that point, the grips and the energy suit it. Lean back to open the guard and you invite the hip bump sweep. Put a hand on the mat to stop the sweep and you offer the kimura. Drive forward instead and your neck is there for the guillotine.

- Matches start on the feet. Then closed guard, half guard, side control, mount and back control.
- Twenty-six attacks: takedowns, a guard pull, sweeps, passes, escapes and submissions, with follow-ups when the first one is stopped. Sprawl on the double leg and a leg is left behind for the single. Fight the choking hand and your arm is there for the armbar.
- Ten short lessons that assume no jiu-jitsu, a five-belt ladder, single matches against four styles, and two players on one keyboard.
- Points as in the IBJJF rule book: takedown or sweep 2, guard pass 3, mount or back control 4, each held for three seconds. A tap ends it.

![Moves in motion](docs/moves.webp)

Rows: on the feet, back control, a double leg, a single leg.

## How the bodies work

There are no recorded animations. Each fighter is a set of joints held at fixed distances, with thickness round every bone. A position says where the joints would like to be. Sixty times a second the solver pulls them there while keeping both bodies apart, off the mat, inside their joint limits and holding what they hold. Moves are paths between positions, and how far along the path you are is the state of the contest itself, so you see a sweep being won or lost.

## How the opponents work

An opponent gets what it could feel or see: the balance point, the grips, a hand on the mat, the direction you are pushing, and an attack once it has begun. All of it arrives late and a little blurred. It is never told what you pressed, and never sees your energy as a number. Belts differ in reaction time, planning, how often they answer correctly, and how well they link attacks.

## Measured

Simulated matches between bots, 100 per pair:

| Pair | Higher belt wins | Ends in a tap |
|---|---|---|
| Blue v white | 93% | 97% |
| Purple v blue | 80% | 75% |
| Brown v purple | 70% | 79% |
| Black v brown | 66% | 76% |

Scripted stand-ins for players, 50 matches each, share won. These are simple programs that press buttons late, not people:

| | White | Blue | Purple | Brown | Black |
|---|---|---|---|---|---|
| Button masher | 6% | 0% | 0% | 0% | 0% |
| Newcomer | 70% | 44% | 42% | 30% | 22% |
| Casual | 86% | 66% | 52% | 48% | 38% |
| Good | 96% | 86% | 68% | 56% | 50% |
| Expert | 100% | 88% | 74% | 70% | 52% |

No attack makes up more than about a tenth of all attacks. Most work between a fifth and two thirds of the time they are tried; pulling guard nearly always works, as it gives up the top. Someone attacks about every 7 seconds. Bodies overlap by more than 3 cm in under 2% of frames, mostly for a moment in a scramble.

## Not right yet

- No throws, standing back up from the guard, turtle, knee on belly, north-south or leg locks.
- Hands close on a wrist as a shape; there are no separate fingers.
- Tested in Chrome on Windows only. Phone sizes were checked in an emulator, not on a phone.

## Scoring, checked against the rule book

Read in the [IBJJF Rules Book, version 6.1, June 2024](https://ibjjf.com/books-videos), the edition in force in December 2026. Changes are announced for [January 2027](https://ibjjf.com/rule-changes-2027).

- **Rolling out from under mount or side control scores nothing.** Article 4.6 defines a sweep as starting with the opponent in your guard or half guard, and no other article gives points for reversing from mount, side control or the back. The book does not say this in a sentence of its own; it follows from the definition.
- Takedown 2 (4.1), guard pass 3 (4.2), mount 4 (4.4), back control 4 with both heels inside the thighs and feet not crossed (4.5), sweep 2 (4.6). Each held for three seconds (3.1), and they add up in sequence (3.4).
- Pulling guard scores nothing by itself.
- A takedown that is swept at once is an advantage (4.1.8).
- Stalling is called after 20 seconds (7.3.1), then: a mark, an advantage to the opponent, two points, disqualification (7.2.1). Nobody is called for it in mount or back control, or while held under side control, mount or back control (6.2.1).

Left out: the takedown awarded for holding the trousers when someone pulls guard (4.1.12), penalties other than stalling, and a referee's decision on a level match, which is a draw here.

## Other sources

Names and counters were checked against search summaries of these, not full readings.

- [Grapplearts](https://www.grapplearts.com/hip-bump-sweep-from-closed-guard), [Evolve MMA](https://evolve-mma.com/blog/how-to-use-the-hip-bump-sweep-in-bjj/) and [BJJ Fanatics on Lachlan Giles](https://bjjfanatics.com/blogs/news/fine-tune-your-fundamentals-with-the-incomparable-lachlan-giles) on the hip bump, kimura and guillotine
- [Digitsu](https://digitsu.com/t/americana-lock) and [Evolve MMA](https://evolve-mma.com/blog/bjj-101-the-americana/) on the americana
- [BJJ Atlas](https://bjj-atlas.pages.dev/standing/single-leg) on going from a sprawled double leg to the single, [Digitsu](https://digitsu.com/t/single-leg-entry) on keeping the head inside
- [Digitsu](https://digitsu.com/t/seatbelt-control) on the seatbelt grip and head on the choking side; [Grapplearts](https://www.grapplearts.com/the-three-most-important-back-mount-escapes) and [BJJ Fanatics](https://bjjfanatics.com/blogs/news/stuck-in-a-bad-spot-lachlan-giles-has-your-back) on back escapes

Open questions: which hand pins the wrist in the americana, which way to escape the back (sources differ in wording; the game slides out on the underhook side, away from the choking arm), whether fighting the choke really opens the armbar this readily, and "Quick pass", which is a made-up name.

## Run it

```
npm install
npm run dev
npm test
```

Other checks: `node tools/ladder.ts`, `node tools/people.ts`, `node tools/contact.ts`, and with the dev server running, `node tools/flow.ts`.

Third-party notices are in [public/notices.txt](public/notices.txt).
