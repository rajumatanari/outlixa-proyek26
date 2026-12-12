/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.16-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: outlixa_pos_online
-- ------------------------------------------------------
-- Server version	10.11.18-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `outlixa_pos_online`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `outlixa_pos_online` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `outlixa_pos_online`;

--
-- Table structure for table `outlixa_barang`
--

DROP TABLE IF EXISTS `outlixa_barang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_barang` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `kd_barang` varchar(25) NOT NULL,
  `nama_barang` varchar(150) NOT NULL,
  `tgl_wkt_simpan` datetime DEFAULT NULL,
  `tgl_wkt_ubah` datetime DEFAULT NULL,
  `foto_barang` varchar(255) DEFAULT NULL,
  `deskripsi_barang` varchar(255) DEFAULT NULL,
  `nama_pengguna` varchar(50) DEFAULT NULL,
  `stok` int(11) NOT NULL DEFAULT 0,
  `kd_satuan` int(11) DEFAULT NULL,
  `jenis_transaksi` varchar(7) NOT NULL DEFAULT 'INCOME',
  `kd_kategori_barang` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_barang_toko_kd` (`id_toko`,`kd_barang`),
  CONSTRAINT `mediasoft_barang_id_toko_saas_toko_id_fk` FOREIGN KEY (`id_toko`) REFERENCES `saas_toko` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_barang`
--

