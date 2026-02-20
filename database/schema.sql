-- Kids Learn & Play - Database Schema

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    grade INT NOT NULL CHECK (grade BETWEEN 1 AND 5),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE questions (
    id SERIAL PRIMARY KEY,
    subject VARCHAR(20) NOT NULL CHECK (subject IN ('math', 'reading')),
    grade INT NOT NULL CHECK (grade BETWEEN 1 AND 5),
    question_text TEXT NOT NULL,
    options JSONB NOT NULL,       -- Array of 4 choices: ["A", "B", "C", "D"]
    correct_answer VARCHAR(255) NOT NULL,  -- The correct option text
    explanation TEXT NOT NULL,    -- Kid-friendly explanation
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE quiz_attempts (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject VARCHAR(20) NOT NULL,
    grade INT NOT NULL,
    score INT NOT NULL CHECK (score BETWEEN 0 AND 10),
    passed BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE game_plays (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quiz_attempt_id INT REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    game_type VARCHAR(50) NOT NULL,
    time_seconds INT NOT NULL DEFAULT 0,
    score INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_drawings (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL,
    sketch_name VARCHAR(255) NOT NULL,
    saved_path VARCHAR(500) NOT NULL,
    drawing_data TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_questions_subject_grade ON questions(subject, grade);
CREATE INDEX idx_quiz_attempts_user ON quiz_attempts(user_id, subject, grade);
CREATE INDEX idx_game_plays_attempt ON game_plays(quiz_attempt_id);
CREATE INDEX idx_user_drawings_user ON user_drawings(user_id);
