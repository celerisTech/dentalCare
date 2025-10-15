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
-- Table structure for table `dental_prescriptions`
--

DROP TABLE IF EXISTS `dental_prescriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dental_prescriptions` (
  `prescription_id` int unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` int unsigned NOT NULL,
  `doctor_id` int unsigned NOT NULL,
  `appointment_id` int unsigned DEFAULT NULL,
  `diagnosis` text,
  `patient_summary` text,
  `advice` text,
  `follow_up_date` date DEFAULT NULL,
  `status` enum('draft','issued','void') NOT NULL DEFAULT 'issued',
  `prescription_image_url` varchar(512) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`prescription_id`),
  KEY `idx_presc_patient_created` (`patient_id`,`created_at`),
  KEY `idx_presc_doctor_created` (`doctor_id`,`created_at`),
  KEY `idx_presc_appt` (`appointment_id`),
  CONSTRAINT `fk_presc_appt` FOREIGN KEY (`appointment_id`) REFERENCES `dental_patient_appointments` (`appointment_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_presc_doctor` FOREIGN KEY (`doctor_id`) REFERENCES `dental_doctors` (`doctor_id`),
  CONSTRAINT `fk_presc_patient` FOREIGN KEY (`patient_id`) REFERENCES `dental_users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dental_prescriptions`
--

LOCK TABLES `dental_prescriptions` WRITE;
/*!40000 ALTER TABLE `dental_prescriptions` DISABLE KEYS */;
INSERT INTO `dental_prescriptions` VALUES (32,57,3,40,'Gingivitis','The patient reports generalized pain and sensitivity in multiple teeth for several days/weeks.\nGums are swollen and bleed during brushing. Some teeth feel slightly loose.\nPain increases while eating or on applying pressure. No history of recent trauma.\nOccasional bad breath noted.','Professional cleaning (scaling and root planing)\n\nAntibiotic therapy if infection or swelling is present\n\nX-rays to check bone loss or abscess formation','2025-10-22','issued',NULL,'2025-10-15 09:50:16','2025-10-15 09:50:16');
/*!40000 ALTER TABLE `dental_prescriptions` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-10-15 15:27:03
