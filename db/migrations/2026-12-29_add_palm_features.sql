-- Structured palm features detected from the uploaded palm photo by the vision
-- model (see src/lib/palm-features.ts). Null for older readings; the report
-- engine then falls back to its deterministic seeded stream.
ALTER TABLE readings ADD COLUMN IF NOT EXISTS palm_features jsonb;