LOCK TABLES `outlixa_barang` WRITE;
/*!40000 ALTER TABLE `outlixa_barang` DISABLE KEYS */;
INSERT INTO `outlixa_barang` VALUES
(1,1,'BRG-0001','Indomie Goreng','2026-08-22 04:13:24','2026-08-22 04:13:24',NULL,NULL,'Developer',73,1,'INCOME',1),
(2,1,'BRG-0002','Susu Kotak 1L','2026-08-22 05:53:19','2026-08-22 05:53:19','barang/1-BRG-0002-1787377999776.png',NULL,'Developer',45,1,'INCOME',1);
/*!40000 ALTER TABLE `outlixa_barang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_grup_pengguna`
--

DROP TABLE IF EXISTS `outlixa_grup_pengguna`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_grup_pengguna` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `nama_grup` varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_grup_toko_nama` (`id_toko`,`nama_grup`),
  CONSTRAINT `mediasoft_grup_pengguna_id_toko_saas_toko_id_fk` FOREIGN KEY (`id_toko`) REFERENCES `saas_toko` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_grup_pengguna`
--

LOCK TABLES `outlixa_grup_pengguna` WRITE;
/*!40000 ALTER TABLE `outlixa_grup_pengguna` DISABLE KEYS */;
INSERT INTO `outlixa_grup_pengguna` VALUES
(2,1,'admin'),
(1,1,'Developer'),
(9,1,'Gudang'),
(4,1,'KASIR'),
(3,1,'OP'),
(6,2,'admin'),
(5,2,'Developer'),
(8,2,'KASIR'),
(7,2,'OP');
/*!40000 ALTER TABLE `outlixa_grup_pengguna` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_grup_pengguna_hak_akses`
--

DROP TABLE IF EXISTS `outlixa_grup_pengguna_hak_akses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_grup_pengguna_hak_akses` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `id_grup` bigint(20) NOT NULL,
  `menu_code` varchar(50) NOT NULL,
  `tampil` varchar(5) NOT NULL DEFAULT 'False',
  `simpan` varchar(5) NOT NULL DEFAULT 'False',
  `ubah` varchar(5) NOT NULL DEFAULT 'False',
  `hapus` varchar(5) NOT NULL DEFAULT 'False',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_grup_hak_akses` (`id_grup`,`menu_code`),
  KEY `mediasoft_grup_pengguna_hak_akses_id_toko_saas_toko_id_fk` (`id_toko`),
  CONSTRAINT `mediasoft_grup_pengguna_hak_akses_id_toko_saas_toko_id_fk` FOREIGN KEY (`id_toko`) REFERENCES `saas_toko` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=257 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_grup_pengguna_hak_akses`
--

LOCK TABLES `outlixa_grup_pengguna_hak_akses` WRITE;
/*!40000 ALTER TABLE `outlixa_grup_pengguna_hak_akses` DISABLE KEYS */;
INSERT INTO `outlixa_grup_pengguna_hak_akses` VALUES
(1,1,1,'nav_dashboard','True','False','False','False'),
(2,1,1,'nav_barang','True','False','False','False'),
(3,1,1,'nav_kategori_barang','True','False','False','False'),
(4,1,1,'nav_satuan','True','False','False','False'),
(5,1,1,'nav_supplier','True','False','False','False'),
(6,1,1,'nav_identitas','True','False','False','False'),
(7,1,1,'nav_profile','True','False','False','False'),
(8,1,1,'nav_pengguna','True','False','False','False'),
(9,1,1,'nav_hak_akses','True','False','False','False'),
(10,1,1,'nav_setting_harga','True','False','False','False'),
(11,1,1,'nav_penjualan','True','False','False','False'),
(12,1,1,'nav_pembelian','True','False','False','False'),
(13,1,1,'nav_hapus_penjualan','True','False','False','False'),
(14,1,1,'nav_hapus_pembelian','True','False','False','False'),
(15,1,1,'nav_laporan_pembelian','True','False','False','False'),
(16,1,1,'nav_laporan_penjualan','True','False','False','False'),
(17,1,1,'nav_import_db','True','False','False','False'),
(18,1,1,'nav_reset_data','True','False','False','False'),
(19,1,1,'nav_export_db','True','False','False','False'),
(20,1,1,'nav_logout','True','False','False','False'),
(21,1,2,'nav_dashboard','True','False','False','False'),
(22,1,2,'nav_barang','True','False','False','False'),
(23,1,2,'nav_kategori_barang','True','False','False','False'),
(24,1,2,'nav_satuan','True','False','False','False'),
(25,1,2,'nav_supplier','True','False','False','False'),
(26,1,2,'nav_identitas','True','False','False','False'),
(27,1,2,'nav_profile','True','False','False','False'),
(28,1,2,'nav_pengguna','True','False','False','False'),
(29,1,2,'nav_hak_akses','True','False','False','False'),
(30,1,2,'nav_setting_harga','True','False','False','False'),
(31,1,2,'nav_penjualan','True','False','False','False'),
(32,1,2,'nav_pembelian','True','False','False','False'),
(33,1,2,'nav_laporan_pembelian','True','False','False','False'),
(34,1,2,'nav_laporan_penjualan','True','False','False','False'),
(35,1,2,'nav_import_db','True','False','False','False'),
(36,1,2,'nav_reset_data','True','False','False','False'),
(37,1,2,'nav_export_db','True','False','False','False'),
(38,1,2,'nav_logout','True','False','False','False'),
(39,1,3,'nav_dashboard','True','False','False','False'),
(40,1,3,'nav_barang','True','False','False','False'),
(41,1,3,'nav_kategori_barang','True','False','False','False'),
(42,1,3,'nav_satuan','True','False','False','False'),
(43,1,3,'nav_supplier','True','False','False','False'),
(44,1,3,'nav_identitas','True','False','False','False'),
(45,1,3,'nav_profile','True','False','False','False'),
(46,1,3,'nav_pengguna','True','False','False','False'),
(47,1,3,'nav_hak_akses','True','False','False','False'),
(48,1,3,'nav_setting_harga','True','False','False','False'),
(49,1,3,'nav_penjualan','True','False','False','False'),
(50,1,3,'nav_pembelian','True','False','False','False'),
(51,1,3,'nav_laporan_pembelian','True','False','False','False'),
(52,1,3,'nav_laporan_penjualan','True','False','False','False'),
(53,1,3,'nav_import_db','True','False','False','False'),
(54,1,3,'nav_reset_data','True','False','False','False'),
(55,1,3,'nav_export_db','True','False','False','False'),
(56,1,3,'nav_logout','True','False','False','False'),
(57,1,4,'nav_dashboard','True','False','False','False'),
(58,1,4,'nav_barang','True','False','False','False'),
(59,1,4,'nav_kategori_barang','True','False','False','False'),
(60,1,4,'nav_satuan','True','False','False','False'),
(61,1,4,'nav_supplier','True','False','False','False'),
(62,1,4,'nav_identitas','True','False','False','False'),
(63,1,4,'nav_profile','True','False','False','False'),
(64,1,4,'nav_pengguna','True','False','False','False'),
(65,1,4,'nav_hak_akses','True','False','False','False'),
(66,1,4,'nav_setting_harga','True','False','False','False'),
(67,1,4,'nav_penjualan','True','False','False','False'),
(68,1,4,'nav_pembelian','True','False','False','False'),
(69,1,4,'nav_laporan_pembelian','True','False','False','False'),
(70,1,4,'nav_laporan_penjualan','True','False','False','False'),
(71,1,4,'nav_import_db','True','False','False','False'),
(72,1,4,'nav_reset_data','True','False','False','False'),
(73,1,4,'nav_export_db','True','False','False','False'),
(74,1,4,'nav_logout','True','False','False','False'),
(75,2,6,'nav_dashboard','True','False','False','False'),
(76,2,6,'nav_barang','True','False','False','False'),
(77,2,6,'nav_kategori_barang','True','False','False','False'),
(78,2,6,'nav_satuan','True','False','False','False'),
(79,2,6,'nav_supplier','True','False','False','False'),
(80,2,6,'nav_identitas','True','False','False','False'),
(81,2,6,'nav_profile','True','False','False','False'),
(82,2,6,'nav_pengguna','True','False','False','False'),
(83,2,6,'nav_hak_akses','True','False','False','False'),
(84,2,6,'nav_setting_harga','True','False','False','False'),
(85,2,6,'nav_penjualan','True','False','False','False'),
(86,2,6,'nav_pembelian','True','False','False','False'),
(87,2,6,'nav_hapus_penjualan','True','False','False','False'),
(88,2,6,'nav_hapus_pembelian','True','False','False','False'),
(89,2,6,'nav_laporan_pembelian','True','False','False','False'),
(90,2,6,'nav_laporan_penjualan','True','False','False','False'),
(91,2,6,'nav_import_db','True','False','False','False'),
(92,2,6,'nav_reset_data','True','False','False','False'),
(93,2,6,'nav_export_db','True','False','False','False'),
(94,2,6,'nav_logout','True','False','False','False'),
(95,2,5,'nav_dashboard','True','False','False','False'),
(96,2,5,'nav_barang','True','False','False','False'),
(97,2,5,'nav_kategori_barang','True','False','False','False'),
(98,2,5,'nav_satuan','True','False','False','False'),
(99,2,5,'nav_supplier','True','False','False','False'),
(100,2,5,'nav_identitas','True','False','False','False'),
(101,2,5,'nav_profile','True','False','False','False'),
(102,2,5,'nav_pengguna','True','False','False','False'),
(103,2,5,'nav_hak_akses','True','False','False','False'),
(104,2,5,'nav_setting_harga','True','False','False','False'),
(105,2,5,'nav_penjualan','True','False','False','False'),
(106,2,5,'nav_pembelian','True','False','False','False'),
(107,2,5,'nav_hapus_penjualan','True','False','False','False'),
(108,2,5,'nav_hapus_pembelian','True','False','False','False'),
(109,2,5,'nav_laporan_pembelian','True','False','False','False'),
(110,2,5,'nav_laporan_penjualan','True','False','False','False'),
(111,2,5,'nav_import_db','True','False','False','False'),
(112,2,5,'nav_reset_data','True','False','False','False'),
(113,2,5,'nav_export_db','True','False','False','False'),
(114,2,5,'nav_logout','True','False','False','False'),
(115,2,8,'nav_dashboard','True','False','False','False'),
(116,2,8,'nav_barang','True','False','False','False'),
(117,2,8,'nav_kategori_barang','True','False','False','False'),
(118,2,8,'nav_satuan','True','False','False','False'),
(119,2,8,'nav_supplier','True','False','False','False'),
(120,2,8,'nav_identitas','True','False','False','False'),
(121,2,8,'nav_profile','True','False','False','False'),
(122,2,8,'nav_pengguna','True','False','False','False'),
(123,2,8,'nav_hak_akses','True','False','False','False'),
(124,2,8,'nav_setting_harga','True','False','False','False'),
(125,2,8,'nav_penjualan','True','False','False','False'),
(126,2,8,'nav_pembelian','True','False','False','False'),
(127,2,8,'nav_hapus_penjualan','True','False','False','False'),
(128,2,8,'nav_hapus_pembelian','True','False','False','False'),
(129,2,8,'nav_laporan_pembelian','True','False','False','False'),
(130,2,8,'nav_laporan_penjualan','True','False','False','False'),
(131,2,8,'nav_import_db','True','False','False','False'),
(132,2,8,'nav_reset_data','True','False','False','False'),
(133,2,8,'nav_export_db','True','False','False','False'),
(134,2,8,'nav_logout','True','False','False','False'),
(135,2,7,'nav_dashboard','True','False','False','False'),
(136,2,7,'nav_barang','True','False','False','False'),
(137,2,7,'nav_kategori_barang','True','False','False','False'),
(138,2,7,'nav_satuan','True','False','False','False'),
(139,2,7,'nav_supplier','True','False','False','False'),
(140,2,7,'nav_identitas','True','False','False','False'),
(141,2,7,'nav_profile','True','False','False','False'),
(142,2,7,'nav_pengguna','True','False','False','False'),
(143,2,7,'nav_hak_akses','True','False','False','False'),
(144,2,7,'nav_setting_harga','True','False','False','False'),
(145,2,7,'nav_penjualan','True','False','False','False'),
(146,2,7,'nav_pembelian','True','False','False','False'),
(147,2,7,'nav_hapus_penjualan','True','False','False','False'),
(148,2,7,'nav_hapus_pembelian','True','False','False','False'),
(149,2,7,'nav_laporan_pembelian','True','False','False','False'),
(150,2,7,'nav_laporan_penjualan','True','False','False','False'),
(151,2,7,'nav_import_db','True','False','False','False'),
(152,2,7,'nav_reset_data','True','False','False','False'),
(153,2,7,'nav_export_db','True','False','False','False'),
(154,2,7,'nav_logout','True','False','False','False'),
(155,1,2,'nav_menu','True','False','False','False'),
(156,1,2,'nav_billing','True','True','False','False'),
(157,1,2,'nav_hapus_penjualan','False','False','False','False'),
(158,1,2,'nav_hapus_pembelian','False','False','False','False'),
(159,1,1,'nav_menu','True','True','True','True'),
(160,1,1,'nav_billing','True','True','True','True'),
(161,1,4,'nav_menu','True','False','False','False'),
(162,1,4,'nav_billing','True','True','False','False'),
(163,1,4,'nav_hapus_penjualan','False','False','False','False'),
(164,1,4,'nav_hapus_pembelian','False','False','False','False'),
(165,1,3,'nav_menu','True','False','False','False'),
(166,1,3,'nav_billing','True','True','False','False'),
(167,1,3,'nav_hapus_penjualan','False','False','False','False'),
(168,1,3,'nav_hapus_pembelian','False','False','False','False'),
(169,2,6,'nav_menu','True','False','False','False'),
(170,2,6,'nav_billing','True','True','False','False'),
(171,2,5,'nav_menu','True','True','True','True'),
(172,2,5,'nav_billing','True','True','True','True'),
(173,2,8,'nav_menu','True','False','False','False'),
(174,2,8,'nav_billing','True','True','False','False'),
(175,2,7,'nav_menu','True','False','False','False'),
(176,2,7,'nav_billing','True','True','False','False');
/*!40000 ALTER TABLE `outlixa_grup_pengguna_hak_akses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_harga`
--

DROP TABLE IF EXISTS `outlixa_harga`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_harga` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `id_barang` bigint(20) NOT NULL,
  `harga_barang` decimal(14,2) NOT NULL DEFAULT 0.00,
  `potongan` int(11) NOT NULL DEFAULT 0,
  `harga_modal` decimal(14,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_harga_toko_barang` (`id_toko`,`id_barang`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_harga`
--

LOCK TABLES `outlixa_harga` WRITE;
/*!40000 ALTER TABLE `outlixa_harga` DISABLE KEYS */;
INSERT INTO `outlixa_harga` VALUES
(1,1,1,4000.00,5,3000.00),
(2,1,2,15000.00,0,9000.00),
(3,3,3,5000.00,10,4000.00);
/*!40000 ALTER TABLE `outlixa_harga` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_harga_temp`
--

DROP TABLE IF EXISTS `outlixa_harga_temp`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_harga_temp` (
  `kd_harga_temp` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `id_barang` bigint(20) NOT NULL,
  `harga_barang` decimal(14,2) NOT NULL DEFAULT 0.00,
  `harga_modal` decimal(14,2) NOT NULL DEFAULT 0.00,
  `potongan` int(11) NOT NULL DEFAULT 0,
  `nama_pengguna` varchar(50) DEFAULT NULL,
  `tgl_wkt_simpan` datetime DEFAULT NULL,
  PRIMARY KEY (`kd_harga_temp`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_harga_temp`
--

LOCK TABLES `outlixa_harga_temp` WRITE;
/*!40000 ALTER TABLE `outlixa_harga_temp` DISABLE KEYS */;
/*!40000 ALTER TABLE `outlixa_harga_temp` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_histori_harga`
--

DROP TABLE IF EXISTS `outlixa_histori_harga`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_histori_harga` (
  `kd_histori_harga` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `id_barang` bigint(20) NOT NULL,
  `tgl_penetappan` datetime DEFAULT NULL,
  `harga_modal` decimal(14,2) NOT NULL DEFAULT 0.00,
  `harga_jual` decimal(14,2) NOT NULL DEFAULT 0.00,
  `disc` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`kd_histori_harga`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_histori_harga`
--

LOCK TABLES `outlixa_histori_harga` WRITE;
/*!40000 ALTER TABLE `outlixa_histori_harga` DISABLE KEYS */;
INSERT INTO `outlixa_histori_harga` VALUES
(1,1,1,'2026-08-22 05:10:52',3000.00,4000.00,5),
(2,1,2,'2026-08-22 07:09:34',0.00,15000.00,0),
(3,3,3,'2026-11-03 16:44:14',0.00,5000.00,10);
/*!40000 ALTER TABLE `outlixa_histori_harga` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_historiprint_gantishift`
--

DROP TABLE IF EXISTS `outlixa_historiprint_gantishift`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_historiprint_gantishift` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `tgl_wkt_print` datetime DEFAULT NULL,
  `username_print` varchar(50) DEFAULT NULL,
  `kd_print_ganti_shift` varchar(25) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_print_shift_toko_kd` (`id_toko`,`kd_print_ganti_shift`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_historiprint_gantishift`
--

LOCK TABLES `outlixa_historiprint_gantishift` WRITE;
/*!40000 ALTER TABLE `outlixa_historiprint_gantishift` DISABLE KEYS */;
INSERT INTO `outlixa_historiprint_gantishift` VALUES
(1,1,'2026-08-22 05:53:54','Pemilik Toko Demo','PRN-S-2608-00001'),
(2,1,'2026-08-22 07:17:12','Pemilik Toko Demo','PRN-S-2608-00002'),
(3,1,'2026-08-22 07:17:12','Pemilik Toko Demo','PRN-S-2608-00003');
/*!40000 ALTER TABLE `outlixa_historiprint_gantishift` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_historiprint_pemasukan`
--

DROP TABLE IF EXISTS `outlixa_historiprint_pemasukan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_historiprint_pemasukan` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `tgl_wkt_print` datetime DEFAULT NULL,
  `username_print` varchar(50) DEFAULT NULL,
  `kd_print_masuk` varchar(25) NOT NULL,
  `dari_tanggal` date NOT NULL,
  `sampai_tanggal` date NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_print_masuk_toko_kd` (`id_toko`,`kd_print_masuk`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_historiprint_pemasukan`
--

LOCK TABLES `outlixa_historiprint_pemasukan` WRITE;
/*!40000 ALTER TABLE `outlixa_historiprint_pemasukan` DISABLE KEYS */;
INSERT INTO `outlixa_historiprint_pemasukan` VALUES
(1,1,'2026-08-22 05:53:54','Pemilik Toko Demo','PRN-M-2608-00001','2026-08-01','2026-08-22');
/*!40000 ALTER TABLE `outlixa_historiprint_pemasukan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_historiprint_pengeluaran`
--

DROP TABLE IF EXISTS `outlixa_historiprint_pengeluaran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_historiprint_pengeluaran` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `tgl_wkt_print` datetime DEFAULT NULL,
  `username_print` varchar(50) DEFAULT NULL,
  `kd_print_keluar` varchar(25) NOT NULL,
  `dari_tanggal` date NOT NULL,
  `sampai_tanggal` date NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_print_keluar_toko_kd` (`id_toko`,`kd_print_keluar`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_historiprint_pengeluaran`
--

LOCK TABLES `outlixa_historiprint_pengeluaran` WRITE;
/*!40000 ALTER TABLE `outlixa_historiprint_pengeluaran` DISABLE KEYS */;
/*!40000 ALTER TABLE `outlixa_historiprint_pengeluaran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_identitas`
--

DROP TABLE IF EXISTS `outlixa_identitas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_identitas` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `namatoko` varchar(255) NOT NULL,
  `alamattoko` text DEFAULT NULL,
  `nomortelptoko` varchar(30) DEFAULT NULL,
  `nomorwaowner` varchar(14) DEFAULT NULL,
  `alamatemailowner` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_identitas_toko` (`id_toko`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_identitas`
--

LOCK TABLES `outlixa_identitas` WRITE;
/*!40000 ALTER TABLE `outlixa_identitas` DISABLE KEYS */;
INSERT INTO `outlixa_identitas` VALUES
(1,2,'Toko Uji Coba Riko',NULL,NULL,NULL,'uji@rikotest.com'),
(2,1,'Toko Demo Outlixa Jaya',NULL,NULL,NULL,'demo@outlixa.test');
/*!40000 ALTER TABLE `outlixa_identitas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_kategori_barang`
--

DROP TABLE IF EXISTS `outlixa_kategori_barang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_kategori_barang` (
  `kd_kategori_barang` int(11) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `kategori_barang` varchar(50) NOT NULL,
  PRIMARY KEY (`kd_kategori_barang`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_kategori_barang`
--

LOCK TABLES `outlixa_kategori_barang` WRITE;
/*!40000 ALTER TABLE `outlixa_kategori_barang` DISABLE KEYS */;
INSERT INTO `outlixa_kategori_barang` VALUES
(1,1,'Makanan'),
(3,3,'Makanan');
/*!40000 ALTER TABLE `outlixa_kategori_barang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_pembelian`
--

DROP TABLE IF EXISTS `outlixa_pembelian`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_pembelian` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `kd_tansaksi_beli` varchar(50) NOT NULL,
  `tgl_wkt_transaksi` datetime DEFAULT NULL,
  `deskripsi` varchar(255) DEFAULT NULL,
  `id_suplier` bigint(20) DEFAULT NULL,
  `username_transaksi` varchar(50) DEFAULT NULL,
  `total_qty` int(11) NOT NULL DEFAULT 0,
  `sub_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `yang_dibayar` decimal(14,2) NOT NULL DEFAULT 0.00,
  `kembalian` decimal(14,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_pembelian_toko_kd` (`id_toko`,`kd_tansaksi_beli`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_pembelian`
--

LOCK TABLES `outlixa_pembelian` WRITE;
/*!40000 ALTER TABLE `outlixa_pembelian` DISABLE KEYS */;
INSERT INTO `outlixa_pembelian` VALUES
(1,1,'BELI-2608-00001','2026-08-22 04:53:42',NULL,1,'Developer',20,60000.00,60000.00,0.00),
(2,1,'BELI-2608-00002','2026-08-22 07:10:39',NULL,1,'Developer',10,90000.00,90000.00,0.00);
/*!40000 ALTER TABLE `outlixa_pembelian` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_pembelian_detail`
--

DROP TABLE IF EXISTS `outlixa_pembelian_detail`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_pembelian_detail` (
  `kd_trans_beli_detail` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `id_pembelian` bigint(20) NOT NULL,
  `kd_tansaksi_beli` varchar(50) DEFAULT NULL,
  `id_barang` bigint(20) NOT NULL,
  `kd_barang` varchar(25) DEFAULT NULL,
  `harga_beli` decimal(14,2) NOT NULL DEFAULT 0.00,
  `qty` int(11) NOT NULL DEFAULT 0,
  `disc` int(11) NOT NULL DEFAULT 0,
  `harga_disc` decimal(14,2) NOT NULL DEFAULT 0.00,
  `total_harga_beli` decimal(14,2) NOT NULL DEFAULT 0.00,
  `nama_pengguna` varchar(50) DEFAULT NULL,
  `tgl_waktu_input` datetime DEFAULT NULL,
  PRIMARY KEY (`kd_trans_beli_detail`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_pembelian_detail`
--

LOCK TABLES `outlixa_pembelian_detail` WRITE;
/*!40000 ALTER TABLE `outlixa_pembelian_detail` DISABLE KEYS */;
INSERT INTO `outlixa_pembelian_detail` VALUES
(1,1,1,'BELI-2608-00001',1,NULL,3000.00,20,0,0.00,60000.00,'Developer','2026-08-22 04:53:42'),
(2,1,2,'BELI-2608-00002',2,NULL,9000.00,10,0,0.00,90000.00,'Developer','2026-08-22 07:10:39');
/*!40000 ALTER TABLE `outlixa_pembelian_detail` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_pengguna`
--

DROP TABLE IF EXISTS `outlixa_pengguna`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_pengguna` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `nama_pengguna` varchar(50) NOT NULL,
  `email` varchar(120) NOT NULL,
  `kata_sandi` varchar(255) NOT NULL,
  `nama_lengkap` varchar(50) DEFAULT NULL,
  `grup` varchar(50) NOT NULL DEFAULT 'KASIR',
  `tgl_wkt_simpan` datetime DEFAULT NULL,
  `tgl_wkt_edit` datetime DEFAULT NULL,
  `status_user` varchar(11) NOT NULL DEFAULT 'Aktif',
  `terakhir_login` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_pengguna_email` (`email`),
  UNIQUE KEY `uq_pengguna_toko_nama` (`id_toko`,`nama_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_pengguna`
--

LOCK TABLES `outlixa_pengguna` WRITE;
/*!40000 ALTER TABLE `outlixa_pengguna` DISABLE KEYS */;
INSERT INTO `outlixa_pengguna` VALUES
(1,1,'owner','owner@toko-demo.test','$2b$10$xYgwmVl6BYpZks5gpGUovuWuOu250hIf4Chkh0Y5upw72cJ0kqeGW','Pemilik Toko Demo','Developer','2026-08-22 00:45:22',NULL,'Aktif','2026-12-12 07:09:49'),
(2,2,'owner','uji@rikotest.com','$2b$10$/Z7e4IkIadR1mcbmfDct4OkiMDxGvwHjV4kPnch5ngnJ8/Jsv3ruy','Riko Tester','Developer','2026-08-22 01:25:35',NULL,'Aktif','2026-08-22 06:42:55'),
(3,1,'sari','sari@toko-demo.test','$2b$10$b.42.YY1AxfdQCycVTm8b.c3kcSPPakbDYZxIRSrve68JqvnxTawK','Sari Kasir','KASIR','2026-08-22 06:42:15',NULL,'Aktif',NULL);
/*!40000 ALTER TABLE `outlixa_pengguna` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_pengguna_hak_akses`
--

DROP TABLE IF EXISTS `outlixa_pengguna_hak_akses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_pengguna_hak_akses` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `id_pengguna` bigint(20) NOT NULL,
  `kd_hak` varchar(50) NOT NULL,
  `status` varchar(5) NOT NULL DEFAULT 'False',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_pengguna_hak` (`id_pengguna`,`kd_hak`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_pengguna_hak_akses`
--

LOCK TABLES `outlixa_pengguna_hak_akses` WRITE;
/*!40000 ALTER TABLE `outlixa_pengguna_hak_akses` DISABLE KEYS */;
/*!40000 ALTER TABLE `outlixa_pengguna_hak_akses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_penjualan`
--

DROP TABLE IF EXISTS `outlixa_penjualan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_penjualan` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `kd_tansaksi_jual` varchar(25) NOT NULL,
  `tgl_wkt_transaksi` datetime DEFAULT NULL,
  `deskripsi` varchar(255) DEFAULT NULL,
  `username_transaksi` varchar(50) DEFAULT NULL,
  `total_qty` int(11) NOT NULL DEFAULT 0,
  `sub_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `yang_dibayar` decimal(14,2) NOT NULL DEFAULT 0.00,
  `kembalian` decimal(14,2) NOT NULL DEFAULT 0.00,
  `jenis_pembayaran` varchar(20) NOT NULL DEFAULT 'TUNAI',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_penjualan_toko_kd` (`id_toko`,`kd_tansaksi_jual`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_penjualan`
--

LOCK TABLES `outlixa_penjualan` WRITE;
/*!40000 ALTER TABLE `outlixa_penjualan` DISABLE KEYS */;
INSERT INTO `outlixa_penjualan` VALUES
(2,1,'JUAL-2608-00002','2026-08-22 04:54:30',NULL,'Developer',2,7000.00,10000.00,3000.00,'TUNAI');
/*!40000 ALTER TABLE `outlixa_penjualan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_penjualan_detail`
--

DROP TABLE IF EXISTS `outlixa_penjualan_detail`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_penjualan_detail` (
  `kd_trans_jual_detail` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `id_penjualan` bigint(20) NOT NULL,
  `kd_tansaksi_jual` varchar(25) DEFAULT NULL,
  `id_barang` bigint(20) NOT NULL,
  `kd_barang` varchar(25) DEFAULT NULL,
  `harga_modal` decimal(14,2) NOT NULL DEFAULT 0.00,
  `harga_jual` decimal(14,2) NOT NULL DEFAULT 0.00,
  `qty` int(11) NOT NULL DEFAULT 0,
  `disc` int(11) NOT NULL DEFAULT 0,
  `harga_disc` decimal(14,2) NOT NULL DEFAULT 0.00,
  `total_harga_jual` decimal(14,2) NOT NULL DEFAULT 0.00,
  `nama_pengguna` varchar(50) DEFAULT NULL,
  `tgl_waktu_input` datetime DEFAULT NULL,
  PRIMARY KEY (`kd_trans_jual_detail`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_penjualan_detail`
--

LOCK TABLES `outlixa_penjualan_detail` WRITE;
/*!40000 ALTER TABLE `outlixa_penjualan_detail` DISABLE KEYS */;
INSERT INTO `outlixa_penjualan_detail` VALUES
(1,1,1,'JUAL-2608-00001',1,NULL,0.00,0.00,3,10,0.00,0.00,'Developer','2026-08-22 04:53:42'),
(2,1,2,'JUAL-2608-00002',1,NULL,0.00,3500.00,2,0,0.00,7000.00,'Developer','2026-08-22 04:54:30'),
(3,1,3,'JUAL-2608-00003',2,NULL,0.00,15000.00,3,10,4500.00,40500.00,'Developer','2026-08-22 07:10:38');
/*!40000 ALTER TABLE `outlixa_penjualan_detail` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_penyetokkan`
--

DROP TABLE IF EXISTS `outlixa_penyetokkan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_penyetokkan` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `kd_penyetokkan` varchar(50) NOT NULL,
  `tgl_wkt_nyetok` datetime DEFAULT NULL,
  `username_nyetok` varchar(50) DEFAULT NULL,
  `total_inputan_nyetok` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_nyetok_toko_kd` (`id_toko`,`kd_penyetokkan`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_penyetokkan`
--

LOCK TABLES `outlixa_penyetokkan` WRITE;
/*!40000 ALTER TABLE `outlixa_penyetokkan` DISABLE KEYS */;
INSERT INTO `outlixa_penyetokkan` VALUES
(1,1,'NYETOK-2608-00001','2026-08-22 04:53:42','Developer',5),
(6,1,'NYETOK-2608-00002','2026-08-22 07:17:12','Developer',2),
(7,1,'NYETOK-2608-00003','2026-08-22 07:17:12','Developer',3);
/*!40000 ALTER TABLE `outlixa_penyetokkan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_penyetokkan_detail`
--

DROP TABLE IF EXISTS `outlixa_penyetokkan_detail`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_penyetokkan_detail` (
  `kd_nyetok_detail` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `id_penyetokkan` bigint(20) NOT NULL,
  `kd_penyetokkan` varchar(50) DEFAULT NULL,
  `id_barang` bigint(20) NOT NULL,
  `kd_barang` varchar(25) DEFAULT NULL,
  `qty` int(11) NOT NULL DEFAULT 0,
  `stok_tersisa` int(11) NOT NULL DEFAULT 0,
  `total_stok` int(11) NOT NULL DEFAULT 0,
  `nama_pengguna` varchar(50) DEFAULT NULL,
  `tgl_wkt_input` datetime DEFAULT NULL,
  PRIMARY KEY (`kd_nyetok_detail`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_penyetokkan_detail`
--

LOCK TABLES `outlixa_penyetokkan_detail` WRITE;
/*!40000 ALTER TABLE `outlixa_penyetokkan_detail` DISABLE KEYS */;
INSERT INTO `outlixa_penyetokkan_detail` VALUES
(1,1,1,'NYETOK-2608-00001',1,NULL,5,67,72,'Developer','2026-08-22 04:53:42'),
(2,1,6,'NYETOK-2608-00002',2,NULL,2,40,42,'Developer','2026-08-22 07:17:12'),
(3,1,7,'NYETOK-2608-00003',2,NULL,3,42,45,'Developer','2026-08-22 07:17:12');
/*!40000 ALTER TABLE `outlixa_penyetokkan_detail` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_satuan`
--

DROP TABLE IF EXISTS `outlixa_satuan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_satuan` (
  `kd_satuan` int(11) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `nama_satuan` varchar(30) NOT NULL,
  PRIMARY KEY (`kd_satuan`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_satuan`
--

LOCK TABLES `outlixa_satuan` WRITE;
/*!40000 ALTER TABLE `outlixa_satuan` DISABLE KEYS */;
INSERT INTO `outlixa_satuan` VALUES
(1,1,'Pcs'),
(3,1,'Probe'),
(4,3,'Koli');
/*!40000 ALTER TABLE `outlixa_satuan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outlixa_supplier`
--

DROP TABLE IF EXISTS `outlixa_supplier`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlixa_supplier` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `kd_suplier` varchar(50) NOT NULL,
  `nama_suplier` varchar(150) NOT NULL,
  `alamat_suplier` varchar(255) DEFAULT NULL,
  `no_telp_hp` varchar(14) DEFAULT NULL,
  `tgl_wkt_simpan` datetime DEFAULT NULL,
  `tgl_wkt_edit` datetime DEFAULT NULL,
  `nama_pengguna` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_supplier_toko_kd` (`id_toko`,`kd_suplier`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlixa_supplier`
--

LOCK TABLES `outlixa_supplier` WRITE;
/*!40000 ALTER TABLE `outlixa_supplier` DISABLE KEYS */;
INSERT INTO `outlixa_supplier` VALUES
(1,1,'SUP-2608-00001','CV Sumber Makmur','Jl. Industri No.5','081234567890','2026-08-22 04:13:02',NULL,'Developer'),
(3,3,'SUP-2611-00001','CV Uji Gores','Jl. Test 1','0812345678','2026-11-03 16:44:14',NULL,'Developer');
/*!40000 ALTER TABLE `outlixa_supplier` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saas_admin_platform`
--

DROP TABLE IF EXISTS `saas_admin_platform`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `saas_admin_platform` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `email` varchar(120) NOT NULL,
  `kata_sandi` varchar(255) NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admin_platform_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saas_admin_platform`
--

LOCK TABLES `saas_admin_platform` WRITE;
/*!40000 ALTER TABLE `saas_admin_platform` DISABLE KEYS */;
INSERT INTO `saas_admin_platform` VALUES
(1,'Super Admin Platform','superadmin@outlixa.test','$2b$10$gLDKkw0WLw1LaJU81YNo1ujwcSEzD.gD8Rm7mL.gCTNMHfRwU88Xu',1,'2026-08-22 00:58:07');
/*!40000 ALTER TABLE `saas_admin_platform` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saas_invoice`
--

DROP TABLE IF EXISTS `saas_invoice`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `saas_invoice` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `nomor_invoice` varchar(40) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `id_langganan` bigint(20) DEFAULT NULL,
  `periode` char(7) NOT NULL,
  `jumlah` decimal(12,2) NOT NULL,
  `total` decimal(12,2) NOT NULL,
  `status` enum('UNPAID','MENUNGGU_VERIFIKASI','PAID','OVERDUE','DIBATALKAN') NOT NULL DEFAULT 'UNPAID',
  `jatuh_tempo` date NOT NULL,
  `metode_pembayaran` varchar(50) DEFAULT NULL,
  `bukti_bayaran` varchar(255) DEFAULT NULL,
  `diverifikasi_oleh` bigint(20) DEFAULT NULL,
  `verified_at` datetime DEFAULT NULL,
  `catatan` text DEFAULT NULL,
  `dibuat_pada` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_invoice_nomor` (`nomor_invoice`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saas_invoice`
--

LOCK TABLES `saas_invoice` WRITE;
/*!40000 ALTER TABLE `saas_invoice` DISABLE KEYS */;
INSERT INTO `saas_invoice` VALUES
(1,'INV-202608-0001',1,1,'2026-08',99000.00,99000.00,'PAID','2026-09-05','TRANSFER','bukti-bayar/INV-202608-0001-1787379666112.png',1,'2026-08-22 06:21:06',NULL,'2026-08-22 06:21:05');
/*!40000 ALTER TABLE `saas_invoice` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saas_langganan`
--

DROP TABLE IF EXISTS `saas_langganan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `saas_langganan` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) NOT NULL,
  `id_paket` int(11) NOT NULL,
  `tgl_mulai` date NOT NULL,
  `tgl_berakhir` date NOT NULL,
  `status` enum('TRIAL','AKTIF','JATUH_TEMPO','EXPIRED','DIBATALKAN') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_langganan_toko_mulai` (`id_toko`,`tgl_mulai`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saas_langganan`
--

LOCK TABLES `saas_langganan` WRITE;
/*!40000 ALTER TABLE `saas_langganan` DISABLE KEYS */;
INSERT INTO `saas_langganan` VALUES
(1,1,2,'2026-08-22','2026-10-05','AKTIF'),
(2,2,2,'2026-08-22','2026-09-05','TRIAL');
/*!40000 ALTER TABLE `saas_langganan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saas_log_aktivitas`
--

DROP TABLE IF EXISTS `saas_log_aktivitas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `saas_log_aktivitas` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_toko` bigint(20) DEFAULT NULL,
  `actor` varchar(120) NOT NULL,
  `aksi` varchar(255) NOT NULL,
  `detail` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`detail`)),
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saas_log_aktivitas`
--

LOCK TABLES `saas_log_aktivitas` WRITE;
/*!40000 ALTER TABLE `saas_log_aktivitas` DISABLE KEYS */;
INSERT INTO `saas_log_aktivitas` VALUES
(1,NULL,'superadmin@outlixa.test','REKENING_TAMBAH','{\"id\":2,\"bank\":\"BCA\"}','2026-08-22 06:21:05'),
(2,1,'superadmin@outlixa.test','INVOICE_GENERATE','{\"nomorInvoice\":\"INV-202608-0001\",\"total\":99000,\"sudahAda\":false,\"periode\":\"2026-08\"}','2026-08-22 06:21:05'),
(3,1,'superadmin@outlixa.test','INVOICE_VERIFIKASI','{\"invoice\":\"INV-202608-0001\",\"perpanjangSampai\":\"2026-10-05\"}','2026-08-22 06:21:06');
/*!40000 ALTER TABLE `saas_log_aktivitas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saas_menu`
--

DROP TABLE IF EXISTS `saas_menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `saas_menu` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `kode` varchar(50) NOT NULL,
  `label` varchar(100) NOT NULL,
  `ikon` varchar(60) NOT NULL DEFAULT 'fa-solid fa-circle',
  `url` varchar(120) DEFAULT NULL,
  `parent_id` int(11) DEFAULT NULL,
  `urutan` int(11) NOT NULL DEFAULT 0,
  `aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_menu_kode` (`kode`),
  KEY `fk_menu_parent` (`parent_id`),
  CONSTRAINT `fk_menu_parent` FOREIGN KEY (`parent_id`) REFERENCES `saas_menu` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saas_menu`
--

LOCK TABLES `saas_menu` WRITE;
/*!40000 ALTER TABLE `saas_menu` DISABLE KEYS */;
INSERT INTO `saas_menu` VALUES
(1,'nav_dashboard','Dashboard','fa-solid fa-house','/pos/dashboard',NULL,1,1),
(2,'nav_barang','Barang','fa-solid fa-boxes-stacked','/pos/barang',NULL,2,1),
(3,'nav_kategori_barang','Kategori Barang','fa-solid fa-tags','/pos/kategori',NULL,3,1),
(4,'nav_satuan','Satuan','fa-solid fa-layer-group','/pos/satuan',NULL,4,1),
(5,'nav_supplier','Supplier','fa-solid fa-truck','/pos/supplier',NULL,5,1),
(6,'nav_setting_harga','Setting Harga','fa-solid fa-coins','/pos/setting-harga',NULL,6,1),
(7,'nav_penjualan','Penjualan','fa-solid fa-cart-shopping','/pos/penjualan',NULL,7,1),
(8,'nav_pembelian','Pembelian','fa-solid fa-bag-shopping','/pos/pembelian',NULL,8,1),
(9,'laporan','Laporan','fa-solid fa-chart-line',NULL,NULL,9,1),
(10,'nav_laporan_penjualan','Laporan Penjualan','fa-solid fa-file-pdf','/pos/laporan/penjualan',9,1,1),
(11,'nav_laporan_pembelian','Laporan Pembelian','fa-solid fa-file-invoice-dollar','/pos/laporan/pembelian',9,2,1),
(12,'pengaturan','Pengaturan','fa-solid fa-gear',NULL,NULL,10,1),
(13,'nav_identitas','Identitas Toko','fa-solid fa-id-card','/pos/identitas',12,1,1),
(14,'nav_menu','Manajemen Menu','fa-solid fa-list-check','/pos/menu',12,2,1),
(15,'nav_pengguna','Pengguna','fa-solid fa-users','/pos/pengguna',12,3,1),
(16,'nav_hak_akses','Hak Akses','fa-solid fa-user-shield','/pos/hak-akses',12,4,1),
(17,'nav_billing','Billing & Langganan','fa-solid fa-wallet','/pos/billing',NULL,11,1),
(18,'nav_profile','Profile','fa-solid fa-user-gear','/pos/profile',NULL,12,1);
/*!40000 ALTER TABLE `saas_menu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saas_paket`
--

DROP TABLE IF EXISTS `saas_paket`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `saas_paket` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `kode_paket` varchar(30) NOT NULL,
  `nama_paket` varchar(100) NOT NULL,
  `harga_bulanan` decimal(12,2) NOT NULL,
  `max_user` int(11) NOT NULL DEFAULT 3,
  `max_barang` int(11) NOT NULL DEFAULT 500,
  `fitur` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL DEFAULT '[]' CHECK (json_valid(`fitur`)),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `urutan` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `saas_paket_kode_paket_unique` (`kode_paket`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saas_paket`
--

LOCK TABLES `saas_paket` WRITE;
/*!40000 ALTER TABLE `saas_paket` DISABLE KEYS */;
INSERT INTO `saas_paket` VALUES
(1,'BASIC','Basic',49000.00,3,500,'[\"3 pengguna\",\"500 barang\",\"Kasir penjualan & pembelian\",\"Laporan dasar\",\"1 outlet\"]',1,1),
(2,'PRO','Pro',99000.00,10,5000,'[\"10 pengguna\",\"5.000 barang\",\"Semua fitur Basic\",\"Setting harga draft-terapkan\",\"Grafik laporan + export PDF\",\"Prioritas support\"]',1,2),
(3,'BUSINESS','Business',199000.00,25,25000,'[\"25 pengguna\",\"25.000 barang\",\"Semua fitur Pro\",\"Multi grup & hak akses lanjutan\",\"Support prioritas tertinggi\"]',1,3);
/*!40000 ALTER TABLE `saas_paket` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saas_rekening`
--

DROP TABLE IF EXISTS `saas_rekening`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `saas_rekening` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nama_bank` varchar(50) NOT NULL,
  `no_rekening` varchar(40) NOT NULL,
  `atas_nama` varchar(100) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saas_rekening`
--

LOCK TABLES `saas_rekening` WRITE;
/*!40000 ALTER TABLE `saas_rekening` DISABLE KEYS */;
INSERT INTO `saas_rekening` VALUES
(1,'BCA','0000000000','Outlixa Solusindo',0),
(2,'BCA','1234567890','Outlixa Solusindo',1);
/*!40000 ALTER TABLE `saas_rekening` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saas_toko`
--

DROP TABLE IF EXISTS `saas_toko`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `saas_toko` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `slug` varchar(80) NOT NULL,
  `nama_toko` varchar(150) NOT NULL,
  `email_owner` varchar(120) NOT NULL,
  `telepon` varchar(20) DEFAULT NULL,
  `alamat` text DEFAULT NULL,
  `status` enum('TRIAL','AKTIF','SUSPENDED') NOT NULL DEFAULT 'TRIAL',
  `trial_sampai` datetime DEFAULT NULL,
  `dibuat_pada` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_saas_toko_slug` (`slug`),
  UNIQUE KEY `uq_saas_toko_email_owner` (`email_owner`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saas_toko`
--

LOCK TABLES `saas_toko` WRITE;
/*!40000 ALTER TABLE `saas_toko` DISABLE KEYS */;
INSERT INTO `saas_toko` VALUES
(1,'toko-demo','Toko Demo Outlixa','demo@outlixa.test','081234567890','Jl. Contoh No. 1, Jakarta','AKTIF','2026-09-05 00:45:22','2026-08-22 00:45:22'),
(2,'toko-uji-coba-riko','Toko Uji Coba Riko','uji@rikotest.com',NULL,NULL,'TRIAL','2026-09-05 01:25:35','2026-08-22 01:25:35');
/*!40000 ALTER TABLE `saas_toko` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'outlixa_pos_online'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-12 16:28:06
