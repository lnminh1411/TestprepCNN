# Scripts

- `Scripts/check_tests.mjs`: `npm run check`. Validates every test.toml and media file, lists mistakes per question.
- `Scripts/check_memes.mjs`: `node Scripts/check_memes.mjs [folder]`. Loads all 560 captioned memes from memegen.link once (about 75 s), lists failures, saves images when a folder is given.
- `Scripts/migrate_db.mjs`: `node --env-file=.env.local Scripts/migrate_db.mjs`. Creates missing tables and indexes from `api/schema.sql`. Safe to rerun.
