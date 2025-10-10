CREATE TABLE IF NOT EXISTS dental_patient_appointments (
  appointment_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id INT UNSIGNED NOT NULL,
  doctor_id INT UNSIGNED NULL,
  appointment_start DATETIME NOT NULL,
  appointment_end DATETIME NULL,
  appointment_type ENUM('consultation', 'follow_up', 'procedure', 'emergency') NOT NULL DEFAULT 'consultation',
  status ENUM('scheduled', 'completed', 'cancelled', 'no_show', 'rescheduled') NOT NULL DEFAULT 'scheduled',
  notes TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_patient_appt_patient
    FOREIGN KEY (patient_id) REFERENCES dental_users(user_id)
    ON DELETE CASCADE ON UPDATE CASCADE,

  CONSTRAINT fk_patient_appt_doctor
    FOREIGN KEY (doctor_id) REFERENCES dental_doctors(doctor_id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_patient_appt_patient ON dental_patient_appointments(patient_id);
CREATE INDEX idx_patient_appt_doctor ON dental_patient_appointments(doctor_id);
CREATE INDEX idx_patient_appt_status ON dental_patient_appointments(status);
CREATE INDEX idx_patient_appt_start ON dental_patient_appointments(appointment_start);

ALTER TABLE dental_patient_appointments
MODIFY appointment_type ENUM('Consultation', 'Follow up', 'Procedure', 'Emergency'),
MODIFY status ENUM('Scheduled', 'Completed', 'Cancelled', 'No Show', 'Rescheduled');