CREATE DATABASE IF NOT EXISTS advanced_crud_lab;
USE advanced_crud_lab;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL
);

-- Task 1: single-column and composite indexes
CREATE INDEX idx_email ON students(email);
CREATE INDEX idx_name_email ON students(name, email);
