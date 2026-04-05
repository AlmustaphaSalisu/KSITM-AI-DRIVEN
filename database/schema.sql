-- KSITM PostgreSQL schema
-- Enable pgcrypto for bcrypt-compatible password hashing in seeds (optional alternative: app-level bcrypt)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM ('lecturer', 'academic_admin', 'system_admin');

CREATE TABLE users (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password        VARCHAR(255) NOT NULL,
    role            user_role NOT NULL DEFAULT 'lecturer',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE students (
    id              SERIAL PRIMARY KEY,
    fullname        VARCHAR(255) NOT NULL,
    matric_no       VARCHAR(64) NOT NULL UNIQUE,
    gender          VARCHAR(32),
    program         VARCHAR(255) NOT NULL,
    department      VARCHAR(255),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE attendance (
    id              SERIAL PRIMARY KEY,
    student_id      INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    date            DATE NOT NULL,
    status          VARCHAR(32) NOT NULL DEFAULT 'present',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, date)
);

CREATE TABLE ca_scores (
    id              SERIAL PRIMARY KEY,
    student_id      INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    course          VARCHAR(128) NOT NULL,
    score           NUMERIC(5,2) NOT NULL CHECK (score >= 0 AND score <= 100),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE exam_results (
    id              SERIAL PRIMARY KEY,
    student_id      INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    course          VARCHAR(128) NOT NULL,
    score           NUMERIC(5,2) NOT NULL CHECK (score >= 0 AND score <= 100),
    grade           VARCHAR(8),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ai_predictions (
    id              SERIAL PRIMARY KEY,
    student_id      INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    risk_score      NUMERIC(6,5) NOT NULL CHECK (risk_score >= 0 AND risk_score <= 1),
    label           VARCHAR(32) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_predictions_student ON ai_predictions(student_id);
CREATE INDEX idx_ai_predictions_created ON ai_predictions(created_at DESC);
CREATE INDEX idx_ai_predictions_risk ON ai_predictions(risk_score DESC);

CREATE TABLE system_logs (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action          TEXT NOT NULL,
    ip              VARCHAR(64),
    timestamp       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_system_logs_user ON system_logs(user_id);
CREATE INDEX idx_system_logs_ts ON system_logs(timestamp DESC);

CREATE INDEX idx_students_matric ON students(matric_no);
CREATE INDEX idx_students_program ON students(program);
CREATE INDEX idx_attendance_student ON attendance(student_id);
CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_ca_student ON ca_scores(student_id);
CREATE INDEX idx_exam_student ON exam_results(student_id);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE PROCEDURE set_updated_at();
