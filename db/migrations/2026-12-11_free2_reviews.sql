-- free2 review capture: link a public review to the paid reading it is about,
-- mark it as a verified Pro purchase, and let the owner hide abusive rows.

ALTER TABLE reviews
  ADD COLUMN IF NOT EXISTS reading_id uuid REFERENCES readings(id) ON DELETE SET NULL;

ALTER TABLE reviews
  ADD COLUMN IF NOT EXISTS verified_pro boolean NOT NULL DEFAULT false;

ALTER TABLE reviews
  ADD COLUMN IF NOT EXISTS hidden boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS reviews_reading_idx ON reviews (reading_id);
CREATE INDEX IF NOT EXISTS reviews_hidden_idx ON reviews (hidden, created_at);
