-- Insert demo user (password: demo123)
-- Note: In production, use proper password hashing
INSERT OR REPLACE INTO users (id, email, password, full_name) VALUES 
  (1, 'demo@student.com', 'demo123', 'Demo Student');

-- Insert demo user settings
INSERT OR IGNORE INTO user_settings (user_id, daily_study_hours, notifications_enabled) VALUES 
  (1, 6.0, 1);

-- Insert demo subjects
INSERT OR IGNORE INTO subjects (user_id, name, exam_date, difficulty_level, total_topics, completed_topics, priority_score) VALUES 
  (1, 'Mathematics', date('now', '+30 days'), 'hard', 15, 5, 90),
  (1, 'Physics', date('now', '+25 days'), 'hard', 12, 3, 95),
  (1, 'Chemistry', date('now', '+35 days'), 'medium', 10, 4, 70),
  (1, 'English Literature', date('now', '+40 days'), 'easy', 8, 6, 50),
  (1, 'Computer Science', date('now', '+28 days'), 'medium', 14, 7, 80);

-- Insert demo study plans for next 7 days
INSERT OR IGNORE INTO study_plans (user_id, subject_id, study_date, planned_hours, status) VALUES
  -- Day 1
  (1, 2, date('now', '+1 day'), 2.5, 'pending'),
  (1, 1, date('now', '+1 day'), 2.0, 'pending'),
  -- Day 2
  (1, 5, date('now', '+2 days'), 2.5, 'pending'),
  (1, 2, date('now', '+2 days'), 1.5, 'pending'),
  -- Day 3
  (1, 1, date('now', '+3 days'), 2.5, 'pending'),
  (1, 3, date('now', '+3 days'), 1.5, 'pending'),
  -- Day 4
  (1, 2, date('now', '+4 days'), 2.0, 'pending'),
  (1, 5, date('now', '+4 days'), 2.0, 'pending');
