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
-- Table structure for table `dental_users`
--

DROP TABLE IF EXISTS `dental_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dental_users` (
  `user_id` int unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(55) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `role` enum('admin','receptionist','doctor','patient') NOT NULL DEFAULT 'patient',
  `image_url` varchar(255) DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `doctor_id` int unsigned DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `unique_phone` (`phone`),
  KEY `fk_users_doctor` (`doctor_id`),
  KEY `idx_users_email` (`email`),
  KEY `idx_users_role` (`role`),
  CONSTRAINT `fk_users_doctor` FOREIGN KEY (`doctor_id`) REFERENCES `dental_doctors` (`doctor_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=66 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dental_users`
--

LOCK TABLES `dental_users` WRITE;
/*!40000 ALTER TABLE `dental_users` DISABLE KEYS */;
INSERT INTO `dental_users` VALUES (5,'Dr Anoop','gobidental@gmail.com','9362221628','$2b$10$MacqXCz0N3Qp4pgBuiHguOfvevCB1Ho7BSGuTWhM0EIJxC30055qS','admin',NULL,'Gobichettipalayam',NULL,1,'2025-10-10 12:10:10','2025-10-10 11:57:46','2025-10-15 12:49:52'),(6,'Vidhyarohini','vidhyarohini131100@gmail.com','8139054298','$2b$10$dv/nXlQvCaS.4HCw7UQiK.xl.SJ0DaQtki.lO4l.nTvFq2exYegwq','admin','','Gobichettipalayam',NULL,1,'2025-10-10 12:34:15','2025-10-10 11:58:10','2025-10-15 13:42:12'),(56,'Calvin Felix',NULL,'9952792397',NULL,'admin','3','Gobichettipalayam',3,1,NULL,'2025-10-15 12:53:41','2025-10-15 15:24:34'),(57,'Karthi',NULL,'6380268130',NULL,'patient','/uploads/user_profile/user_57_1760516413547.jpg',NULL,NULL,1,NULL,'2025-10-15 12:55:01','2025-10-15 13:50:13'),(58,'Nithish',NULL,'9688804285',NULL,'patient',NULL,NULL,NULL,1,NULL,'2025-10-15 12:57:59','2025-10-15 12:57:59'),(59,'Mohan raj',NULL,'8344116557',NULL,'patient',NULL,NULL,NULL,1,NULL,'2025-10-15 12:58:46','2025-10-15 12:58:46'),(60,'Dheena',NULL,'6379100400',NULL,'patient',NULL,NULL,NULL,1,NULL,'2025-10-15 12:59:31','2025-10-15 12:59:31'),(61,'Prabakar',NULL,'9940356707',NULL,'admin',NULL,NULL,NULL,1,NULL,'2025-10-15 13:00:15','2025-10-15 13:00:46');
/*!40000 ALTER TABLE `dental_users` ENABLE KEYS */;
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
