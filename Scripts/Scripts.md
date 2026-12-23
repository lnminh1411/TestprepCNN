# Scripts

- `Scripts/check_tests.mjs`: `npm run check`. Validates every test.toml and media file, lists mistakes per question.
- `Scripts/check_memes.mjs`: `node Scripts/check_memes.mjs [folder] [pack letters]`. Loads all 640 captioned memes from memegen.link once (about 80 s), lists failures, saves images when a folder is given. Letters such as `e` check only those packs.
- `Scripts/migrate_db.mjs`: `node --env-file=.env.local Scripts/migrate_db.mjs`. Creates missing tables and indexes from `api/schema.sql`. Safe to rerun.
- `Scripts/players.mjs`: `node --env-file=.env.local Scripts/players.mjs`. Lists who is playing now, who played earlier and who left with under 3 answers, with answers and best scores per test. Only reads the database.
