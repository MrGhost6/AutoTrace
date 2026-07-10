-- AutoTrace — Script de création de la base de données
-- Exécuter dans XAMPP / phpMyAdmin ou en ligne de commande MySQL

DROP DATABASE IF EXISTS autotrace;

CREATE DATABASE IF NOT EXISTS autotrace
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE autotrace;

-- -----------------------------------------------------------
-- Table: vehicles
-- Stocke les informations principales des véhicules.
-- Le VIN fait 17 caractères. Le châssis = les 8 derniers.
-- current_* = état courant dérivé du mouvement le plus récent
-- -----------------------------------------------------------
CREATE TABLE vehicles (
  id                    INT           NOT NULL AUTO_INCREMENT,
  vin                   VARCHAR(17)   NOT NULL,
  commande              VARCHAR(50)   DEFAULT NULL,
  stock                 VARCHAR(50)   DEFAULT NULL,
  marque                VARCHAR(100)  DEFAULT NULL,
  modele                VARCHAR(100)  DEFAULT NULL,
  version               VARCHAR(100)  DEFAULT NULL,
  code_couleur_ext      VARCHAR(50)   DEFAULT NULL,
  couleur_ext           VARCHAR(100)  DEFAULT NULL,
  code_couleur_int      VARCHAR(50)   DEFAULT NULL,
  couleur_int           VARCHAR(100)  DEFAULT NULL,
  affectation           VARCHAR(255)  DEFAULT NULL,
  date_affectation      DATE          DEFAULT NULL,
  current_emplacement   VARCHAR(255)  DEFAULT NULL,
  current_movement_date DATE          DEFAULT NULL,
  current_cause         VARCHAR(255)  DEFAULT NULL,
  last_source           VARCHAR(50)   DEFAULT NULL,
  created_at            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY UK_VEHICLES_VIN (vin),
  INDEX IDX_VEHICLES_VIN (vin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Table: vehicle_movements
-- Stocke TOUS les mouvements extraits du Fichier Achat
-- et des feuilles MVT FIAT.
-- Chaque paire emplacement/date devient une ligne.
-- cause = commentaire non-date (ex: "Sans Tapis", "Pare-brise fissuré")
-- -----------------------------------------------------------
CREATE TABLE vehicle_movements (
  id                INT           NOT NULL AUTO_INCREMENT,
  vin               VARCHAR(17)   NOT NULL,
  emplacement       VARCHAR(255)  NOT NULL,
  movement_date     DATE          DEFAULT NULL,
  cause             VARCHAR(255)  DEFAULT NULL,
  source            VARCHAR(50)   NOT NULL DEFAULT 'ACHAT',
  created_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX IDX_MOVEMENTS_VIN (vin),
  INDEX IDX_MOVEMENTS_DATE (movement_date),
  INDEX IDX_MOVEMENTS_SOURCE (source),
  INDEX IDX_MOVEMENTS_UNIQ (vin, emplacement, movement_date, source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Table: imports
-- Historique des fichiers importés.
-- details : JSON contenant le décompte par feuille
-- -----------------------------------------------------------
CREATE TABLE imports (
  id             INT           NOT NULL AUTO_INCREMENT,
  file_name      VARCHAR(255)  NOT NULL,
  file_type      VARCHAR(50)   NOT NULL,
  rows_imported  INT           NOT NULL DEFAULT 0,
  sheets_count   INT           NOT NULL DEFAULT 0,
  details        TEXT          DEFAULT NULL COMMENT 'JSON: per-sheet row counts',
  status         VARCHAR(20)   NOT NULL DEFAULT 'pending',
  uploaded_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Table: import_data
-- Contient chaque ligne de chaque feuille brute.
-- colonnes : {"NOM_COLONNE": "valeur", ...}
-- -----------------------------------------------------------
CREATE TABLE import_data (
  id          INT           NOT NULL AUTO_INCREMENT,
  import_id   INT           NOT NULL,
  file_name   VARCHAR(255)  NOT NULL,
  sheet_name  VARCHAR(255)  NOT NULL,
  row_number  INT           NOT NULL,
  col_data    TEXT          NOT NULL COMMENT 'JSON: {"HEADER": "value", ...}',
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX IDX_ID_IMPORT (import_id),
  INDEX IDX_ID_SHEET (sheet_name),
  INDEX IDX_ID_IMPORT_SHEET (import_id, sheet_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Table: search_history
-- Historique des recherches effectuées.
-- -----------------------------------------------------------
CREATE TABLE search_history (
  id           INT          NOT NULL AUTO_INCREMENT,
  search_value VARCHAR(50)  NOT NULL,
  search_type  VARCHAR(10)  NOT NULL COMMENT 'VIN ou Châssis',
  result       VARCHAR(20)  DEFAULT NULL,
  searched_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Migration ALTER (si la base existe déjà)
-- -----------------------------------------------------------
-- ALTER TABLE vehicles
--   ADD COLUMN current_emplacement   VARCHAR(255) DEFAULT NULL AFTER date_affectation,
--   ADD COLUMN current_movement_date DATE         DEFAULT NULL AFTER current_emplacement,
--   ADD COLUMN current_cause         VARCHAR(255) DEFAULT NULL AFTER current_movement_date,
--   ADD COLUMN last_source           VARCHAR(50)  DEFAULT NULL AFTER current_cause;
--
-- ALTER TABLE vehicle_movements
--   ADD COLUMN cause VARCHAR(255) DEFAULT NULL AFTER movement_date,
--   DROP COLUMN movement_date_raw,
--   ADD INDEX IDX_MOVEMENTS_UNIQ (vin, emplacement, movement_date, source);
--
-- DROP TABLE IF EXISTS vehicle_exit;
-- DROP TABLE IF EXISTS stock_report;
