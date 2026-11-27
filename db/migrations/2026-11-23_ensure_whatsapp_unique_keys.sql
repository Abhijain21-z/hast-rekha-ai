-- Ensure the WhatsApp inbox upsert keys exist on older databases.
--
-- The original inbox migration created these keys only when it created the
-- tables. If a table pre-dated that migration, ON CONFLICT (wa_id) /
-- ON CONFLICT (provider_message_id) fails with SQLSTATE 42P10 and inbound
-- webhooks return 500. This adds the keys when they are missing, and silently
-- skips if duplicate rows would make the index impossible — the runtime code
-- has a read-then-write fallback for that case, so no message is lost and no
-- existing row is deleted.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = current_schema()
      AND tablename = 'whatsapp_conversations'
      AND indexname = 'whatsapp_conversations_wa_id_key'
  ) THEN
    BEGIN
      ALTER TABLE whatsapp_conversations
        ADD CONSTRAINT whatsapp_conversations_wa_id_key UNIQUE (wa_id);
    EXCEPTION WHEN unique_violation THEN
      NULL; -- legacy duplicates: runtime fallback keeps the webhook working
    END;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = current_schema()
      AND tablename = 'whatsapp_messages'
      AND indexname = 'whatsapp_messages_provider_id_idx'
  ) THEN
    BEGIN
      CREATE UNIQUE INDEX whatsapp_messages_provider_id_idx
        ON whatsapp_messages (provider_message_id);
    EXCEPTION WHEN unique_violation THEN
      NULL; -- legacy duplicates: runtime fallback keeps the webhook working
    END;
  END IF;
END $$;
