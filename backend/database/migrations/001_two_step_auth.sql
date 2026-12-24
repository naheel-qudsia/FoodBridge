BEGIN;

-- Basic accounts created in Step 1 use the 'user' role until they select
-- Business or Receiving Organization and complete their profile in Step 2.
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check
  CHECK (role IN ('admin', 'user', 'business', 'receiving_organization'));

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS profile_completed BOOLEAN NOT NULL DEFAULT TRUE;

-- Ensure password_hash is nullable for Google-only accounts and enforce that
-- every user has either a password hash or a Google subject identifier.
ALTER TABLE users
  ALTER COLUMN password_hash DROP NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'users'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%password_hash IS NOT NULL%'
      AND pg_get_constraintdef(oid) LIKE '%google_sub IS NOT NULL%'
  ) THEN
    ALTER TABLE users ADD CONSTRAINT users_auth_method_check
      CHECK (password_hash IS NOT NULL OR google_sub IS NOT NULL);
  END IF;
END $$;

-- Accounts are active immediately upon registration (no admin approval step).
-- Preserve deactivated accounts, and activate any legacy pending accounts.
ALTER TABLE users ALTER COLUMN account_status SET DEFAULT 'active';
UPDATE users SET account_status = 'active', updated_at = now() WHERE account_status = 'pending';
UPDATE users SET profile_completed = FALSE WHERE role = 'user';

COMMIT;
