# Ôn thi CNN

Test prep site for CNN students. Vietnamese interface, 29 question types from Kahoot and Wayground, points, streaks, 9 powerups, memes, music and a leaderboard.

Site: https://lnminh1411.is-a.dev/TestprepCNN/

## Add a test

1. Make a folder `web/public/tests/<slug>/` (a-z, 0-9, `-`).
2. Write `test.toml` in it and put images and audio next to it. Format: [docs/test-format.md](docs/test-format.md). Working example with every type: [demo/test.toml](web/public/tests/demo/test.toml).
3. Run `npm run check`. It names the question behind each mistake.
4. In `web/public/tests/catalog.toml`, remove the matching "coming soon" title.
5. Push to `main`. GitHub Actions publishes the site and Vercel gets the new questions from the same push, or run `vercel deploy --prod`.

Never change a question's `id` after students have used it: class results are stored under that id.

## Run it

```
npm install
npm run dev       # http://localhost:5199/TestprepCNN/
npm test
npm run build
```

The dev site talks to the live API unless `VITE_API_URL` says otherwise.

## Parts

- `web/`: static site, Vite and Tailwind, no framework. Shows and grades everything in the browser.
- `api/`: Vercel Functions with a Neon Postgres database. Stores right or wrong per question, opinion answers, usernames and best scores, all tied to a random browser id.

Memes come from [memegen.link](https://memegen.link) and GIPHY. Your own go in [web/public/memes](web/public/memes/README.md). Music plays from official YouTube uploads listed in `web/src/fun/songs.js`.
