-- One-time migration from campusconnect_db to campusconnect_erp_db.
-- This script preserves existing IDs and removes duplicate legacy faculty
-- subject rows. It uses the verified legacy data relationship: all existing
-- semester/student/faculty records belong to branch 1.

INSERT IGNORE INTO campusconnect_erp_db.roles (id, name)
SELECT id, name FROM campusconnect_db.roles;

INSERT IGNORE INTO campusconnect_erp_db.users (id, username, email, password, role_id, active, created_at)
SELECT id, username, email, password, role_id, TRUE, created_at
FROM campusconnect_db.users;

INSERT IGNORE INTO campusconnect_erp_db.branches (id, code, name, active, created_at)
SELECT id, code, name, TRUE, COALESCE((SELECT MIN(created_at) FROM campusconnect_db.users), CURRENT_TIMESTAMP)
FROM campusconnect_db.branches;

INSERT IGNORE INTO campusconnect_erp_db.semesters (id, branch_id, semester_number, name, active)
SELECT id, 1, semester_number, name, TRUE FROM campusconnect_db.semesters;

INSERT IGNORE INTO campusconnect_erp_db.subjects (id, code, name, credits, active)
SELECT id, code, name, COALESCE(credits, 3), TRUE FROM campusconnect_db.subjects;

INSERT IGNORE INTO campusconnect_erp_db.students (id, user_id, roll_number, branch_id, current_semester_id, active)
SELECT id, user_id, roll_number, branch_id, current_semester_id, TRUE FROM campusconnect_db.students;

INSERT IGNORE INTO campusconnect_erp_db.faculty (id, user_id, employee_id, branch_id, active)
SELECT id, user_id, employee_id, branch_id, TRUE FROM campusconnect_db.faculty;

INSERT IGNORE INTO campusconnect_erp_db.branch_subjects (branch_id, semester_id, subject_id)
SELECT DISTINCT branch_id, semester_id, subject_id FROM campusconnect_db.faculty_subjects;

INSERT IGNORE INTO campusconnect_erp_db.faculty_subjects (faculty_id, subject_id, branch_id, semester_id)
SELECT DISTINCT faculty_id, subject_id, branch_id, semester_id FROM campusconnect_db.faculty_subjects;

INSERT IGNORE INTO campusconnect_erp_db.notes (id, title, description, subject_id, file_path, uploaded_by_faculty_id, created_at)
SELECT id, title, description, subject_id, file_path, uploaded_by_faculty_id, created_at FROM campusconnect_db.notes;

INSERT IGNORE INTO campusconnect_erp_db.assignments (id, title, description, subject_id, faculty_id, due_date, max_marks, file_path, created_at)
SELECT id, title, description, subject_id, faculty_id, due_date, max_marks, file_path, created_at FROM campusconnect_db.assignments;

INSERT IGNORE INTO campusconnect_erp_db.assignment_submissions (id, assignment_id, student_id, submission_date, file_path, marks_obtained, feedback, status)
SELECT id, assignment_id, student_id, submission_date, file_path, marks_obtained, feedback,
       CASE WHEN marks_obtained IS NULL THEN 'SUBMITTED' ELSE 'REVIEWED' END
FROM campusconnect_db.assignment_submissions;

INSERT IGNORE INTO campusconnect_erp_db.notices (id, title, content, target_audience, created_by_user_id, created_at)
SELECT id, title, content, target_audience, created_by_user_id, created_at FROM campusconnect_db.notices;
