-- ============================================================
-- GOVERNMENT EXAM PREPARATION PLATFORM - DATABASE SCHEMA
-- ============================================================

-- Users Table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    target_exam VARCHAR(255),
    exam_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);

-- Subjects Table
CREATE TABLE subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    color VARCHAR(7) DEFAULT '#3B82F6',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
);

-- Topics Table
CREATE TABLE topics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subject_id INT NOT NULL,
    user_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_subject_id (subject_id),
    INDEX idx_user_id (user_id)
);

-- Notes Table
CREATE TABLE notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    subject_id INT,
    topic_id INT,
    title VARCHAR(255) NOT NULL,
    content LONGTEXT NOT NULL,
    tags JSON,
    is_important BOOLEAN DEFAULT FALSE,
    last_revised TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_subject_id (subject_id),
    INDEX idx_topic_id (topic_id),
    FULLTEXT idx_content (title, content)
);

-- Highlights Table (for important points from notes)
CREATE TABLE highlights (
    id INT AUTO_INCREMENT PRIMARY KEY,
    note_id INT NOT NULL,
    user_id INT NOT NULL,
    text TEXT NOT NULL,
    color VARCHAR(7) DEFAULT '#FCD34D',
    position INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_note_id (note_id),
    INDEX idx_user_id (user_id)
);

-- Study Sessions Table
CREATE TABLE study_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    subject_id INT,
    topic_id INT,
    session_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    duration_minutes INT,
    notes TEXT,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_session_date (session_date)
);

-- Study Goals Table
CREATE TABLE study_goals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    goal_type ENUM('daily', 'weekly', 'monthly') NOT NULL,
    target_hours DECIMAL(5,2),
    target_topics INT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
);

-- Quizzes Table
CREATE TABLE quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    subject_id INT,
    topic_id INT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    time_limit_minutes INT,
    passing_score INT DEFAULT 60,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_subject_id (subject_id)
);

-- Questions Table
CREATE TABLE questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    question_text TEXT NOT NULL,
    option_a VARCHAR(500) NOT NULL,
    option_b VARCHAR(500) NOT NULL,
    option_c VARCHAR(500) NOT NULL,
    option_d VARCHAR(500) NOT NULL,
    correct_option ENUM('A', 'B', 'C', 'D') NOT NULL,
    explanation TEXT,
    difficulty ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    INDEX idx_quiz_id (quiz_id)
);

-- Quiz Attempts Table
CREATE TABLE quiz_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    quiz_id INT NOT NULL,
    score DECIMAL(5,2) NOT NULL,
    total_questions INT NOT NULL,
    correct_answers INT NOT NULL,
    time_taken_minutes INT,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_quiz_id (quiz_id)
);

-- User Answers Table
CREATE TABLE user_answers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    attempt_id INT NOT NULL,
    question_id INT NOT NULL,
    selected_option ENUM('A', 'B', 'C', 'D') NOT NULL,
    is_correct BOOLEAN NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    INDEX idx_attempt_id (attempt_id)
);

-- Flashcards Table
CREATE TABLE flashcards (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    subject_id INT,
    topic_id INT,
    front_text TEXT NOT NULL,
    back_text TEXT NOT NULL,
    difficulty ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
    next_review DATE,
    review_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_next_review (next_review)
);

-- Revision Reminders Table (Spaced Repetition)
CREATE TABLE revision_reminders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    note_id INT,
    flashcard_id INT,
    reminder_date DATE NOT NULL,
    reminder_time TIME,
    status ENUM('pending', 'completed', 'skipped') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
    FOREIGN KEY (flashcard_id) REFERENCES flashcards(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_reminder_date (reminder_date)
);

-- Important Dates Table
CREATE TABLE important_dates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    event_type ENUM('exam', 'deadline', 'milestone', 'other') DEFAULT 'other',
    reminder_days_before INT DEFAULT 7,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_event_date (event_date)
);

