-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: gobi_dental_centre
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `dental_prescription_items`
--

DROP TABLE IF EXISTS `dental_prescription_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dental_prescription_items` (
  `item_id` int unsigned NOT NULL AUTO_INCREMENT,
  `prescription_id` int unsigned NOT NULL,
  `medicine_name` varchar(255) NOT NULL,
  `brand_name` varchar(255) DEFAULT NULL,
  `form` enum('tablet','capsule','syrup','injection','ointment','drops','gel','patch','other') NOT NULL DEFAULT 'tablet',
  `strength` varchar(64) DEFAULT NULL,
  `dosage_amount` decimal(6,2) DEFAULT NULL,
  `dosage_unit` enum('mg','g','mcg','ml','units','tablet','capsule','drop','puff','teaspoon','tablespoon','other') NOT NULL DEFAULT 'mg',
  `frequency` varchar(32) NOT NULL,
  `route` enum('oral','iv','im','subcutaneous','topical','sublingual','inhalation','ophthalmic','otic','nasal','rectal','vaginal','other') NOT NULL DEFAULT 'oral',
  `duration_value` int unsigned DEFAULT NULL,
  `duration_unit` enum('days','weeks','months') NOT NULL DEFAULT 'days',
  `quantity` int unsigned DEFAULT NULL,
  `refills` int unsigned NOT NULL DEFAULT '0',
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `instructions` varchar(512) DEFAULT NULL,
  `is_generic` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`item_id`),
  KEY `idx_items_presc` (`prescription_id`),
  KEY `idx_items_medicine_name` (`medicine_name`),
  CONSTRAINT `fk_item_presc` FOREIGN KEY (`prescription_id`) REFERENCES `dental_prescriptions` (`prescription_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dental_prescription_items`
--

LOCK TABLES `dental_prescription_items` WRITE;
/*!40000 ALTER TABLE `dental_prescription_items` DISABLE KEYS */;
INSERT INTO `dental_prescription_items` VALUES (8,32,'Amoxicillin ',NULL,'tablet',NULL,500.00,'mg','1-0-1','oral',5,'days',10,0,NULL,NULL,'after food',1,'2025-10-15 09:50:16');
/*!40000 ALTER TABLE `dental_prescription_items` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-10-15 15:27:02
