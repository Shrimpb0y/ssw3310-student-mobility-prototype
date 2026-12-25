-- SSW3310 Group 5: Student Mobility Management System
-- Logical data model, MySQL 8 draft (Sprint 1 design baseline v0.2, Section 7).
-- NOT executed this semester. Starting point for next semester's implementation.
-- Sample rows are the same fictional records as prototype/js/data.js (NFR-07).

SET NAMES utf8mb4;

CREATE TABLE faculty (
  faculty_id      VARCHAR(8)   PRIMARY KEY,
  name            VARCHAR(120) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE partner_institution (
  institution_id  VARCHAR(8)   PRIMARY KEY,
  name            VARCHAR(160) NOT NULL,
  country         VARCHAR(80)  NOT NULL
) ENGINE=InnoDB;

-- One row per account. login_id is NULL for inbound students without a university ID (D1, AF-02, OI-13).
-- faculty_id: the student's (host) faculty, or a Faculty Administrator's faculty; NULL for the Mobility Coordinator (D3).
CREATE TABLE user (
  user_id         VARCHAR(12)  PRIMARY KEY,
  name            VARCHAR(120) NOT NULL,
  role            ENUM('student','faculty_admin','coordinator') NOT NULL,
  login_id        VARCHAR(20)  NULL UNIQUE,
  email           VARCHAR(160) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,           -- implementation only (NFR-08)
  faculty_id      VARCHAR(8)   NULL,
  account_status  ENUM('active','disabled') NOT NULL DEFAULT 'active',
  CONSTRAINT fk_user_faculty FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id)
) ENGINE=InnoDB;

-- Reused on every application; pre-fills S04.
CREATE TABLE student_profile (
  user_id          VARCHAR(12) PRIMARY KEY,
  id_number        VARCHAR(20) NOT NULL,            -- student ID or passport number
  nationality      VARCHAR(80) NOT NULL,
  programme        VARCHAR(120) NOT NULL,
  year_of_study    TINYINT     NULL,
  phone            VARCHAR(30) NOT NULL,
  home_institution VARCHAR(160) NOT NULL,
  CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES user(user_id)
) ENGINE=InnoDB;

-- One mobility application (BR-01: one student, one mobility type, fixed after submission).
-- reference is assigned at first submission and kept on resubmission (D6).
-- current_status mirrors the latest status_history row.
CREATE TABLE application (
  application_id   INT AUTO_INCREMENT PRIMARY KEY,
  reference        VARCHAR(20) NULL UNIQUE,         -- MOB-YY-OUT|IN-NNNN
  student_id       VARCHAR(12) NOT NULL,
  mobility_type    ENUM('outbound','inbound') NOT NULL,
  partner_id       VARCHAR(8)  NOT NULL,            -- host institution (outbound) or home institution (inbound)
  host_faculty_id  VARCHAR(8)  NULL,                -- inbound only
  nominator_email  VARCHAR(160) NULL,               -- inbound only
  semester         VARCHAR(40) NOT NULL,
  start_date       DATE        NOT NULL,
  end_date         DATE        NOT NULL,
  proposed_courses TEXT        NOT NULL,
  current_status   ENUM('draft','submitted','under_review','returned','approved','rejected') NOT NULL DEFAULT 'draft',
  submitted_at     DATETIME    NULL,
  CONSTRAINT fk_app_student FOREIGN KEY (student_id) REFERENCES user(user_id),
  CONSTRAINT fk_app_partner FOREIGN KEY (partner_id) REFERENCES partner_institution(institution_id),
  CONSTRAINT fk_app_hostfac FOREIGN KEY (host_faculty_id) REFERENCES faculty(faculty_id),
  CONSTRAINT ck_app_dates CHECK (end_date > start_date),
  CONSTRAINT ck_app_inbound CHECK (mobility_type = 'outbound' OR (host_faculty_id IS NOT NULL AND nominator_email IS NOT NULL))
) ENGINE=InnoDB;

-- The document checklist per mobility type (D10). Q8 answers change rows here, not screens.
CREATE TABLE required_document_type (
  type_id        VARCHAR(8)   PRIMARY KEY,
  mobility_type  ENUM('outbound','inbound') NOT NULL,
  name           VARCHAR(120) NOT NULL,
  mandatory      BOOLEAN      NOT NULL DEFAULT TRUE,
  sort_order     TINYINT      NOT NULL DEFAULT 0
) ENGINE=InnoDB;

-- One current file per checklist item. File rule (BR-07, assumed): PDF, JPG or PNG up to 5 MB.
CREATE TABLE document (
  document_id     INT AUTO_INCREMENT PRIMARY KEY,
  application_id  INT          NOT NULL,
  type_id         VARCHAR(8)   NOT NULL,
  file_name       VARCHAR(200) NOT NULL,
  file_size       INT          NOT NULL,
  file_ref        VARCHAR(255) NULL,                 -- storage key, implementation only (NFR-08)
  uploaded_at     DATETIME     NOT NULL,
  CONSTRAINT fk_doc_app  FOREIGN KEY (application_id) REFERENCES application(application_id),
  CONSTRAINT fk_doc_type FOREIGN KEY (type_id) REFERENCES required_document_type(type_id),
  CONSTRAINT uq_doc_item UNIQUE (application_id, type_id),
  CONSTRAINT ck_doc_size CHECK (file_size <= 5242880)
) ENGINE=InnoDB;