-- User Preferences Table
CREATE TABLE user_preferences (
    user_id INT PRIMARY KEY,
    theme ENUM('light', 'dark', 'auto') DEFAULT 'light',
    default_study_hours INT DEFAULT 2,
    reminder_notifications BOOLEAN DEFAULT TRUE,
    email_notifications BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
-- SAMPLE DATA FOR TESTING
-- ============================================================

-- Insert Sample User (Password: password123)
INSERT INTO users (email, password_hash, full_name, target_exam, exam_date) VALUES
('demo@example.com', '$2b$10$rBV2xw3VXvEhj3LWlGF3duYWXv0FD9FKQxpR8h7KkPqJYPLxH9Z1y', 'Demo User', 'UPSC Civil Services', '2026-06-15');

SET @user_id = LAST_INSERT_ID();

-- Insert Sample Subjects
INSERT INTO subjects (user_id, name, description, color) VALUES
(@user_id, 'General Studies', 'History, Geography, Polity, Economy', '#3B82F6'),
(@user_id, 'Current Affairs', 'National and International Events', '#10B981'),
(@user_id, 'Ethics', 'Ethics, Integrity, and Aptitude', '#8B5CF6'),
(@user_id, 'Optional Subject', 'Public Administration', '#F59E0B');

SET @gs_id = (SELECT id FROM subjects WHERE user_id = @user_id AND name = 'General Studies');
SET @ca_id = (SELECT id FROM subjects WHERE user_id = @user_id AND name = 'Current Affairs');

-- Insert Sample Topics
INSERT INTO topics (subject_id, user_id, name, description) VALUES
(@gs_id, @user_id, 'Indian Constitution', 'Fundamental Rights, DPSP, Amendment Procedure'),
(@gs_id, @user_id, 'Indian Economy', 'Economic Planning, Fiscal Policy, Budget'),
(@ca_id, @user_id, 'January 2026 Events', 'Important national and international news');

SET @topic1_id = (SELECT id FROM topics WHERE user_id = @user_id AND name = 'Indian Constitution');

-- Insert Sample Notes
INSERT INTO notes (user_id, subject_id, topic_id, title, content, tags, is_important) VALUES
(@user_id, @gs_id, @topic1_id, 'Fundamental Rights - Overview', 
'<h2>Fundamental Rights (Articles 12-35)</h2><p><strong>Six Categories:</strong></p><ol><li>Right to Equality (14-18)</li><li>Right to Freedom (19-22)</li><li>Right against Exploitation (23-24)</li><li>Right to Freedom of Religion (25-28)</li><li>Cultural and Educational Rights (29-30)</li><li>Right to Constitutional Remedies (32)</li></ol><p><em>Article 32 is the "Heart and Soul" of the Constitution - Dr. B.R. Ambedkar</em></p>',
'["constitution", "fundamental-rights", "important"]', TRUE);

-- Insert Sample Quiz
INSERT INTO quizzes (user_id, subject_id, topic_id, title, description, time_limit_minutes) VALUES
(@user_id, @gs_id, @topic1_id, 'Indian Constitution - Basics', 'Test your knowledge of fundamental rights', 15);

SET @quiz_id = LAST_INSERT_ID();

-- Insert Sample Questions
INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(@quiz_id, 'Which Article is known as the "Heart and Soul" of the Indian Constitution?', 
'Article 21', 'Article 32', 'Article 14', 'Article 19', 'B', 
'Article 32 (Right to Constitutional Remedies) is called the Heart and Soul of the Constitution by Dr. B.R. Ambedkar'),
(@quiz_id, 'Right to Equality is guaranteed under which Articles?', 
'Articles 14-18', 'Articles 19-22', 'Articles 23-24', 'Articles 25-28', 'A', 
'Right to Equality is covered under Articles 14 to 18'),
(@quiz_id, 'Which fundamental right was removed by the 44th Amendment?', 
'Right to Freedom', 'Right to Property', 'Right to Education', 'Right to Privacy', 'B', 
'Right to Property was removed from Fundamental Rights by 44th Amendment in 1978');

-- Insert Sample Flashcards
INSERT INTO flashcards (user_id, subject_id, topic_id, front_text, back_text, next_review) VALUES
(@user_id, @gs_id, @topic1_id, 'What is Article 14?', 'Equality before law and equal protection of laws', DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY)),
(@user_id, @gs_id, @topic1_id, 'What is Article 21?', 'Right to Life and Personal Liberty', DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY)),
(@user_id, @gs_id, @topic1_id, 'What is Article 32?', 'Right to Constitutional Remedies - Heart and Soul of Constitution', DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY));

-- Insert User Preferences
INSERT INTO user_preferences (user_id, theme, default_study_hours) VALUES
(@user_id, 'light', 3);

-- Insert Study Goal
INSERT INTO study_goals (user_id, goal_type, target_hours, target_topics, start_date, end_date) VALUES
(@user_id, 'weekly', 20.00, 5, CURRENT_DATE, DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY));
