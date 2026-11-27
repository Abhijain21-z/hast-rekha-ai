-- Palm photo caching: persist the hash of the palm image so the client can
-- rebuild the exact same report without receiving the image bytes.
-- bigint because hashString() returns unsigned 32-bit values.
ALTER TABLE readings ADD COLUMN IF NOT EXISTS palm_seed bigint;
