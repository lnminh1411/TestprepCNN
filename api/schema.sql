CREATE TABLE IF NOT EXISTS answers (
  browser uuid NOT NULL,
  test text NOT NULL,
  question text NOT NULL,
  correct boolean,
  opinion jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (browser, test, question)
);

CREATE INDEX IF NOT EXISTS answers_test_question ON answers (test, question);

CREATE TABLE IF NOT EXISTS rate (
  browser uuid NOT NULL,
  minute timestamptz NOT NULL,
  n int NOT NULL,
  PRIMARY KEY (browser, minute)
);

CREATE TABLE IF NOT EXISTS players (
  browser uuid PRIMARY KEY,
  name text NOT NULL,
  name_key text NOT NULL UNIQUE,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scores (
  browser uuid NOT NULL,
  test text NOT NULL,
  score int NOT NULL,
  pct int NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (browser, test)
);

CREATE INDEX IF NOT EXISTS scores_board ON scores (test, score DESC);

CREATE TABLE IF NOT EXISTS live_players (
  room text NOT NULL,
  browser uuid NOT NULL,
  name text NOT NULL,
  score bigint NOT NULL DEFAULT 0,
  state jsonb NOT NULL,
  v int NOT NULL DEFAULT 0,
  done boolean NOT NULL DEFAULT false,
  seen_at timestamptz NOT NULL DEFAULT now(),
  scored_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room, browser)
);

CREATE TABLE IF NOT EXISTS live_rooms (
  room text PRIMARY KEY,
  open boolean NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS live_events (
  id bigserial PRIMARY KEY,
  room text NOT NULL,
  browser uuid NOT NULL,
  kind text NOT NULL,
  data jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS live_events_target ON live_events (room, browser, id);

CREATE TABLE IF NOT EXISTS live_log (
  id bigserial PRIMARY KEY,
  room text NOT NULL,
  name text NOT NULL,
  kind text NOT NULL,
  data jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS live_log_room ON live_log (room, id);

ALTER TABLE live_rooms ADD COLUMN IF NOT EXISTS round int NOT NULL DEFAULT 1;

ALTER TABLE live_players ADD COLUMN IF NOT EXISTS vote int NOT NULL DEFAULT 0;
ALTER TABLE live_rooms ADD COLUMN IF NOT EXISTS ended_at timestamptz;
ALTER TABLE live_rooms ADD COLUMN IF NOT EXISTS rest boolean NOT NULL DEFAULT false; -- between two rounds, until the host goes on
