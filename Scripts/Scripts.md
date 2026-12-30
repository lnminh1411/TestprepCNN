# Scripts

- `Scripts/check_tests.mjs`: `npm run check`. Validates every test.toml and media file, lists mistakes per question.
- `Scripts/check_memes.mjs`: `node Scripts/check_memes.mjs [folder] [pack letters]`. Loads all captioned memes from memegen.link once (about 80 s), lists failures, saves images when a folder is given. Letters such as `e` check only those packs.
- `Scripts/migrate_db.mjs`: `node --env-file=.env.local Scripts/migrate_db.mjs`. Creates missing tables and indexes from `api/schema.sql`. Safe to rerun.
- `Scripts/players.mjs`: `node --env-file=.env.local Scripts/players.mjs`. Lists who is playing now, who played earlier and who left with under 3 answers, with answers and best scores per test. Only reads the database.
- `Scripts/live/build.mjs`: `node Scripts/live/build.mjs <icons.json of @iconify-json/fluent-emoji-flat>`. Builds `web/public/tests/live-tu-vung-6/` (test.toml and pictures) from `vocab-test-6.mjs` and `words-test-6.txt`, `scenes.mjs` (animations) and `media/`. Replaces the whole folder.
- `Scripts/live/speak.py`: `pip install edge-tts`, then `python Scripts/live/speak.py`. Speaks the listening questions of `vocab-test-6.mjs` into `Scripts/live/media/say-*.mp3`. Keeps files that exist.
