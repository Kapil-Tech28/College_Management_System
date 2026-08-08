-- CampusConnect normalized MySQL schema
-- Requires MySQL 8.0.16+ for enforced CHECK constraints.
-- Apply to a fresh database, or migrate existing rows after assigning every
-- existing semester to its correct branch before enforcing semesters.branch_id.

CREATE DATABASE IF NOT EXISTS campusconnect_erp_db;
USE campusconnect_erp_db;

CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    password VARCHAR(255) NOT NULL,
    role_id BIGINT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id),
    CONSTRAINT chk_users_username CHECK (CHAR_LENGTH(TRIM(username)) >= 3)
);

INSERT IGNORE INTO roles (id, name) VALUES
(1, 'ROLE_ADMIN'), (2, 'ROLE_FACULTY'), (3, 'ROLE_STUDENT');

-- Local development accounts; password for all three is: password
INSERT IGNORE INTO users (username, email, password, role_id) VALUES
('admin', 'admin@campus.edu', '$2a$10$GEkXJ/K5suICLTmCXIhgOugDaomB9UDy2N/3gScU7wfEgcJbZjiFC', 1),
('faculty1', 'faculty1@campus.edu', '$2a$10$GEkXJ/K5suICLTmCXIhgOugDaomB9UDy2N/3gScU7wfEgcJbZjiFC', 2),
('student1', 'student1@campus.edu', '$2a$10$GEkXJ/K5suICLTmCXIhgOugDaomB9UDy2N/3gScU7wfEgcJbZjiFC', 3);

CREATE TABLE IF NOT EXISTS branches (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_branches_code CHECK (CHAR_LENGTH(TRIM(code)) >= 2)
);

CREATE TABLE IF NOT EXISTS semesters (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    semester_number INT NOT NULL UNIQUE,
    name VARCHAR(50) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_semester_number CHECK (semester_number BETWEEN 1 AND 20)
);

CREATE TABLE IF NOT EXISTS subjects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    credits INT NOT NULL DEFAULT 3,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_subject_credits CHECK (credits BETWEEN 1 AND 12)
);

CREATE TABLE IF NOT EXISTS branch_subjects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    branch_id BIGINT NOT NULL,
    semester_id BIGINT NOT NULL,
    subject_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_branch_semester_subject UNIQUE (branch_id, semester_id, subject_id),
    CONSTRAINT fk_bs_branch FOREIGN KEY (branch_id) REFERENCES branches(id),
    CONSTRAINT fk_bs_semester FOREIGN KEY (semester_id) REFERENCES semesters(id),
    CONSTRAINT fk_bs_subject FOREIGN KEY (subject_id) REFERENCES subjects(id)
);

CREATE TABLE IF NOT EXISTS students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    roll_number VARCHAR(50) NOT NULL UNIQUE,
    branch_id BIGINT NOT NULL,
    current_semester_id BIGINT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_student_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_student_branch FOREIGN KEY (branch_id) REFERENCES branches(id),
    CONSTRAINT fk_student_semester FOREIGN KEY (current_semester_id) REFERENCES semesters(id)
);

CREATE TABLE IF NOT EXISTS faculty (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    employee_id VARCHAR(50) NOT NULL UNIQUE,
    branch_id BIGINT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_faculty_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_faculty_branch FOREIGN KEY (branch_id) REFERENCES branches(id)
);

CREATE TABLE IF NOT EXISTS faculty_subjects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    faculty_id BIGINT NOT NULL,
    subject_id BIGINT NOT NULL,
    branch_id BIGINT NOT NULL,
    semester_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_faculty_subject_context UNIQUE (faculty_id, subject_id, branch_id, semester_id),
    CONSTRAINT fk_fs_faculty FOREIGN KEY (faculty_id) REFERENCES faculty(id),
    CONSTRAINT fk_fs_subject FOREIGN KEY (subject_id) REFERENCES subjects(id),
    CONSTRAINT fk_fs_branch FOREIGN KEY (branch_id) REFERENCES branches(id),
    CONSTRAINT fk_fs_semester FOREIGN KEY (semester_id) REFERENCES semesters(id)
);

CREATE TABLE IF NOT EXISTS notes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    subject_id BIGINT NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    uploaded_by_faculty_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_note_subject FOREIGN KEY (subject_id) REFERENCES subjects(id),
    CONSTRAINT fk_note_faculty FOREIGN KEY (uploaded_by_faculty_id) REFERENCES faculty(id)
);

CREATE TABLE IF NOT EXISTS assignments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    subject_id BIGINT NOT NULL,
    faculty_id BIGINT NOT NULL,
    due_date DATETIME NOT NULL,
    max_marks INT NOT NULL DEFAULT 100,
    file_path VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_assignment_subject FOREIGN KEY (subject_id) REFERENCES subjects(id),
    CONSTRAINT fk_assignment_faculty FOREIGN KEY (faculty_id) REFERENCES faculty(id),
    CONSTRAINT chk_assignment_marks CHECK (max_marks BETWEEN 1 AND 1000)
);

CREATE TABLE IF NOT EXISTS assignment_submissions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    assignment_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    submission_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    file_path VARCHAR(255) NOT NULL,
    marks_obtained INT DEFAULT NULL,
    feedback TEXT DEFAULT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_assignment_student UNIQUE (assignment_id, student_id),
    CONSTRAINT fk_submission_assignment FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
    CONSTRAINT fk_submission_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT chk_submission_status CHECK (status IN ('SUBMITTED', 'REVIEWED', 'RETURNED')),
    CONSTRAINT chk_submission_marks CHECK (marks_obtained IS NULL OR marks_obtained >= 0)
);

CREATE TABLE IF NOT EXISTS notices (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    target_audience VARCHAR(50) NOT NULL DEFAULT 'ALL',
    created_by_user_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_notice_creator FOREIGN KEY (created_by_user_id) REFERENCES users(id),
    CONSTRAINT chk_notice_audience CHECK (target_audience IN ('ALL', 'FACULTY', 'STUDENT'))
);

-- Minimal academic data for the documented local development accounts.
INSERT IGNORE INTO branches (code, name) VALUES ('CSE', 'Computer Science and Engineering');
INSERT IGNORE INTO semesters (semester_number, name) VALUES (1, 'Semester 1');
INSERT IGNORE INTO subjects (code, name, credits) VALUES ('CS101', 'Programming Fundamentals', 4);
INSERT IGNORE INTO branch_subjects (branch_id, semester_id, subject_id)
SELECT b.id, s.id, sub.id FROM branches b, semesters s, subjects sub
WHERE b.code = 'CSE' AND s.semester_number = 1 AND sub.code = 'CS101';
INSERT IGNORE INTO faculty (user_id, employee_id, branch_id)
SELECT u.id, 'FAC001', b.id FROM users u, branches b
WHERE u.username = 'faculty1' AND b.code = 'CSE';
INSERT IGNORE INTO students (user_id, roll_number, branch_id, current_semester_id)
SELECT u.id, 'CSE2026001', b.id, s.id FROM users u, branches b, semesters s
WHERE u.username = 'student1' AND b.code = 'CSE' AND s.semester_number = 1;
INSERT IGNORE INTO faculty_subjects (faculty_id, subject_id, branch_id, semester_id)
SELECT f.id, sub.id, b.id, s.id FROM faculty f, subjects sub, branches b, semesters s
JOIN users u ON u.username = 'faculty1'
WHERE f.user_id = u.id AND sub.code = 'CS101' AND b.code = 'CSE' AND s.semester_number = 1;
