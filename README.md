# Ewe Lose

**You herd one flock. A pup that has never seen a sheep learns to herd the other.**

![The pup wanders off in trial 1, practises at night on 32 small fields, and wins trial 7](demo.gif)

Trial 1: the pup usually scatters its sheep and goes to stand in a corner. You win easily.

Then night falls and it practises. By about trial 5 you're in trouble.

**[Play it](https://ayazai.github.io/ewe-lose/)**, or download this repository and open `index.html`. It all runs in your browser. No account, no server, no API key.

## How to play

- Get your 12 sheep into the pen before the pup does, or have more in when the 45 seconds are up.
- Your dog runs to the mouse. Arrow keys and WASD work too. On a phone, drag anywhere.
- Sheep run away from the dog. Get behind them and push. Get too close and they bolt.
- There are seven trials, with a night of practice after each one. Both fields start with the same flock in the same places.
- No time to play? Press **Just watch** and a dog that follows a published herding rule plays for you.

## Does it really learn?

Yes, live, on your device. The pup starts as random numbers and nothing is trained in advance. The nights show its real practice runs: 32 slightly different pups on the same flock.

I trained 24 fresh pups and, before each trial, tested them on 40 flocks they had never practised on:

| Trial | Practice runs so far | Sheep penned, out of 12 | Whole flock penned | Average time (45 s limit) |
|---|---|---|---|---|
| 1 | 0 | 0.0 | 0% | 45.0 s |
| 2 | 1,440 | 0.8 | 3% | 44.2 s |
| 3 | 2,400 | 3.9 | 18% | 40.4 s |
| 4 | 3,360 | 7.5 | 50% | 31.9 s |
| 5 | 4,800 | 11.5 | 90% | 18.6 s |
| 6 | 6,720 | 11.9 | 98% | 13.4 s |
| 7 | 9,600 | 11.9 | 99% | 12.0 s |

All 24 learned. All seven trials' practice, with these tests, took 30 to 50 seconds on one core of a cloud computer.

**When will it beat you?** I don't know yet, because no real person has been measured. I tried two stand-ins. A slowed-down dog with shaky aim and late reactions first lost in trial 3 to 7, usually trial 5 or 6. The "Just watch" dog first lost in trial 3 to 7 too, usually trial 6, and 5 of the 24 pups never beat it.

## How it works

- **The brain** ([`src/brain.js`](src/brain.js)) is one small neural network with 194 numbers. Thirty times a second it turns what the pup knows into a direction to run.
- **The learning** ([`src/learn.js`](src/learn.js)) is evolution, using a method called [CMA-ES](https://en.wikipedia.org/wiki/CMA-ES). Make 32 slightly different pups, let each herd the same three flocks, move towards what the best half had in common, repeat.
- **The mark** a practice run gets is the share of sheep penned, plus the time left if all are in, minus a little for how far the rest are from the gate.
- **The sheep** ([`src/field.js`](src/field.js)) are simple rules: flee the dog, bunch up when scared, don't bump, bolt if crowded.
- It practises in the background while you play your trial, so the night is mostly a replay of the first and last round. If your device is slow, the night waits for it.

## Read this before quoting it

- The pup has good eyes. It's told where the middle of the flock, the nearest sheep, the furthest stray and the gate are, how spread out the flock is and how many are left. It has to work out what to do about it.
- It doesn't learn from you. It never sees your field.
- It always starts its trial with the same dog, the same speed and the same rules as you. It does react faster than a person.
- The sheep are a simulation. This says nothing about real dogs.
- "Just watch" is my version of the collect-and-drive rule from the paper below, with a detour added so it doesn't run through the flock. Sometimes it gets stuck. The pup never sees it.
- The video shows one real pup against that rule, not a person, with parts skipped. I picked it out of six. In trial 4 the pup's last stretch plays at six times the speed, as it does in the game.
- Tested in Chrome at computer and phone sizes. Not yet tested in Safari, Firefox or on a real phone.

## Run it yourself

```
npm install
npm test                      # quick checks, including one pup learning from nothing (about half a minute)
node test/measure.js 3 1      # three fresh pups through all seven trials, starting at seed 1
npm run build                 # bundles src/ and makes one file, dist/ewe-lose.html
```

## Earlier work

- [Sheepdog Sim](https://github.com/matthew-kissinger/sds) is a lovely, polished 3D herding game. If you just want to herd sheep, play that.
- [Solving the shepherding problem](https://pmc.ncbi.nlm.nih.gov/articles/PMC4191104) (Strömbom and others, 2014) is where the "Just watch" rule comes from. Others have since trained AI to herd simulated flocks.

## Credits

Code is MIT. Typefaces: [Caprasimo](font/caprasimo-OFL.txt) and [Hanken Grotesk](font/hanken-grotesk-OFL.txt), both SIL Open Font License. The animals, the hills and all the sounds are code.
