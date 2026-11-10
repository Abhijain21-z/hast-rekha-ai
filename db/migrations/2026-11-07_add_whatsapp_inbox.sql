-- WhatsApp Live Inbox.
--
-- Every inbound reply and every outbound AI/admin/Make.com message lives here.
-- Safe to run repeatedly: the build runs this file on every deploy.

CREATE TABLE IF NOT EXISTS whatsapp_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Meta's international digits-only id, e.g. 919876543210.
  wa_id text NOT NULL UNIQUE,
  -- 10-digit Indian mobile used by readings/outreach, when applicable.
  phone text,
  name text,
  last_message_at timestamptz,
  last_message_preview text,
  -- inbound | outbound
  last_message_direction varchar(10),
  unread_count integer NOT NULL DEFAULT 0,
  ai_enabled boolean NOT NULL DEFAULT true,
  ai_paused_until timestamptz,
  opted_out boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS whatsapp_conversations_last_message_idx
  ON whatsapp_conversations (last_message_at);
CREATE INDEX IF NOT EXISTS whatsapp_conversations_phone_idx
  ON whatsapp_conversations (phone);

CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES whatsapp_conversations(id) ON DELETE CASCADE,
  -- Meta message id. A regular UNIQUE index makes webhook retries idempotent
  -- while still allowing many NULLs (manual messages without a provider id).
  provider_message_id text,
  -- inbound | outbound
  direction varchar(10) NOT NULL CHECK (direction IN ('inbound', 'outbound')),
  -- user | ai | admin | system | make
  sender varchar(20) NOT NULL CHECK (sender IN ('user', 'ai', 'admin', 'system', 'make')),
  -- text | template | media | system
  message_type varchar(20) NOT NULL DEFAULT 'text',
  body text,
  template_name text,
  -- received | sent | delivered | read | failed
  status varchar(20) NOT NULL DEFAULT 'received'
    CHECK (status IN ('received', 'sent', 'delivered', 'read', 'failed')),
  error text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  status_updated_at timestamptz
);

CREATE INDEX IF NOT EXISTS whatsapp_messages_conversation_idx
  ON whatsapp_messages (conversation_id, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS whatsapp_messages_provider_id_idx
  ON whatsapp_messages (provider_message_id);
CREATE INDEX IF NOT EXISTS whatsapp_messages_created_idx
  ON whatsapp_messages (created_at);

-- The columns below are also created above. These ALTERs keep the migration
-- safe for a database that received a partial/older version of this table.
ALTER TABLE whatsapp_conversations ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE whatsapp_conversations ADD COLUMN IF NOT EXISTS name text;
ALTER TABLE whatsapp_conversations ADD COLUMN IF NOT EXISTS last_message_at timestamptz;
ALTER TABLE whatsapp_conversations ADD COLUMN IF NOT EXISTS last_message_preview text;
ALTER TABLE whatsapp_conversations ADD COLUMN IF NOT EXISTS last_message_direction varchar(10);
ALTER TABLE whatsapp_conversations ADD COLUMN IF NOT EXISTS unread_count integer NOT NULL DEFAULT 0;
ALTER TABLE whatsapp_conversations ADD COLUMN IF NOT EXISTS ai_enabled boolean NOT NULL DEFAULT true;
ALTER TABLE whatsapp_conversations ADD COLUMN IF NOT EXISTS ai_paused_until timestamptz;
ALTER TABLE whatsapp_conversations ADD COLUMN IF NOT EXISTS opted_out boolean NOT NULL DEFAULT false;
ALTER TABLE whatsapp_conversations ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE whatsapp_conversations ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS provider_message_id text;
ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS message_type varchar(20) NOT NULL DEFAULT 'text';
ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS body text;
ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS template_name text;
ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS status varchar(20) NOT NULL DEFAULT 'received';
ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS error text;
ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS metadata jsonb;
ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS status_updated_at timestamptz;
