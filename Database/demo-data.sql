-- CampusConnect demo data for the five dummy faculty and five dummy students.
-- Safe to run repeatedly: unique records use INSERT IGNORE or a NOT EXISTS guard.
USE campusconnect_erp_db;

SET @password_hash = '$2a$10$GEkXJ/K5suICLTmCXIhgOugDaomB9UDy2N/3gScU7wfEgcJbZjiFC';

INSERT IGNORE INTO users (username, email, password, first_name, last_name, role_id) VALUES
('faculty_dummy_1', 'faculty.dummy1@campus.edu', @password_hash, 'Aarav', 'Sharma', 2),
('faculty_dummy_2', 'faculty.dummy2@campus.edu', @password_hash, 'Diya', 'Patel', 2),
('faculty_dummy_3', 'faculty.dummy3@campus.edu', @password_hash, 'Rohan', 'Mehta', 2),
('faculty_dummy_4', 'faculty.dummy4@campus.edu', @password_hash, 'Ananya', 'Iyer', 2),
('faculty_dummy_5', 'faculty.dummy5@campus.edu', @password_hash, 'Vikram', 'Nair', 2),
('student_dummy_1', 'student.dummy1@campus.edu', @password_hash, 'Ishaan', 'Verma', 3),
('student_dummy_2', 'student.dummy2@campus.edu', @password_hash, 'Meera', 'Joshi', 3),
('student_dummy_3', 'student.dummy3@campus.edu', @password_hash, 'Kabir', 'Singh', 3),
('student_dummy_4', 'student.dummy4@campus.edu', @password_hash, 'Sara', 'Khan', 3),
('student_dummy_5', 'student.dummy5@campus.edu', @password_hash, 'Arjun', 'Reddy', 3);

INSERT IGNORE INTO branches (code, name) VALUES ('CSE', 'Computer Science and Engineering');
INSERT IGNORE INTO semesters (semester_number, name) VALUES (1, 'Semester 1');

INSERT IGNORE INTO subjects (code, name, credits) VALUES
('CS102', 'Data Structures', 4),
('CS103', 'Database Management Systems', 4),
('CS104', 'Computer Networks', 3),
('CS105', 'Web Development', 3),
('CS106', 'Software Engineering', 3);

INSERT IGNORE INTO branch_subjects (branch_id, semester_id, subject_id)
SELECT b.id, s.id, sub.id FROM branches b CROSS JOIN semesters s CROSS JOIN subjects sub
WHERE b.code = 'CSE' AND s.semester_number = 1 AND sub.code IN ('CS102','CS103','CS104','CS105','CS106');

INSERT IGNORE INTO faculty (user_id, employee_id, branch_id)
SELECT u.id, x.employee_id, b.id
FROM (SELECT 'faculty_dummy_1' username, 'F-DUMMY-001' employee_id UNION ALL
      SELECT 'faculty_dummy_2', 'F-DUMMY-002' UNION ALL
      SELECT 'faculty_dummy_3', 'F-DUMMY-003' UNION ALL
      SELECT 'faculty_dummy_4', 'F-DUMMY-004' UNION ALL
      SELECT 'faculty_dummy_5', 'F-DUMMY-005') x
JOIN users u ON u.username = x.username CROSS JOIN branches b
WHERE b.code = 'CSE';

INSERT IGNORE INTO students (user_id, roll_number, branch_id, current_semester_id)
SELECT u.id, x.roll_number, b.id, s.id
FROM (SELECT 'student_dummy_1' username, 'CSE2026002' roll_number UNION ALL
      SELECT 'student_dummy_2', 'CSE2026003' UNION ALL
      SELECT 'student_dummy_3', 'CSE2026004' UNION ALL
      SELECT 'student_dummy_4', 'CSE2026005' UNION ALL
      SELECT 'student_dummy_5', 'CSE2026006') x
JOIN users u ON u.username = x.username CROSS JOIN branches b CROSS JOIN semesters s
WHERE b.code = 'CSE' AND s.semester_number = 1;

