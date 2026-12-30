# Live Quiz

One game that everyone plays at the same time, at `#/live`. Students join a waiting room, and the game starts for all of them within 3 seconds of the host pressing the button. Each player then answers at their own speed, and the ranking updates every 3 seconds. Someone who joins late starts from question 1.

## Set up a game

In `web/public/tests/catalog.toml`, under a section:

```toml
[sections.live]
title = "Từ vựng: Practice Test 6"
questions = 150                       # must match the test
test = "live-tu-vung-6"               # folder in web/public/tests
preview = "<SHA-256 of the test room key>"
```

The number of questions should be a multiple of 10, because a round is 10 questions. The test folder is a normal test (`docs/test-format.md`) with the live section's title as its `section`. It cannot be opened as a solo test.

## Host

Press "Host" on the `#/live` page, enter the password, then "Bắt đầu cho cả phòng". The same button pauses the game: every screen is covered, thinking time stops and answers are kept. The host does not have to play. A reload of the same tab keeps the host signed in.

The host page also shows the live ranking and a log: who joined, used a powerup, opened a box, stole from or shook someone, or finished. Six buttons hit everyone who is still playing:

- Thả powerup: one random powerup each, kept until used
- Mất powerup: one powerup less
- Thu thuế: 10% of the points gone
- Động đất, Lật ngược, Mất kính: the screen shakes for 4.5 seconds, or is upside down or blurred for 8 seconds. Thinking time stops meanwhile.

The password is the environment variable `LIVE_HOST_PASSWORD` on Vercel. After changing it, redeploy.

## Test room

The test room is `#/live/<key>`. The key starts with `x-`, and `node -e "console.log(require('crypto').createHash('sha256').update('x-...').digest('hex'))"` gives the hash for `preview`. It has its own ranking and its own start button, with the same password.

The site and this repository are public, so a curious student can read the questions before the game.

## Rules

- Points per question are the same as in solo tests.
- Every round starts with 3 new powerups. Unused ones from the last round are gone. All 11 have the same chance: the 9 from solo tests, "Cướp điểm" and "Động đất".
- "Cướp điểm" takes 25% to 75% of the points of a random player who was online in the last 40 seconds or has finished. The wheel is only a picture of what the server already drew.
- "Động đất" shakes the screen of a random player for 4.5 seconds.
- Both work in addition to the one powerup per question, and thinking time stops during the wheel and the shaking. With no possible target the player keeps the powerup.
- After every 10 questions the player opens one of 3 boxes. The 9 results have the same chance: total points ×3, ×2, ×1.75, ×1.5, ×1.25, ×1, ×0.75, ×0.5, or one more powerup. That extra powerup stays until it is used, also in later rounds. The box after the last question never holds a powerup.
- Memes are always on.

## Lost connections

Answers go into a queue in the browser and are sent again until the server confirms them. A reload continues at the same question. The server counts a repeated answer, box or steal once.

## Change the vocabulary questions

Edit `Scripts/live/vocab-test-6.mjs`, then build the test folder:

```
npm install --prefix <any folder> @iconify-json/fluent-emoji-flat
node Scripts/live/build.mjs <any folder>/node_modules/@iconify-json/fluent-emoji-flat/icons.json
```

The pictures are Microsoft's Fluent Emoji (MIT license).