-- Staff remarks. 'internal' remarks are never shown to students (FR-27, FR-29, D8).
CREATE TABLE remark (
  remark_id       INT AUTO_INCREMENT PRIMARY KEY,
  application_id  INT          NOT NULL,
  author_id       VARCHAR(12)  NOT NULL,
  text            TEXT         NOT NULL,
  visibility      ENUM('student','internal') NOT NULL DEFAULT 'student',
  created_at      DATETIME     NOT NULL,
  CONSTRAINT fk_remark_app    FOREIGN KEY (application_id) REFERENCES application(application_id),
  CONSTRAINT fk_remark_author FOREIGN KEY (author_id) REFERENCES user(user_id)
) ENGINE=InnoDB;

-- Append-only audit of every status change (FR-23, BR-06, NFR-09).
-- Next semester: the application layer only INSERTs; UPDATE/DELETE are not granted to the app user.
-- reason is required for 'returned' and 'rejected' (BR-05); enforced in the application layer.
CREATE TABLE status_history (
  history_id      INT AUTO_INCREMENT PRIMARY KEY,
  application_id  INT          NOT NULL,
  from_status     ENUM('draft','submitted','under_review','returned','approved','rejected') NULL,
  to_status       ENUM('draft','submitted','under_review','returned','approved','rejected') NOT NULL,
  changed_by      VARCHAR(12)  NOT NULL,
  changed_at      DATETIME     NOT NULL,
  reason          TEXT         NULL,
  CONSTRAINT fk_hist_app  FOREIGN KEY (application_id) REFERENCES application(application_id),
  CONSTRAINT fk_hist_user FOREIGN KEY (changed_by) REFERENCES user(user_id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Sample data (fictional; partner names illustrative only)
-- ---------------------------------------------------------------------------
INSERT INTO faculty VALUES
  ('F1','Faculty of Computer Science and Information Technology'),
  ('F2','Faculty of Engineering');

INSERT INTO partner_institution VALUES
  ('P1','Tohoku University','Japan'), ('P2','National Taiwan University','Taiwan'),
  ('P3','University of Groningen','Netherlands'), ('P4','Technical University of Munich','Germany'),
  ('P5','Korea University','South Korea'), ('P6','University of Leeds','United Kingdom');

-- password_hash placeholder: next semester stores a real hash (e.g. PHP password_hash()).
INSERT INTO user (user_id,name,role,login_id,email,password_hash,faculty_id) VALUES
  ('U1','Nur Aisyah binti Rahman','student','900101','aisyah@student.example.edu','<hash>','F1'),
  ('U2','Daniel Tan Wei Jie','student','900102','daniel@student.example.edu','<hash>','F1'),
  ('U3','Lena Hoffmann','student',NULL,'lena.hoffmann@example.de','<hash>','F1'),
  ('U4','Kim Ji-woo','student',NULL,'jiwoo.kim@example.kr','<hash>','F2'),
  ('U5','Arjun Kumar','student','900105','arjun@student.example.edu','<hash>','F2'),
  ('U10','Encik Faizal Hamid','faculty_admin','STF0410','faizal@staff.example.edu','<hash>','F1'),
  ('U11','Dr Lim Mei Ling','coordinator','STF0022','meiling@staff.example.edu','<hash>',NULL);

INSERT INTO student_profile VALUES
  ('U1','900101','Malaysia','BSc Software Engineering',3,'012-345 6789','Universiti Putra Malaysia'),
  ('U2','900102','Malaysia','BSc Computer Science',3,'013-222 1188','Universiti Putra Malaysia'),
  ('U3','C4X7K21P9','Germany','BSc Informatics',2,'+49 151 2345 6789','Technical University of Munich'),
  ('U4','M38291047','South Korea','BEng Mechanical Engineering',3,'+82 10 1234 5678','Korea University'),
  ('U5','900105','Malaysia','BEng Electrical Engineering',2,'017-555 0142','Universiti Putra Malaysia');

INSERT INTO required_document_type VALUES
  ('DT1','outbound','Passport (photo page)',TRUE,1), ('DT2','outbound','Academic transcript',TRUE,2),
  ('DT3','outbound','Course mapping form',TRUE,3), ('DT4','outbound','Recommendation letter',FALSE,4),
  ('DT5','inbound','Passport (photo page)',TRUE,1), ('DT6','inbound','Nomination letter from home university',TRUE,2),
  ('DT7','inbound','Academic transcript',TRUE,3), ('DT8','inbound','English proficiency certificate',FALSE,4);

-- One application per status (Table 3 of the design baseline). The draft has no reference yet.
INSERT INTO application (application_id,reference,student_id,mobility_type,partner_id,host_faculty_id,nominator_email,semester,start_date,end_date,proposed_courses,current_status,submitted_at) VALUES
  (1,NULL,'U1','outbound','P1',NULL,NULL,'Semester 2, 2026/2027','2027-03-01','2027-07-31','','draft',NULL),
  (2,'MOB-26-OUT-0014','U1','outbound','P3',NULL,NULL,'Semester 1, 2027/2028','2027-09-01','2028-01-31','Software Architecture; Human-Computer Interaction; Data Visualisation','under_review','2026-11-25 09:12'),
  (3,'MOB-26-OUT-0009','U2','outbound','P2',NULL,NULL,'Semester 2, 2026/2027','2027-02-15','2027-06-30','Operating Systems; Computer Networks','returned','2026-11-18 14:30'),
  (4,'MOB-26-IN-0006','U3','inbound','P4','F1','exchange@example.de','Semester 2, 2026/2027','2027-03-01','2027-07-31','Machine Learning; Mobile Application Development; Malay Language for Beginners','submitted','2026-11-28 16:45'),
  (5,'MOB-26-IN-0004','U4','inbound','P5','F2','oia@example.kr','Semester 2, 2026/2027','2027-03-01','2027-07-31','Thermodynamics II; Robotics','approved','2026-11-10 08:20'),
  (6,'MOB-26-OUT-0007','U5','outbound','P6',NULL,NULL,'Semester 2, 2026/2027','2027-01-20','2027-06-10','Power Systems; Control Engineering','rejected','2026-11-05 12:10');

INSERT INTO document (application_id,type_id,file_name,file_size,uploaded_at) VALUES
  (1,'DT1','aisyah_passport.pdf',820000,'2026-11-27 21:40'),
  (2,'DT1','aisyah_passport.pdf',820000,'2026-11-25 09:05'), (2,'DT2','transcript_sem1-4.pdf',1400000,'2026-11-25 09:06'), (2,'DT3','course_mapping_groningen.pdf',310000,'2026-11-25 09:08'),
  (3,'DT1','daniel_passport.jpg',950000,'2026-11-18 14:20'), (3,'DT2','transcript.pdf',1100000,'2026-11-18 14:22'), (3,'DT3','course_mapping_ntu.pdf',280000,'2026-11-18 14:25'),
  (4,'DT5','hoffmann_passport.pdf',700000,'2026-11-28 16:30'), (4,'DT6','tum_nomination.pdf',210000,'2026-11-28 16:32'), (4,'DT7','tum_transcript.pdf',990000,'2026-11-28 16:35'),
  (5,'DT5','kim_passport.pdf',640000,'2026-11-10 08:00'), (5,'DT6','ku_nomination.pdf',190000,'2026-11-10 08:05'), (5,'DT7','ku_transcript.pdf',870000,'2026-11-10 08:10'), (5,'DT8','toefl.pdf',300000,'2026-11-10 08:15'),
  (6,'DT1','arjun_passport.pdf',720000,'2026-11-05 12:00'), (6,'DT2','arjun_transcript.pdf',1000000,'2026-11-05 12:03'), (6,'DT3','mapping_leeds.pdf',260000,'2026-11-05 12:05');

INSERT INTO remark (application_id,author_id,text,visibility,created_at) VALUES
  (2,'U10','Documents complete. Forwarded to the Mobility Coordinator for a decision.','student','2026-11-26 10:05'),
  (2,'U10','CGPA 3.71 meets the faculty threshold; course mapping checked against the 2026 handbook.','internal','2026-11-26 10:07'),
  (3,'U10','The course mapping form is not signed by your academic advisor. Please upload the signed form and resubmit.','student','2026-11-20 11:20'),
  (5,'U11','Approved. The mobility office will email your offer letter and arrival guide.','student','2026-11-14 15:00'),
  (6,'U11','Not approved: the partner places for Semester 2 at this university are already filled. You may apply for Semester 1, 2027/2028.','student','2026-11-09 09:30');

INSERT INTO status_history (application_id,from_status,to_status,changed_by,changed_at,reason) VALUES
  (1,NULL,'draft','U1','2026-11-27 21:40',NULL),
  (2,NULL,'submitted','U1','2026-11-25 09:12',NULL), (2,'submitted','under_review','U10','2026-11-26 09:58',NULL),
  (3,NULL,'submitted','U2','2026-11-18 14:30',NULL), (3,'submitted','under_review','U10','2026-11-20 11:02',NULL),
  (3,'under_review','returned','U10','2026-11-20 11:20','The course mapping form is not signed by your academic advisor. Please upload the signed form and resubmit.'),
  (4,NULL,'submitted','U3','2026-11-28 16:45',NULL),
  (5,NULL,'submitted','U4','2026-11-10 08:20',NULL), (5,'submitted','under_review','U11','2026-11-12 10:00',NULL), (5,'under_review','approved','U11','2026-11-14 15:00',NULL),
  (6,NULL,'submitted','U5','2026-11-05 12:10',NULL), (6,'submitted','under_review','U11','2026-11-06 09:00',NULL),
  (6,'under_review','rejected','U11','2026-11-09 09:30','Not approved: the partner places for Semester 2 at this university are already filled. You may apply for Semester 1, 2027/2028.');