INSERT IGNORE INTO faculty_subjects (faculty_id, subject_id, branch_id, semester_id)
SELECT f.id, sub.id, b.id, s.id FROM faculty f JOIN users u ON u.id = f.user_id
CROSS JOIN subjects sub CROSS JOIN branches b CROSS JOIN semesters s
WHERE u.username = 'faculty_dummy_1' AND sub.code = 'CS102' AND b.code = 'CSE' AND s.semester_number = 1;
INSERT IGNORE INTO faculty_subjects (faculty_id, subject_id, branch_id, semester_id)
SELECT f.id, sub.id, b.id, s.id FROM faculty f JOIN users u ON u.id = f.user_id
CROSS JOIN subjects sub CROSS JOIN branches b CROSS JOIN semesters s
WHERE u.username = 'faculty_dummy_2' AND sub.code = 'CS103' AND b.code = 'CSE' AND s.semester_number = 1;
INSERT IGNORE INTO faculty_subjects (faculty_id, subject_id, branch_id, semester_id)
SELECT f.id, sub.id, b.id, s.id FROM faculty f JOIN users u ON u.id = f.user_id
CROSS JOIN subjects sub CROSS JOIN branches b CROSS JOIN semesters s
WHERE u.username = 'faculty_dummy_3' AND sub.code = 'CS104' AND b.code = 'CSE' AND s.semester_number = 1;
INSERT IGNORE INTO faculty_subjects (faculty_id, subject_id, branch_id, semester_id)
SELECT f.id, sub.id, b.id, s.id FROM faculty f JOIN users u ON u.id = f.user_id
CROSS JOIN subjects sub CROSS JOIN branches b CROSS JOIN semesters s
WHERE u.username = 'faculty_dummy_4' AND sub.code = 'CS105' AND b.code = 'CSE' AND s.semester_number = 1;
INSERT IGNORE INTO faculty_subjects (faculty_id, subject_id, branch_id, semester_id)
SELECT f.id, sub.id, b.id, s.id FROM faculty f JOIN users u ON u.id = f.user_id
CROSS JOIN subjects sub CROSS JOIN branches b CROSS JOIN semesters s
WHERE u.username = 'faculty_dummy_5' AND sub.code = 'CS106' AND b.code = 'CSE' AND s.semester_number = 1;

INSERT INTO notes (title, description, subject_id, file_path, uploaded_by_faculty_id)
SELECT x.title, x.description, sub.id, x.file_path, f.id
FROM (
  SELECT 'Data Structures Quick Reference' title, 'Arrays, linked lists, stacks, queues, and complexity overview.' description, 'CS102' code, 'uploads/notes/demo-data-structures.md' file_path, 'faculty_dummy_1' username
  UNION ALL SELECT 'DBMS SQL Revision Notes', 'Normalization, SQL joins, indexes, and transactions for revision.', 'CS103', 'uploads/notes/demo-dbms.md', 'faculty_dummy_2'
  UNION ALL SELECT 'Computer Networks Study Guide', 'OSI model, TCP/IP, routing, and common network protocols.', 'CS104', 'uploads/notes/demo-networks.md', 'faculty_dummy_3'
  UNION ALL SELECT 'Web Development Lab Notes', 'HTML, CSS, JavaScript, REST APIs, and frontend integration basics.', 'CS105', 'uploads/notes/demo-web-development.md', 'faculty_dummy_4'
  UNION ALL SELECT 'Software Engineering Essentials', 'SDLC models, requirements, testing, and agile development practices.', 'CS106', 'uploads/notes/demo-software-engineering.md', 'faculty_dummy_5'
) x
JOIN subjects sub ON sub.code = x.code
JOIN users u ON u.username = x.username
JOIN faculty f ON f.user_id = u.id
WHERE NOT EXISTS (SELECT 1 FROM notes n WHERE n.title = x.title AND n.uploaded_by_faculty_id = f.id);

