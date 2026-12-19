PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS academic_years (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year_label TEXT NOT NULL UNIQUE,
    is_active INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
    is_locked INTEGER NOT NULL DEFAULT 0 CHECK (is_locked IN (0, 1)),
    locked_at TEXT NULL,
    locked_by INTEGER NULL
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    school_id TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('STUDENT', 'COUNCIL', 'HOUSE_INCHARGE', 'TEACHER', 'ADMIN')),
    current_house TEXT NULL CHECK (current_house IN ('PRITHVI', 'VAAYU', 'AGNI', 'AAKASH')),
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);

CREATE TABLE IF NOT EXISTS student_enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    year_id INTEGER NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
    grade INTEGER NOT NULL,
    section TEXT NOT NULL,
    house_code TEXT NOT NULL CHECK (house_code IN ('PRITHVI', 'VAAYU', 'AGNI', 'AAKASH')),
    UNIQUE (user_id, year_id)
);

CREATE TABLE IF NOT EXISTS point_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year_id INTEGER NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
    rule_name TEXT NOT NULL,
    stream TEXT NOT NULL CHECK (stream IN ('SPORTS', 'CULTURAL', 'OUTSIDE')),
    is_team INTEGER NOT NULL DEFAULT 0 CHECK (is_team IN (0, 1)),
    first_pts INTEGER NOT NULL,
    second_pts INTEGER NOT NULL,
    third_pts INTEGER NOT NULL,
    participation_pts INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year_id INTEGER NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
    rule_id INTEGER NOT NULL REFERENCES point_rules(id),
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('SPORTS', 'CULTURAL')),
    discipline TEXT NOT NULL,
    age_group TEXT NOT NULL,
    is_team INTEGER NOT NULL DEFAULT 0 CHECK (is_team IN (0, 1)),
    event_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'PENDING_REVIEW', 'APPROVED', 'UNLOCKED')),
    created_by INTEGER NOT NULL REFERENCES users(id),
    approved_by INTEGER NULL REFERENCES users(id),
    approved_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS team_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    house_code TEXT NOT NULL CHECK (house_code IN ('PRITHVI', 'VAAYU', 'AGNI', 'AAKASH')),
    team_label TEXT NOT NULL,
    placement INTEGER NOT NULL CHECK (placement IN (1, 2, 3))
);

CREATE TABLE IF NOT EXISTS event_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL REFERENCES users(id),
    team_group_id INTEGER NULL REFERENCES team_groups(id) ON DELETE SET NULL,
    placement INTEGER NOT NULL CHECK (placement IN (1, 2, 3)),
    house_snapshot TEXT NOT NULL CHECK (house_snapshot IN ('PRITHVI', 'VAAYU', 'AGNI', 'AAKASH')),
    entered_by INTEGER NOT NULL REFERENCES users(id),
    UNIQUE (event_id, student_id)
);

CREATE TABLE IF NOT EXISTS uploaded_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stored_uuid TEXT NOT NULL UNIQUE,
    original_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    byte_size INTEGER NOT NULL,
    uploaded_by INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS outside_claims (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year_id INTEGER NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL REFERENCES users(id),
    file_id INTEGER NOT NULL REFERENCES uploaded_files(id),
    tournament_name TEXT NOT NULL,
    organizer TEXT NOT NULL DEFAULT '',
    level TEXT NOT NULL,
    event_date TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'OUTSIDE',
    placement INTEGER NOT NULL CHECK (placement IN (1, 2, 3)),
    house_snapshot TEXT NOT NULL CHECK (house_snapshot IN ('PRITHVI', 'VAAYU', 'AGNI', 'AAKASH')),
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    reviewed_by INTEGER NULL REFERENCES users(id),
    review_note TEXT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS point_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year_id INTEGER NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
    house_code TEXT NOT NULL CHECK (house_code IN ('PRITHVI', 'VAAYU', 'AGNI', 'AAKASH')),
    stream TEXT NOT NULL CHECK (stream IN ('SPORTS', 'CULTURAL', 'OUTSIDE')),
    source_type TEXT NOT NULL CHECK (source_type IN ('EVENT_INDIV', 'EVENT_TEAM', 'OUTSIDE_CLAIM', 'ADMIN_REVERSAL')),
    source_id INTEGER NOT NULL,
    points INTEGER NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS dispute_flags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year_id INTEGER NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
    house_code TEXT NOT NULL CHECK (house_code IN ('PRITHVI', 'VAAYU', 'AGNI', 'AAKASH')),
    event_id INTEGER NULL REFERENCES events(id),
    raised_by INTEGER NOT NULL REFERENCES users(id),
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'RESOLVED')),
    resolution_note TEXT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipient_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    link_route TEXT NOT NULL DEFAULT '/activity',
    is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1)),
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_id INTEGER NOT NULL REFERENCES users(id),
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id INTEGER NOT NULL,
    before_json TEXT NULL,
    after_json TEXT NULL,
    reason TEXT NULL,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_events_year_status ON events(year_id, status);
CREATE INDEX IF NOT EXISTS idx_point_ledger_year_house ON point_ledger(year_id, house_code);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_user_id, is_read);