CREATE DATABASE IF NOT EXISTS student_attendance_db;
USE student_attendance_db;
-- If upgrading from an older schema, run this once before applying constraints:
-- ALTER TABLE attendance CHANGE COLUMN attendance_date `date` DATE NOT NULL;

CREATE TABLE IF NOT EXISTS students (
    uid INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    uid INT NOT NULL,
    `date` DATE NOT NULL,
    status CHAR(1) NOT NULL,
    CONSTRAINT fk_attendance_student
        FOREIGN KEY (uid) REFERENCES students(uid) ON DELETE CASCADE,
    CONSTRAINT uk_attendance_uid_date
        UNIQUE (uid, `date`),
    CONSTRAINT chk_attendance_status
        CHECK (status IN ('P', 'A'))
);
