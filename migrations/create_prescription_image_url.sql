CREATE TABLE dental_prescription_files (
  file_id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  prescription_id INT UNSIGNED NOT NULL,

  file_url        VARCHAR(512) NOT NULL, -- store URL or storage key; keep binary in object storage (e.g., S3)
  mime_type       VARCHAR(100) NULL,
  size_bytes      INT UNSIGNED NULL,

  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_file_presc FOREIGN KEY (prescription_id)
    REFERENCES dental_prescriptions(prescription_id) ON DELETE CASCADE,

  INDEX idx_files_presc (prescription_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;