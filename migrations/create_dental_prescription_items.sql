CREATE TABLE dental_prescription_items (
  item_id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  prescription_id INT UNSIGNED NOT NULL,

  medicine_name   VARCHAR(255) NOT NULL,       -- generic or brand name
  brand_name      VARCHAR(255) NULL,           -- optional brand
  form            ENUM('tablet','capsule','syrup','injection','ointment','drops','gel','patch','other') NOT NULL DEFAULT 'tablet',
  strength        VARCHAR(64) NULL,            -- e.g., "500 mg" or "250 mg/5 ml"

  dosage_amount   DECIMAL(6,2) NULL,           -- numeric dose if applicable
  dosage_unit     ENUM('mg','g','mcg','ml','units','tablet','capsule','drop','puff','teaspoon','tablespoon','other') NOT NULL DEFAULT 'mg',
  frequency       VARCHAR(32) NOT NULL,        -- e.g., "1-0-1", "BID", "TID", "QHS", "PRN"
  route           ENUM('oral','iv','im','subcutaneous','topical','sublingual','inhalation','ophthalmic','otic','nasal','rectal','vaginal','other') NOT NULL DEFAULT 'oral',
  duration_value  INT UNSIGNED NULL,           -- numeric duration
  duration_unit   ENUM('days','weeks','months') NOT NULL DEFAULT 'days',

  quantity        INT UNSIGNED NULL,           -- total quantity to dispense
  refills         INT UNSIGNED NOT NULL DEFAULT 0,
  start_date      DATE NULL,
  end_date        DATE NULL,                   -- may be derived (start + duration)
  instructions    VARCHAR(512) NULL,           -- e.g., "after food", "with water"
  is_generic      TINYINT(1) NOT NULL DEFAULT 1,

  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_item_presc FOREIGN KEY (prescription_id)
    REFERENCES dental_prescriptions(prescription_id) ON DELETE CASCADE,

  INDEX idx_items_presc           (prescription_id),
  INDEX idx_items_medicine_name   (medicine_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;