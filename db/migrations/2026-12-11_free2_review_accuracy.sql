-- free2: verified review accuracy + richer decline feedback.
-- All additive; existing rows keep working with NULL/default values.

ALTER TABLE reviews
  ADD COLUMN IF NOT EXISTS accuracy integer;

ALTER TABLE exit_feedback
  ADD COLUMN IF NOT EXISTS reason varchar(40);

ALTER TABLE exit_feedback
  ADD COLUMN IF NOT EXISTS problem text;

ALTER TABLE exit_feedback
  ADD COLUMN IF NOT EXISTS accuracy integer;

ALTER TABLE exit_feedback
  ADD COLUMN IF NOT EXISTS prediction_rating varchar(20);

ALTER TABLE exit_feedback
  ADD COLUMN IF NOT EXISTS source varchar(20) NOT NULL DEFAULT 'exit';
