-- Back-button feedback from free readers.
--
-- When a free reader presses the browser Back button without buying Pro, the
-- reading page shows an exit popup with two choices: unlock Pro, or leave a
-- star rating + review. Those reviews are owner-only and deliberately kept in
-- their own table so they never mix with the public /reviews wall.
CREATE TABLE IF NOT EXISTS exit_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reading_id uuid REFERENCES readings(id) ON DELETE SET NULL,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  name varchar(80),
  rating real NOT NULL DEFAULT 0,
  text text NOT NULL DEFAULT '',
  lang varchar(2) NOT NULL DEFAULT 'hi',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS exit_feedback_created_idx ON exit_feedback (created_at);
