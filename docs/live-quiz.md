# Live Quiz

One game that everyone plays at the same time, at `#/live`. Students join a waiting room, and the game starts for all of them within 2 seconds of the host pressing the button. The class goes through the rounds together, and the ranking updates every 2 seconds. Someone who joins late starts with the round that is running.

## Set up a game

In `web/public/tests/catalog.toml`, under a section:

```toml
[sections.live]
title = "Từ vựng: Practice Test 6"
questions = 200                       # must match the test
test = "live-tu-vung-6"               # folder in web/public/tests
preview = "<SHA-256 of the test room key>"
```

The number of questions must be a multiple of 10, because a round is 10 questions. Questions with `pinned = true` fill the first rounds. The test folder is a normal test (`docs/test-format.md`) with the live section's title as its `section`. It cannot be opened as a solo test.

## Host

Press "Host" on the `#/live` page, enter the password, then "Bắt đầu cho cả phòng". The same button pauses the game: every screen is covered, thinking time stops and answers are kept. The host does not have to play. A reload of the same tab keeps the host signed in.

The host page also shows how far the class is with the round, the live ranking and a log: who joined, used a powerup, opened a box, stole from or shook someone, or finished. "Kết thúc vòng này ngay" ends the round without a vote. After every round the class rests until the host presses "Bắt đầu vòng ...". Six buttons hit everyone who is still playing:

- Thả powerup: one random powerup each, kept until used
- Mất powerup: one powerup less
- Thu thuế: 10% of the points gone
- Động đất, Lật ngược, Mất kính: the screen shakes for 4.5 seconds, or is upside down or blurred for 8 seconds. Thinking time stops meanwhile.

The password is the environment variable `LIVE_HOST_PASSWORD` on Vercel. After changing it, redeploy.

## End of the game
"Kết thúc game, công bố top 5" (press it twice) stops the game for good and starts the podium on every page at the same time: places 5 and 4, then third, second and first. It can be watched again from the ranking. Until then only the host's page shows the ranking outside the game, players see it on their question page. "Mở lại game" undoes the end, with all points kept.

## Music
Only the host's page plays music. After the password it has a note button for YouTube songs, off until pressed. Students have no note button in the live game, so 35 phones do not play 35 songs. The waiting room has Kahoot's lobby music, a running game mixes Kahoot, Kevin MacLeod and V-pop. The lists are in `web/src/fun/songs.js`. The podium's drum roll and tune also play on the host's page only, and belong to its sound effects button.

## Test room

The test room is `#/live/<key>`. The key starts with `x-`, and `node -e "console.log(require('crypto').createHash('sha256').update('x-...').digest('hex'))"` gives the hash for `preview`. It has its own ranking and its own start button, with the same password.

The site and this repository are public, so a curious student can read the questions before the game.

## Rules

- Everyone gets the same 10 questions in a round, each in their own order.
- Whoever finishes a round opens a box and waits. When 2/3 of the players have finished, a big "Vote Skip" shows up for them and for the host. Votes from 1/3 of that 2/3 end the round: with 35 players, 24 must finish and 8 must vote. The others skip their remaining questions without points and also open a box. The round ends without a vote when everyone has finished.
- Between two rounds the class rests. Boxes can be opened, but nobody can answer until the host starts the next round. There is no break after the last round.
- Players who were not seen for 40 seconds are not counted, and nor is the host's own page.
- Points per question are the same as in solo tests.
- Every round starts with 3 new powerups. Unused ones from the last round are gone. All 12 have the same chance: the 9 from solo tests, "Cướp điểm", "Động đất" and "Khiên".
- "Cướp điểm" takes 15% to 30% of the points (low values are a bit more likely, 21% on average) of a random player who was online in the last 40 seconds or has finished. The wheel is only a picture of what the server already drew.
- "Động đất" shakes the screen of a random player for 4.5 seconds.
- "Khiên" lasts 45 seconds. Nobody can steal from or shake that player, and the host's drops bounce off, except the gift. A second one adds 45 seconds.
- All three work in addition to the one powerup per question, and thinking time stops during the wheel and the shaking. With no possible target the player keeps the powerup.
- After every 10 questions the player opens one of 3 boxes. The other two stay closed. The result multiplies the total points by ×0.5 to ×3 in steps of 0.25, or adds one more powerup. ×1.25 is the most likely (20%), ×3 the least (2%). The chances are the `weight` values in `BOXES` in `web/src/game/live.js`. That extra powerup stays until it is used, also in later rounds. The box after the last question never holds a powerup.
- Memes are always on.

## Lost connections

Answers go into a queue in the browser and are sent again until the server confirms them. A reload continues at the same question. The server counts a repeated answer, box or steal once.

## Change the vocabulary questions

Edit `Scripts/live/vocab-test-6.mjs`, then build the test folder:

```
npm install --prefix <any folder> @iconify-json/fluent-emoji-flat
node Scripts/live/build.mjs <any folder>/node_modules/@iconify-json/fluent-emoji-flat/icons.json
```

- `basics` are the 50 questions of the first 5 rounds, `games` the other 150.
- Animations are in `Scripts/live/scenes.mjs`.
- Photos and videos are in `Scripts/live/media/`, with author and license in `credits.json`. The build adds that line to the explanation. In a live game a video plays silently in a loop.
- After changing a listening question, run `python Scripts/live/speak.py` before the build.

The pictures are Microsoft's Fluent Emoji (MIT license). Photos and videos come from Wikimedia Commons.
