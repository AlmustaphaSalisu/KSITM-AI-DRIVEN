-- Demo users (pgcrypto bcrypt — compatible with Node bcrypt.verify)
INSERT INTO users (name, email, password, role) VALUES
('Dr. Amina Bello', 'lecturer@ksitm.edu', crypt('Lecturer@123', gen_salt('bf')), 'lecturer'),
('Prof. Ibrahim Danladi', 'academic@ksitm.edu', crypt('Academic@123', gen_salt('bf')), 'academic_admin'),
('System Administrator', 'sysadmin@ksitm.edu', crypt('Admin@123', gen_salt('bf')), 'system_admin')
ON CONFLICT (email) DO NOTHING;

INSERT INTO students (fullname, matric_no, gender, program, department) VALUES
('Fatima Yusuf', 'KSITM/2023/001', 'female', 'Computer Science', 'ICT'),
('Musa Garba', 'KSITM/2023/002', 'male', 'Computer Science', 'ICT'),
('Zainab Aliyu', 'KSITM/2023/003', 'female', 'Software Engineering', 'ICT'),
('Emmanuel Okon', 'KSITM/2023/004', 'male', 'Computer Science', 'ICT'),
('Grace Eze', 'KSITM/2023/005', 'female', 'Information Systems', 'ICT'),
('Tunde Adeyemi', 'KSITM/2022/010', 'male', 'Computer Science', 'ICT'),
('Halima Sule', 'KSITM/2022/011', 'female', 'Software Engineering', 'ICT'),
('James Okafor', 'KSITM/2022/012', 'male', 'Computer Science', 'ICT')
ON CONFLICT (matric_no) DO NOTHING;

INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 7, 'present' FROM students WHERE matric_no = 'KSITM/2023/001'
ON CONFLICT (student_id, date) DO NOTHING;
INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 5, 'present' FROM students WHERE matric_no = 'KSITM/2023/001'
ON CONFLICT (student_id, date) DO NOTHING;
INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 3, 'absent' FROM students WHERE matric_no = 'KSITM/2023/001'
ON CONFLICT (student_id, date) DO NOTHING;

INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 7, 'present' FROM students WHERE matric_no = 'KSITM/2023/002'
ON CONFLICT (student_id, date) DO NOTHING;
INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 5, 'present' FROM students WHERE matric_no = 'KSITM/2023/002'
ON CONFLICT (student_id, date) DO NOTHING;

INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 7, 'late' FROM students WHERE matric_no = 'KSITM/2023/003'
ON CONFLICT (student_id, date) DO NOTHING;
INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 5, 'present' FROM students WHERE matric_no = 'KSITM/2023/003'
ON CONFLICT (student_id, date) DO NOTHING;

INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 7, 'absent' FROM students WHERE matric_no = 'KSITM/2023/004'
ON CONFLICT (student_id, date) DO NOTHING;
INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 5, 'absent' FROM students WHERE matric_no = 'KSITM/2023/004'
ON CONFLICT (student_id, date) DO NOTHING;

INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 7, 'present' FROM students WHERE matric_no = 'KSITM/2023/005'
ON CONFLICT (student_id, date) DO NOTHING;
INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 7, 'present' FROM students WHERE matric_no = 'KSITM/2022/010'
ON CONFLICT (student_id, date) DO NOTHING;
INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 5, 'present' FROM students WHERE matric_no = 'KSITM/2022/011'
ON CONFLICT (student_id, date) DO NOTHING;
INSERT INTO attendance (student_id, date, status)
SELECT id, CURRENT_DATE - 3, 'absent' FROM students WHERE matric_no = 'KSITM/2022/012'
ON CONFLICT (student_id, date) DO NOTHING;

INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'CSC301', 78.5 FROM students WHERE matric_no = 'KSITM/2023/001';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'CSC302', 82.0 FROM students WHERE matric_no = 'KSITM/2023/001';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'CSC301', 45.0 FROM students WHERE matric_no = 'KSITM/2023/002';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'CSC302', 38.0 FROM students WHERE matric_no = 'KSITM/2023/002';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'CSC301', 88.0 FROM students WHERE matric_no = 'KSITM/2023/003';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'SWE201', 90.0 FROM students WHERE matric_no = 'KSITM/2023/003';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'CSC301', 52.0 FROM students WHERE matric_no = 'KSITM/2023/004';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'CSC302', 48.0 FROM students WHERE matric_no = 'KSITM/2023/004';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'INF201', 76.0 FROM students WHERE matric_no = 'KSITM/2023/005';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'CSC301', 35.0 FROM students WHERE matric_no = 'KSITM/2022/010';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'CSC302', 40.0 FROM students WHERE matric_no = 'KSITM/2022/010';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'SWE201', 72.0 FROM students WHERE matric_no = 'KSITM/2022/011';
INSERT INTO ca_scores (student_id, course, score)
SELECT id, 'CSC301', 28.0 FROM students WHERE matric_no = 'KSITM/2022/012';

INSERT INTO exam_results (student_id, course, score, grade)
SELECT id, 'CSC301', 80.0, 'A' FROM students WHERE matric_no = 'KSITM/2023/001';
INSERT INTO exam_results (student_id, course, score, grade)
SELECT id, 'CSC302', 79.0, 'A' FROM students WHERE matric_no = 'KSITM/2023/001';
INSERT INTO exam_results (student_id, course, score, grade)
SELECT id, 'CSC301', 42.0, 'E' FROM students WHERE matric_no = 'KSITM/2023/002';
INSERT INTO exam_results (student_id, course, score, grade)
SELECT id, 'CSC302', 36.0, 'F' FROM students WHERE matric_no = 'KSITM/2023/002';
INSERT INTO exam_results (student_id, course, score, grade)
SELECT id, 'CSC301', 85.0, 'A' FROM students WHERE matric_no = 'KSITM/2023/003';
INSERT INTO exam_results (student_id, course, score, grade)
SELECT id, 'CSC301', 50.0, 'C' FROM students WHERE matric_no = 'KSITM/2023/004';
INSERT INTO exam_results (student_id, course, score, grade)
SELECT id, 'INF201', 74.0, 'B' FROM students WHERE matric_no = 'KSITM/2023/005';
INSERT INTO exam_results (student_id, course, score, grade)
SELECT id, 'CSC301', 33.0, 'F' FROM students WHERE matric_no = 'KSITM/2022/010';
INSERT INTO exam_results (student_id, course, score, grade)
SELECT id, 'SWE201', 70.0, 'B' FROM students WHERE matric_no = 'KSITM/2022/011';
INSERT INTO exam_results (student_id, course, score, grade)
SELECT id, 'CSC301', 25.0, 'F' FROM students WHERE matric_no = 'KSITM/2022/012';

INSERT INTO ai_predictions (student_id, risk_score, label, created_at)
SELECT id, 0.72, 'HIGH-RISK', NOW() - INTERVAL '2 days' FROM students WHERE matric_no = 'KSITM/2023/002';
INSERT INTO ai_predictions (student_id, risk_score, label, created_at)
SELECT id, 0.58, 'AT-RISK', NOW() - INTERVAL '1 day' FROM students WHERE matric_no = 'KSITM/2023/004';
INSERT INTO ai_predictions (student_id, risk_score, label, created_at)
SELECT id, 0.81, 'HIGH-RISK', NOW() - INTERVAL '3 hours' FROM students WHERE matric_no = 'KSITM/2022/010';
INSERT INTO ai_predictions (student_id, risk_score, label, created_at)
SELECT id, 0.91, 'HIGH-RISK', NOW() - INTERVAL '1 hour' FROM students WHERE matric_no = 'KSITM/2022/012';

INSERT INTO system_logs (user_id, action, ip)
SELECT id, 'LOGIN_SUCCESS', '127.0.0.1' FROM users WHERE email = 'sysadmin@ksitm.edu' LIMIT 1;
INSERT INTO system_logs (user_id, action, ip)
SELECT id, 'LOGIN_SUCCESS', '127.0.0.1' FROM users WHERE email = 'lecturer@ksitm.edu' LIMIT 1;
INSERT INTO system_logs (user_id, action, ip)
SELECT id, 'VIEW_REPORTS', '127.0.0.1' FROM users WHERE email = 'academic@ksitm.edu' LIMIT 1;
