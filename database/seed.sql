PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO academic_years (year_label, is_active, is_locked)
VALUES ('2026-27', 1, 0);

-- Replace <ADMIN_SCHOOL_ID>, <ADMIN_FULL_NAME>, and <BCRYPT_PASSWORD_HASH>
-- with your own values when setting up your initial admin user.
-- Point rules (first_pts, second_pts, third_pts, participation_pts) are not
-- pre-populated here so all point values come from your configured rules.