-- Lets the person who runs the site pause an account (for example after repeated abuse).
ALTER TABLE users ADD COLUMN suspended_at TEXT;
ALTER TABLE users ADD COLUMN suspend_reason TEXT;
