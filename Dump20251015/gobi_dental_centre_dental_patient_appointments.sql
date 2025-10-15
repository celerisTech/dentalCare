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
-- Table structure for table `dental_patient_appointments`
--

DROP TABLE IF EXISTS `dental_patient_appointments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dental_patient_appointments` (
  `appointment_id` int unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` int unsigned NOT NULL,
  `doctor_id` int unsigned DEFAULT NULL,
  `appointment_start` datetime NOT NULL,
  `appointment_end` datetime DEFAULT NULL,
  `appointment_type` enum('Consultation','Follow up','Procedure','Emergency') DEFAULT NULL,
  `status` enum('Scheduled','Completed','Cancelled','No Show','Rescheduled') DEFAULT NULL,
  `notes` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`appointment_id`),
  KEY `idx_patient_appt_patient` (`patient_id`),
  KEY `idx_patient_appt_doctor` (`doctor_id`),
  KEY `idx_patient_appt_status` (`status`),
  KEY `idx_patient_appt_start` (`appointment_start`),
  CONSTRAINT `fk_patient_appt_doctor` FOREIGN KEY (`doctor_id`) REFERENCES `dental_doctors` (`doctor_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_patient_appt_patient` FOREIGN KEY (`patient_id`) REFERENCES `dental_users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=42 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dental_patient_appointments`
--

LOCK TABLES `dental_patient_appointments` WRITE;
/*!40000 ALTER TABLE `dental_patient_appointments` DISABLE KEYS */;
INSERT INTO `dental_patient_appointments` VALUES (40,57,3,'2025-10-15 18:15:00','2025-10-15 18:30:00','Consultation','Completed','pain, sensitivity in teeth and  swelling, bleeding gums.','2025-10-15 15:16:39','2025-10-15 15:20:17'),(41,57,3,'2025-10-15 18:00:00','2025-10-15 18:15:00','Consultation','Scheduled','teeth paiin','2025-10-15 15:21:20','2025-10-15 15:21:20');
/*!40000 ALTER TABLE `dental_patient_appointments` ENABLE KEYS */;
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
