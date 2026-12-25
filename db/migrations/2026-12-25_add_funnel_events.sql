-- First-party funnel events for conversion measurement.
--
-- Beacons from the reading form, the report page, the paywall and the
-- back-out offer are stored here (no third-party analytics). One row per
-- event: form_submit, reading_view, paywall_open, paywall_dismiss,
-- checkout_click, offer_shown, offer_dismiss, offer_claim.
CREATE TABLE IF NOT EXISTS funnel_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event varchar(40) NOT NULL,
  reading_id uuid REFERENCES readings(id) ON DELETE SET NULL,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  path varchar(200),
  props jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS funnel_events_event_created_idx ON funnel_events (event, created_at);
CREATE INDEX IF NOT EXISTS funnel_events_reading_created_idx ON funnel_events (reading_id, created_at);
