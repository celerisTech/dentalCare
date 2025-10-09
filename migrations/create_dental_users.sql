CREATE TABLE IF NOT EXISTS dental_users (
  user_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone varchar(15),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'receptionist', 'doctor', 'patient') NOT NULL DEFAULT 'patient',
  doctor_id INT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_users_doctor
    FOREIGN KEY (doctor_id) REFERENCES dental_doctors(doctor_id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_users_email ON dental_users(email);
CREATE INDEX idx_users_role ON dental_users(role);

alter table dental_users add column full_name varchar(55) after user_id;

update dental_users set full_name = concat(first_name, ' ', last_name);

alter table dental_users add column first_name varchar(55) after user_id;
