CREATE DATABASE IF NOT EXISTS xorazm_dasturxoni
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE xorazm_dasturxoni;

DROP TABLE IF EXISTS taomlar;
DROP TABLE IF EXISTS kategoriyalar;

CREATE TABLE kategoriyalar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kod VARCHAR(50) NOT NULL UNIQUE,
  nomi VARCHAR(100) NOT NULL
);

CREATE TABLE taomlar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(150) NOT NULL,
  kategoriya_id INT NOT NULL,
  narx DECIMAL(12, 2) NOT NULL,
  mavjud BOOLEAN NOT NULL DEFAULT TRUE,
  rasm VARCHAR(255) NOT NULL DEFAULT 'rasmlar/palov.jfif',
  teglar VARCHAR(255) NOT NULL DEFAULT '',
  tavsif TEXT,
  yaratilgan DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_taomlar_kategoriya
    FOREIGN KEY (kategoriya_id) REFERENCES kategoriyalar(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);
