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

CREATE INDEX IF NOT EXISTS scores_board ON scores (test, score DESC)
