-- KSITM seed data (passwords hashed with pgcrypto bcrypt — same as Node bcrypt)
-- Default passwords: Lecturer@123, Academic@123, Admin@123

INSERT INTO users (name, email, password, role) VALUES
('Dr. Amina Bello', 'lecturer@ksitm.edu', crypt('Lecturer@123', gen_salt('bf')), 'lecturer'),
('Prof. Ibrahim Danladi', 'academic@ksitm.edu', crypt('Academic@123', gen_salt('bf')), 'academic_admin'),
('System Administrator', 'sysadmin@ksitm.edu', crypt('Admin@123', gen_salt('bf')), 'system_admin');

INSERT INTO students (fullname, matric_no, gender, program, department) VALUES
('Fatima Yusuf', 'KSITM/2023/001', 'female', 'Computer Science', 'ICT'),
('Musa Garba', 'KSITM/2023/002', 'male', 'Computer Science', 'ICT'),
('Zainab Aliyu', 'KSITM/2023/003', 'female', 'Software Engineering', 'ICT'),
('Emmanuel Okon', 'KSITM/2023/004', 'male', 'Computer Science', 'ICT'),
('Grace Eze', 'KSITM/2023/005', 'female', 'Information Systems', 'ICT'),
('Tunde Adeyemi', 'KSITM/2022/010', 'male', 'Computer Science', 'ICT'),
('Halima Sule', 'KSITM/2022/011', 'female', 'Software Engineering', 'ICT'),
('James Okafor', 'KSITM/2022/012', 'male', 'Computer Science', 'ICT');

INSERT INTO attendance (student_id, date, status) VALUES
(1, CURRENT_DATE - 7, 'present'),
(1, CURRENT_DATE - 5, 'present'),
(1, CURRENT_DATE - 3, 'absent'),
(2, CURRENT_DATE - 7, 'present'),
(2, CURRENT_DATE - 5, 'present'),
(3, CURRENT_DATE - 7, 'late'),
(3, CURRENT_DATE - 5, 'present'),
(4, CURRENT_DATE - 7, 'absent'),
(4, CURRENT_DATE - 5, 'absent'),
(5, CURRENT_DATE - 7, 'present'),
(6, CURRENT_DATE - 7, 'present'),
(7, CURRENT_DATE - 5, 'present'),
(8, CURRENT_DATE - 3, 'absent');

INSERT INTO ca_scores (student_id, course, score) VALUES
(1, 'CSC301', 78.5),
(1, 'CSC302', 82.0),
(2, 'CSC301', 45.0),
(2, 'CSC302', 38.0),
(3, 'CSC301', 88.0),
(3, 'SWE201', 90.0),
(4, 'CSC301', 52.0),
(4, 'CSC302', 48.0),
(5, 'INF201', 76.0),
(6, 'CSC301', 35.0),
(6, 'CSC302', 40.0),
(7, 'SWE201', 72.0),
(8, 'CSC301', 28.0);

INSERT INTO exam_results (student_id, course, score, grade) VALUES
(1, 'CSC301', 80.0, 'A'),
(1, 'CSC302', 79.0, 'A'),
(2, 'CSC301', 42.0, 'E'),
(2, 'CSC302', 36.0, 'F'),
(3, 'CSC301', 85.0, 'A'),
(4, 'CSC301', 50.0, 'C'),
(5, 'INF201', 74.0, 'B'),
(6, 'CSC301', 33.0, 'F'),
(7, 'SWE201', 70.0, 'B'),
(8, 'CSC301', 25.0, 'F');

INSERT INTO ai_predictions (student_id, risk_score, label, created_at) VALUES
(2, 0.72, 'HIGH-RISK', NOW() - INTERVAL '2 days'),
(4, 0.58, 'AT-RISK', NOW() - INTERVAL '1 day'),
(6, 0.81, 'HIGH-RISK', NOW() - INTERVAL '3 hours'),
(8, 0.91, 'HIGH-RISK', NOW() - INTERVAL '1 hour');

INSERT INTO system_logs (user_id, action, ip) VALUES
(3, 'LOGIN_SUCCESS', '127.0.0.1'),
(1, 'LOGIN_SUCCESS', '127.0.0.1'),
(2, 'VIEW_REPORTS', '127.0.0.1');