INSERT INTO assignments (title, description, subject_id, faculty_id, due_date, max_marks)
SELECT x.title, x.description, sub.id, f.id, x.due_date, x.max_marks
FROM (
  SELECT 'Data Structures Practice Set' title, 'Implement and analyze a stack and queue.' description, 'CS102' code, 'faculty_dummy_1' username, '2026-09-10 23:59:00' due_date, 50 max_marks
  UNION ALL SELECT 'SQL Schema Design', 'Create a normalized schema for a library system.', 'CS103', 'faculty_dummy_2', '2026-09-12 23:59:00', 50
  UNION ALL SELECT 'Network Protocol Report', 'Compare TCP and UDP with practical examples.', 'CS104', 'faculty_dummy_3', '2026-09-15 23:59:00', 40
  UNION ALL SELECT 'Responsive Web Page', 'Build a responsive profile page using semantic HTML and CSS.', 'CS105', 'faculty_dummy_4', '2026-09-18 23:59:00', 60
  UNION ALL SELECT 'Agile Project Plan', 'Prepare a sprint plan and test strategy for a small application.', 'CS106', 'faculty_dummy_5', '2026-09-20 23:59:00', 50
) x
JOIN subjects sub ON sub.code = x.code
JOIN users u ON u.username = x.username
JOIN faculty f ON f.user_id = u.id
WHERE NOT EXISTS (SELECT 1 FROM assignments a WHERE a.title = x.title AND a.faculty_id = f.id);

INSERT INTO assignments (title, description, subject_id, faculty_id, due_date, max_marks)
SELECT 'Programming Fundamentals Lab', 'Practice variables, control flow, functions, and basic problem solving.', sub.id, f.id, '2026-09-08 23:59:00', 50
FROM subjects sub JOIN users u ON u.username = 'faculty1' JOIN faculty f ON f.user_id = u.id
WHERE sub.code = 'CS101'
  AND NOT EXISTS (SELECT 1 FROM assignments a WHERE a.title = 'Programming Fundamentals Lab' AND a.faculty_id = f.id);

INSERT INTO notes (title, description, subject_id, file_path, uploaded_by_faculty_id)
SELECT 'Programming Fundamentals Starter Notes', 'Variables, control flow, functions, and debugging basics for beginners.', sub.id, 'uploads/notes/faculty1-programming-fundamentals.md', f.id
FROM subjects sub JOIN users u ON u.username = 'faculty1' JOIN faculty f ON f.user_id = u.id
WHERE sub.code = 'CS101'
  AND NOT EXISTS (SELECT 1 FROM notes n WHERE n.title = 'Programming Fundamentals Starter Notes' AND n.uploaded_by_faculty_id = f.id);

INSERT INTO notices (title, content, target_audience, created_by_user_id)
SELECT x.title, x.content, x.target_audience, admin.id
FROM (
  SELECT 'Welcome to the New Semester' title, 'Classes, study materials, and assignments are now available in CampusConnect.' content, 'ALL' target_audience
  UNION ALL SELECT 'Student Assignment Reminder', 'Please review your subject assignments and submit work before the due dates.' , 'STUDENT'
  UNION ALL SELECT 'Faculty Content Update', 'Faculty members can now publish notes and create assignments directly from the dashboard.', 'FACULTY'
) x
CROSS JOIN users admin
WHERE admin.username = 'admin'
  AND NOT EXISTS (SELECT 1 FROM notices n WHERE n.title = x.title);

SELECT 'Demo data loaded' AS status;
SELECT COUNT(*) AS dummy_faculty FROM faculty f JOIN users u ON u.id = f.user_id WHERE u.username LIKE 'faculty_dummy_%';
SELECT COUNT(*) AS dummy_students FROM students s JOIN users u ON u.id = s.user_id WHERE u.username LIKE 'student_dummy_%';
SELECT COUNT(*) AS demo_subjects FROM subjects WHERE code IN ('CS102','CS103','CS104','CS105','CS106');
SELECT COUNT(*) AS demo_notes FROM notes WHERE title IN ('Data Structures Quick Reference','DBMS SQL Revision Notes','Computer Networks Study Guide','Web Development Lab Notes','Software Engineering Essentials');
SELECT COUNT(*) AS demo_notices FROM notices WHERE title IN ('Welcome to the New Semester','Student Assignment Reminder','Faculty Content Update');
