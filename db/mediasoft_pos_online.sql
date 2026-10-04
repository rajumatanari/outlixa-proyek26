-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Waktu pembuatan: 07 Sep 2026 pada 19.23
-- Versi server: 10.11.18-MariaDB-log
-- Versi PHP: 8.1.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Basis data: `mediasoft_pos_online`
--
CREATE DATABASE IF NOT EXISTS `mediasoft_pos_online` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `mediasoft_pos_online`;

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_barang`
--

DROP TABLE IF EXISTS `mediasoft_barang`;
CREATE TABLE `mediasoft_barang` (
  `id` bigint(20) NOT NULL,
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
  `kd_kategori_barang` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_barang`
--

INSERT INTO `mediasoft_barang` (`id`, `id_toko`, `kd_barang`, `nama_barang`, `tgl_wkt_simpan`, `tgl_wkt_ubah`, `foto_barang`, `deskripsi_barang`, `nama_pengguna`, `stok`, `kd_satuan`, `jenis_transaksi`, `kd_kategori_barang`) VALUES
(1, 1, 'BRG-0001', 'Indomie Goreng', '2026-08-22 04:13:24', '2026-08-22 04:13:24', NULL, NULL, 'Developer', 73, 1, 'INCOME', 1),
(2, 1, 'BRG-0002', 'Susu Kotak 1L', '2026-08-22 05:53:19', '2026-08-22 05:53:19', 'barang/1-BRG-0002-1787377999776.png', NULL, 'Developer', 45, 1, 'INCOME', 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_grup_pengguna`
--

DROP TABLE IF EXISTS `mediasoft_grup_pengguna`;
CREATE TABLE `mediasoft_grup_pengguna` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `nama_grup` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_grup_pengguna`
--

INSERT INTO `mediasoft_grup_pengguna` (`id`, `id_toko`, `nama_grup`) VALUES
(2, 1, 'admin'),
(1, 1, 'Developer'),
(9, 1, 'Gudang'),
(4, 1, 'KASIR'),
(3, 1, 'OP'),
(6, 2, 'admin'),
(5, 2, 'Developer'),
(8, 2, 'KASIR'),
(7, 2, 'OP');

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_grup_pengguna_hak_akses`
--

DROP TABLE IF EXISTS `mediasoft_grup_pengguna_hak_akses`;
CREATE TABLE `mediasoft_grup_pengguna_hak_akses` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `id_grup` bigint(20) NOT NULL,
  `menu_code` varchar(50) NOT NULL,
  `tampil` varchar(5) NOT NULL DEFAULT 'False',
  `simpan` varchar(5) NOT NULL DEFAULT 'False',
  `ubah` varchar(5) NOT NULL DEFAULT 'False',
  `hapus` varchar(5) NOT NULL DEFAULT 'False'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_grup_pengguna_hak_akses`
--

INSERT INTO `mediasoft_grup_pengguna_hak_akses` (`id`, `id_toko`, `id_grup`, `menu_code`, `tampil`, `simpan`, `ubah`, `hapus`) VALUES
(1, 1, 1, 'nav_dashboard', 'True', 'False', 'False', 'False'),
(2, 1, 1, 'nav_barang', 'True', 'False', 'False', 'False'),
(3, 1, 1, 'nav_kategori_barang', 'True', 'False', 'False', 'False'),
(4, 1, 1, 'nav_satuan', 'True', 'False', 'False', 'False'),
(5, 1, 1, 'nav_supplier', 'True', 'False', 'False', 'False'),
(6, 1, 1, 'nav_identitas', 'True', 'False', 'False', 'False'),
(7, 1, 1, 'nav_profile', 'True', 'False', 'False', 'False'),
(8, 1, 1, 'nav_pengguna', 'True', 'False', 'False', 'False'),
(9, 1, 1, 'nav_hak_akses', 'True', 'False', 'False', 'False'),
(10, 1, 1, 'nav_setting_harga', 'True', 'False', 'False', 'False'),
(11, 1, 1, 'nav_penjualan', 'True', 'False', 'False', 'False'),
(12, 1, 1, 'nav_pembelian', 'True', 'False', 'False', 'False'),
(13, 1, 1, 'nav_hapus_penjualan', 'True', 'False', 'False', 'False'),
(14, 1, 1, 'nav_hapus_pembelian', 'True', 'False', 'False', 'False'),
(15, 1, 1, 'nav_laporan_pembelian', 'True', 'False', 'False', 'False'),
(16, 1, 1, 'nav_laporan_penjualan', 'True', 'False', 'False', 'False'),
(17, 1, 1, 'nav_import_db', 'True', 'False', 'False', 'False'),
(18, 1, 1, 'nav_reset_data', 'True', 'False', 'False', 'False'),
(19, 1, 1, 'nav_export_db', 'True', 'False', 'False', 'False'),
(20, 1, 1, 'nav_logout', 'True', 'False', 'False', 'False'),
(21, 1, 2, 'nav_dashboard', 'True', 'False', 'False', 'False'),
(22, 1, 2, 'nav_barang', 'True', 'False', 'False', 'False'),
(23, 1, 2, 'nav_kategori_barang', 'True', 'False', 'False', 'False'),
(24, 1, 2, 'nav_satuan', 'True', 'False', 'False', 'False'),
(25, 1, 2, 'nav_supplier', 'True', 'False', 'False', 'False'),
(26, 1, 2, 'nav_identitas', 'True', 'False', 'False', 'False'),
(27, 1, 2, 'nav_profile', 'True', 'False', 'False', 'False'),
(28, 1, 2, 'nav_pengguna', 'True', 'False', 'False', 'False'),
(29, 1, 2, 'nav_hak_akses', 'True', 'False', 'False', 'False'),
(30, 1, 2, 'nav_setting_harga', 'True', 'False', 'False', 'False'),
(31, 1, 2, 'nav_penjualan', 'True', 'False', 'False', 'False'),
(32, 1, 2, 'nav_pembelian', 'True', 'False', 'False', 'False'),
(33, 1, 2, 'nav_laporan_pembelian', 'True', 'False', 'False', 'False'),
(34, 1, 2, 'nav_laporan_penjualan', 'True', 'False', 'False', 'False'),
(35, 1, 2, 'nav_import_db', 'True', 'False', 'False', 'False'),
(36, 1, 2, 'nav_reset_data', 'True', 'False', 'False', 'False'),
(37, 1, 2, 'nav_export_db', 'True', 'False', 'False', 'False'),
(38, 1, 2, 'nav_logout', 'True', 'False', 'False', 'False'),
(39, 1, 3, 'nav_dashboard', 'True', 'False', 'False', 'False'),
(40, 1, 3, 'nav_barang', 'True', 'False', 'False', 'False'),
(41, 1, 3, 'nav_kategori_barang', 'True', 'False', 'False', 'False'),
(42, 1, 3, 'nav_satuan', 'True', 'False', 'False', 'False'),
(43, 1, 3, 'nav_supplier', 'True', 'False', 'False', 'False'),
(44, 1, 3, 'nav_identitas', 'True', 'False', 'False', 'False'),
(45, 1, 3, 'nav_profile', 'True', 'False', 'False', 'False'),
(46, 1, 3, 'nav_pengguna', 'True', 'False', 'False', 'False'),
(47, 1, 3, 'nav_hak_akses', 'True', 'False', 'False', 'False'),
(48, 1, 3, 'nav_setting_harga', 'True', 'False', 'False', 'False'),
(49, 1, 3, 'nav_penjualan', 'True', 'False', 'False', 'False'),
(50, 1, 3, 'nav_pembelian', 'True', 'False', 'False', 'False'),
(51, 1, 3, 'nav_laporan_pembelian', 'True', 'False', 'False', 'False'),
(52, 1, 3, 'nav_laporan_penjualan', 'True', 'False', 'False', 'False'),
(53, 1, 3, 'nav_import_db', 'True', 'False', 'False', 'False'),
(54, 1, 3, 'nav_reset_data', 'True', 'False', 'False', 'False'),
(55, 1, 3, 'nav_export_db', 'True', 'False', 'False', 'False'),
(56, 1, 3, 'nav_logout', 'True', 'False', 'False', 'False'),
(57, 1, 4, 'nav_dashboard', 'True', 'False', 'False', 'False'),
(58, 1, 4, 'nav_barang', 'True', 'False', 'False', 'False'),
(59, 1, 4, 'nav_kategori_barang', 'True', 'False', 'False', 'False'),
(60, 1, 4, 'nav_satuan', 'True', 'False', 'False', 'False'),
(61, 1, 4, 'nav_supplier', 'True', 'False', 'False', 'False'),
(62, 1, 4, 'nav_identitas', 'True', 'False', 'False', 'False'),
(63, 1, 4, 'nav_profile', 'True', 'False', 'False', 'False'),
(64, 1, 4, 'nav_pengguna', 'True', 'False', 'False', 'False'),
(65, 1, 4, 'nav_hak_akses', 'True', 'False', 'False', 'False'),
(66, 1, 4, 'nav_setting_harga', 'True', 'False', 'False', 'False'),
(67, 1, 4, 'nav_penjualan', 'True', 'False', 'False', 'False'),
(68, 1, 4, 'nav_pembelian', 'True', 'False', 'False', 'False'),
(69, 1, 4, 'nav_laporan_pembelian', 'True', 'False', 'False', 'False'),
(70, 1, 4, 'nav_laporan_penjualan', 'True', 'False', 'False', 'False'),
(71, 1, 4, 'nav_import_db', 'True', 'False', 'False', 'False'),
(72, 1, 4, 'nav_reset_data', 'True', 'False', 'False', 'False'),
(73, 1, 4, 'nav_export_db', 'True', 'False', 'False', 'False'),
(74, 1, 4, 'nav_logout', 'True', 'False', 'False', 'False'),
(75, 2, 6, 'nav_dashboard', 'True', 'False', 'False', 'False'),
(76, 2, 6, 'nav_barang', 'True', 'False', 'False', 'False'),
(77, 2, 6, 'nav_kategori_barang', 'True', 'False', 'False', 'False'),
(78, 2, 6, 'nav_satuan', 'True', 'False', 'False', 'False'),
(79, 2, 6, 'nav_supplier', 'True', 'False', 'False', 'False'),
(80, 2, 6, 'nav_identitas', 'True', 'False', 'False', 'False'),
(81, 2, 6, 'nav_profile', 'True', 'False', 'False', 'False'),
(82, 2, 6, 'nav_pengguna', 'True', 'False', 'False', 'False'),
(83, 2, 6, 'nav_hak_akses', 'True', 'False', 'False', 'False'),
(84, 2, 6, 'nav_setting_harga', 'True', 'False', 'False', 'False'),
(85, 2, 6, 'nav_penjualan', 'True', 'False', 'False', 'False'),
(86, 2, 6, 'nav_pembelian', 'True', 'False', 'False', 'False'),
(87, 2, 6, 'nav_hapus_penjualan', 'True', 'False', 'False', 'False'),
(88, 2, 6, 'nav_hapus_pembelian', 'True', 'False', 'False', 'False'),
(89, 2, 6, 'nav_laporan_pembelian', 'True', 'False', 'False', 'False'),
(90, 2, 6, 'nav_laporan_penjualan', 'True', 'False', 'False', 'False'),
(91, 2, 6, 'nav_import_db', 'True', 'False', 'False', 'False'),
(92, 2, 6, 'nav_reset_data', 'True', 'False', 'False', 'False'),
(93, 2, 6, 'nav_export_db', 'True', 'False', 'False', 'False'),
(94, 2, 6, 'nav_logout', 'True', 'False', 'False', 'False'),
(95, 2, 5, 'nav_dashboard', 'True', 'False', 'False', 'False'),
(96, 2, 5, 'nav_barang', 'True', 'False', 'False', 'False'),
(97, 2, 5, 'nav_kategori_barang', 'True', 'False', 'False', 'False'),
(98, 2, 5, 'nav_satuan', 'True', 'False', 'False', 'False'),
(99, 2, 5, 'nav_supplier', 'True', 'False', 'False', 'False'),
(100, 2, 5, 'nav_identitas', 'True', 'False', 'False', 'False'),
(101, 2, 5, 'nav_profile', 'True', 'False', 'False', 'False'),
(102, 2, 5, 'nav_pengguna', 'True', 'False', 'False', 'False'),
(103, 2, 5, 'nav_hak_akses', 'True', 'False', 'False', 'False'),
(104, 2, 5, 'nav_setting_harga', 'True', 'False', 'False', 'False'),
(105, 2, 5, 'nav_penjualan', 'True', 'False', 'False', 'False'),
(106, 2, 5, 'nav_pembelian', 'True', 'False', 'False', 'False'),
(107, 2, 5, 'nav_hapus_penjualan', 'True', 'False', 'False', 'False'),
(108, 2, 5, 'nav_hapus_pembelian', 'True', 'False', 'False', 'False'),
(109, 2, 5, 'nav_laporan_pembelian', 'True', 'False', 'False', 'False'),
(110, 2, 5, 'nav_laporan_penjualan', 'True', 'False', 'False', 'False'),
(111, 2, 5, 'nav_import_db', 'True', 'False', 'False', 'False'),
(112, 2, 5, 'nav_reset_data', 'True', 'False', 'False', 'False'),
(113, 2, 5, 'nav_export_db', 'True', 'False', 'False', 'False'),
(114, 2, 5, 'nav_logout', 'True', 'False', 'False', 'False'),
(115, 2, 8, 'nav_dashboard', 'True', 'False', 'False', 'False'),
(116, 2, 8, 'nav_barang', 'True', 'False', 'False', 'False'),
(117, 2, 8, 'nav_kategori_barang', 'True', 'False', 'False', 'False'),
(118, 2, 8, 'nav_satuan', 'True', 'False', 'False', 'False'),
(119, 2, 8, 'nav_supplier', 'True', 'False', 'False', 'False'),
(120, 2, 8, 'nav_identitas', 'True', 'False', 'False', 'False'),
(121, 2, 8, 'nav_profile', 'True', 'False', 'False', 'False'),
(122, 2, 8, 'nav_pengguna', 'True', 'False', 'False', 'False'),
(123, 2, 8, 'nav_hak_akses', 'True', 'False', 'False', 'False'),
(124, 2, 8, 'nav_setting_harga', 'True', 'False', 'False', 'False'),
(125, 2, 8, 'nav_penjualan', 'True', 'False', 'False', 'False'),
(126, 2, 8, 'nav_pembelian', 'True', 'False', 'False', 'False'),
(127, 2, 8, 'nav_hapus_penjualan', 'True', 'False', 'False', 'False'),
(128, 2, 8, 'nav_hapus_pembelian', 'True', 'False', 'False', 'False'),
(129, 2, 8, 'nav_laporan_pembelian', 'True', 'False', 'False', 'False'),
(130, 2, 8, 'nav_laporan_penjualan', 'True', 'False', 'False', 'False'),
(131, 2, 8, 'nav_import_db', 'True', 'False', 'False', 'False'),
(132, 2, 8, 'nav_reset_data', 'True', 'False', 'False', 'False'),
(133, 2, 8, 'nav_export_db', 'True', 'False', 'False', 'False'),
(134, 2, 8, 'nav_logout', 'True', 'False', 'False', 'False'),
(135, 2, 7, 'nav_dashboard', 'True', 'False', 'False', 'False'),
(136, 2, 7, 'nav_barang', 'True', 'False', 'False', 'False'),
(137, 2, 7, 'nav_kategori_barang', 'True', 'False', 'False', 'False'),
(138, 2, 7, 'nav_satuan', 'True', 'False', 'False', 'False'),
(139, 2, 7, 'nav_supplier', 'True', 'False', 'False', 'False'),
(140, 2, 7, 'nav_identitas', 'True', 'False', 'False', 'False'),
(141, 2, 7, 'nav_profile', 'True', 'False', 'False', 'False'),
(142, 2, 7, 'nav_pengguna', 'True', 'False', 'False', 'False'),
(143, 2, 7, 'nav_hak_akses', 'True', 'False', 'False', 'False'),
(144, 2, 7, 'nav_setting_harga', 'True', 'False', 'False', 'False'),
(145, 2, 7, 'nav_penjualan', 'True', 'False', 'False', 'False'),
(146, 2, 7, 'nav_pembelian', 'True', 'False', 'False', 'False'),
(147, 2, 7, 'nav_hapus_penjualan', 'True', 'False', 'False', 'False'),
(148, 2, 7, 'nav_hapus_pembelian', 'True', 'False', 'False', 'False'),
(149, 2, 7, 'nav_laporan_pembelian', 'True', 'False', 'False', 'False'),
(150, 2, 7, 'nav_laporan_penjualan', 'True', 'False', 'False', 'False'),
(151, 2, 7, 'nav_import_db', 'True', 'False', 'False', 'False'),
(152, 2, 7, 'nav_reset_data', 'True', 'False', 'False', 'False'),
(153, 2, 7, 'nav_export_db', 'True', 'False', 'False', 'False'),
(154, 2, 7, 'nav_logout', 'True', 'False', 'False', 'False'),
(155, 1, 2, 'nav_menu', 'True', 'False', 'False', 'False'),
(156, 1, 2, 'nav_billing', 'True', 'True', 'False', 'False'),
(157, 1, 2, 'nav_hapus_penjualan', 'False', 'False', 'False', 'False'),
(158, 1, 2, 'nav_hapus_pembelian', 'False', 'False', 'False', 'False'),
(159, 1, 1, 'nav_menu', 'True', 'True', 'True', 'True'),
(160, 1, 1, 'nav_billing', 'True', 'True', 'True', 'True'),
(161, 1, 4, 'nav_menu', 'True', 'False', 'False', 'False'),
(162, 1, 4, 'nav_billing', 'True', 'True', 'False', 'False'),
(163, 1, 4, 'nav_hapus_penjualan', 'False', 'False', 'False', 'False'),
(164, 1, 4, 'nav_hapus_pembelian', 'False', 'False', 'False', 'False'),
(165, 1, 3, 'nav_menu', 'True', 'False', 'False', 'False'),
(166, 1, 3, 'nav_billing', 'True', 'True', 'False', 'False'),
(167, 1, 3, 'nav_hapus_penjualan', 'False', 'False', 'False', 'False'),
(168, 1, 3, 'nav_hapus_pembelian', 'False', 'False', 'False', 'False'),
(169, 2, 6, 'nav_menu', 'True', 'False', 'False', 'False'),
(170, 2, 6, 'nav_billing', 'True', 'True', 'False', 'False'),
(171, 2, 5, 'nav_menu', 'True', 'True', 'True', 'True'),
(172, 2, 5, 'nav_billing', 'True', 'True', 'True', 'True'),
(173, 2, 8, 'nav_menu', 'True', 'False', 'False', 'False'),
(174, 2, 8, 'nav_billing', 'True', 'True', 'False', 'False'),
(175, 2, 7, 'nav_menu', 'True', 'False', 'False', 'False'),
(176, 2, 7, 'nav_billing', 'True', 'True', 'False', 'False');

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_harga`
--

DROP TABLE IF EXISTS `mediasoft_harga`;
CREATE TABLE `mediasoft_harga` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `id_barang` bigint(20) NOT NULL,
  `harga_barang` decimal(14,2) NOT NULL DEFAULT 0.00,
  `potongan` int(11) NOT NULL DEFAULT 0,
  `harga_modal` decimal(14,2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_harga`
--

INSERT INTO `mediasoft_harga` (`id`, `id_toko`, `id_barang`, `harga_barang`, `potongan`, `harga_modal`) VALUES
(1, 1, 1, 4000.00, 5, 3000.00),
(2, 1, 2, 15000.00, 0, 9000.00);

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_harga_temp`
--

DROP TABLE IF EXISTS `mediasoft_harga_temp`;
CREATE TABLE `mediasoft_harga_temp` (
  `kd_harga_temp` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `id_barang` bigint(20) NOT NULL,
  `harga_barang` decimal(14,2) NOT NULL DEFAULT 0.00,
  `harga_modal` decimal(14,2) NOT NULL DEFAULT 0.00,
  `potongan` int(11) NOT NULL DEFAULT 0,
  `nama_pengguna` varchar(50) DEFAULT NULL,
  `tgl_wkt_simpan` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_historiprint_gantishift`
--

DROP TABLE IF EXISTS `mediasoft_historiprint_gantishift`;
CREATE TABLE `mediasoft_historiprint_gantishift` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `tgl_wkt_print` datetime DEFAULT NULL,
  `username_print` varchar(50) DEFAULT NULL,
  `kd_print_ganti_shift` varchar(25) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_historiprint_gantishift`
--

INSERT INTO `mediasoft_historiprint_gantishift` (`id`, `id_toko`, `tgl_wkt_print`, `username_print`, `kd_print_ganti_shift`) VALUES
(1, 1, '2026-08-22 05:53:54', 'Pemilik Toko Demo', 'PRN-S-2608-00001'),
(2, 1, '2026-08-22 07:17:12', 'Pemilik Toko Demo', 'PRN-S-2608-00002'),
(3, 1, '2026-08-22 07:17:12', 'Pemilik Toko Demo', 'PRN-S-2608-00003');

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_historiprint_pemasukan`
--

DROP TABLE IF EXISTS `mediasoft_historiprint_pemasukan`;
CREATE TABLE `mediasoft_historiprint_pemasukan` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `tgl_wkt_print` datetime DEFAULT NULL,
  `username_print` varchar(50) DEFAULT NULL,
  `kd_print_masuk` varchar(25) NOT NULL,
  `dari_tanggal` date NOT NULL,
  `sampai_tanggal` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_historiprint_pemasukan`
--

INSERT INTO `mediasoft_historiprint_pemasukan` (`id`, `id_toko`, `tgl_wkt_print`, `username_print`, `kd_print_masuk`, `dari_tanggal`, `sampai_tanggal`) VALUES
(1, 1, '2026-08-22 05:53:54', 'Pemilik Toko Demo', 'PRN-M-2608-00001', '2026-08-01', '2026-08-22');

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_historiprint_pengeluaran`
--

DROP TABLE IF EXISTS `mediasoft_historiprint_pengeluaran`;
CREATE TABLE `mediasoft_historiprint_pengeluaran` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `tgl_wkt_print` datetime DEFAULT NULL,
  `username_print` varchar(50) DEFAULT NULL,
  `kd_print_keluar` varchar(25) NOT NULL,
  `dari_tanggal` date NOT NULL,
  `sampai_tanggal` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_histori_harga`
--

DROP TABLE IF EXISTS `mediasoft_histori_harga`;
CREATE TABLE `mediasoft_histori_harga` (
  `kd_histori_harga` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `id_barang` bigint(20) NOT NULL,
  `tgl_penetappan` datetime DEFAULT NULL,
  `harga_modal` decimal(14,2) NOT NULL DEFAULT 0.00,
  `harga_jual` decimal(14,2) NOT NULL DEFAULT 0.00,
  `disc` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_histori_harga`
--

INSERT INTO `mediasoft_histori_harga` (`kd_histori_harga`, `id_toko`, `id_barang`, `tgl_penetappan`, `harga_modal`, `harga_jual`, `disc`) VALUES
(1, 1, 1, '2026-08-22 05:10:52', 3000.00, 4000.00, 5),
(2, 1, 2, '2026-08-22 07:09:34', 0.00, 15000.00, 0);

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_identitas`
--

DROP TABLE IF EXISTS `mediasoft_identitas`;
CREATE TABLE `mediasoft_identitas` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `namatoko` varchar(255) NOT NULL,
  `alamattoko` text DEFAULT NULL,
  `nomortelptoko` varchar(30) DEFAULT NULL,
  `nomorwaowner` varchar(14) DEFAULT NULL,
  `alamatemailowner` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_identitas`
--

INSERT INTO `mediasoft_identitas` (`id`, `id_toko`, `namatoko`, `alamattoko`, `nomortelptoko`, `nomorwaowner`, `alamatemailowner`) VALUES
(1, 2, 'Toko Uji Coba Riko', NULL, NULL, NULL, 'uji@rikotest.com'),
(2, 1, 'Toko Demo MediaSoft Jaya', NULL, NULL, NULL, 'demo@mediasoft.test');

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_kategori_barang`
--

DROP TABLE IF EXISTS `mediasoft_kategori_barang`;
CREATE TABLE `mediasoft_kategori_barang` (
  `kd_kategori_barang` int(11) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `kategori_barang` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_kategori_barang`
--

INSERT INTO `mediasoft_kategori_barang` (`kd_kategori_barang`, `id_toko`, `kategori_barang`) VALUES
(1, 1, 'Makanan');

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_pembelian`
--

DROP TABLE IF EXISTS `mediasoft_pembelian`;
CREATE TABLE `mediasoft_pembelian` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `kd_tansaksi_beli` varchar(50) NOT NULL,
  `tgl_wkt_transaksi` datetime DEFAULT NULL,
  `deskripsi` varchar(255) DEFAULT NULL,
  `id_suplier` bigint(20) DEFAULT NULL,
  `username_transaksi` varchar(50) DEFAULT NULL,
  `total_qty` int(11) NOT NULL DEFAULT 0,
  `sub_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `yang_dibayar` decimal(14,2) NOT NULL DEFAULT 0.00,
  `kembalian` decimal(14,2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_pembelian`
--

INSERT INTO `mediasoft_pembelian` (`id`, `id_toko`, `kd_tansaksi_beli`, `tgl_wkt_transaksi`, `deskripsi`, `id_suplier`, `username_transaksi`, `total_qty`, `sub_total`, `yang_dibayar`, `kembalian`) VALUES
(1, 1, 'BELI-2608-00001', '2026-08-22 04:53:42', NULL, 1, 'Developer', 20, 60000.00, 60000.00, 0.00),
(2, 1, 'BELI-2608-00002', '2026-08-22 07:10:39', NULL, 1, 'Developer', 10, 90000.00, 90000.00, 0.00);

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_pembelian_detail`
--

DROP TABLE IF EXISTS `mediasoft_pembelian_detail`;
CREATE TABLE `mediasoft_pembelian_detail` (
  `kd_trans_beli_detail` bigint(20) NOT NULL,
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
  `tgl_waktu_input` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_pembelian_detail`
--

INSERT INTO `mediasoft_pembelian_detail` (`kd_trans_beli_detail`, `id_toko`, `id_pembelian`, `kd_tansaksi_beli`, `id_barang`, `kd_barang`, `harga_beli`, `qty`, `disc`, `harga_disc`, `total_harga_beli`, `nama_pengguna`, `tgl_waktu_input`) VALUES
(1, 1, 1, 'BELI-2608-00001', 1, NULL, 3000.00, 20, 0, 0.00, 60000.00, 'Developer', '2026-08-22 04:53:42'),
(2, 1, 2, 'BELI-2608-00002', 2, NULL, 9000.00, 10, 0, 0.00, 90000.00, 'Developer', '2026-08-22 07:10:39');

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_pengguna`
--

DROP TABLE IF EXISTS `mediasoft_pengguna`;
CREATE TABLE `mediasoft_pengguna` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `nama_pengguna` varchar(50) NOT NULL,
  `email` varchar(120) NOT NULL,
  `kata_sandi` varchar(255) NOT NULL,
  `nama_lengkap` varchar(50) DEFAULT NULL,
  `grup` varchar(50) NOT NULL DEFAULT 'KASIR',
  `tgl_wkt_simpan` datetime DEFAULT NULL,
  `tgl_wkt_edit` datetime DEFAULT NULL,
  `status_user` varchar(11) NOT NULL DEFAULT 'Aktif',
  `terakhir_login` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_pengguna`
--

INSERT INTO `mediasoft_pengguna` (`id`, `id_toko`, `nama_pengguna`, `email`, `kata_sandi`, `nama_lengkap`, `grup`, `tgl_wkt_simpan`, `tgl_wkt_edit`, `status_user`, `terakhir_login`) VALUES
(1, 1, 'owner', 'owner@toko-demo.test', '$2b$10$xYgwmVl6BYpZks5gpGUovuWuOu250hIf4Chkh0Y5upw72cJ0kqeGW', 'Pemilik Toko Demo', 'Developer', '2026-08-22 00:45:22', NULL, 'Aktif', '2026-08-22 07:19:13'),
(2, 2, 'owner', 'uji@rikotest.com', '$2b$10$/Z7e4IkIadR1mcbmfDct4OkiMDxGvwHjV4kPnch5ngnJ8/Jsv3ruy', 'Riko Tester', 'Developer', '2026-08-22 01:25:35', NULL, 'Aktif', '2026-08-22 06:42:55'),
(3, 1, 'sari', 'sari@toko-demo.test', '$2b$10$b.42.YY1AxfdQCycVTm8b.c3kcSPPakbDYZxIRSrve68JqvnxTawK', 'Sari Kasir', 'KASIR', '2026-08-22 06:42:15', NULL, 'Aktif', NULL);

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_pengguna_hak_akses`
--

DROP TABLE IF EXISTS `mediasoft_pengguna_hak_akses`;
CREATE TABLE `mediasoft_pengguna_hak_akses` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `id_pengguna` bigint(20) NOT NULL,
  `kd_hak` varchar(50) NOT NULL,
  `status` varchar(5) NOT NULL DEFAULT 'False'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_penjualan`
--

DROP TABLE IF EXISTS `mediasoft_penjualan`;
CREATE TABLE `mediasoft_penjualan` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `kd_tansaksi_jual` varchar(25) NOT NULL,
  `tgl_wkt_transaksi` datetime DEFAULT NULL,
  `deskripsi` varchar(255) DEFAULT NULL,
  `username_transaksi` varchar(50) DEFAULT NULL,
  `total_qty` int(11) NOT NULL DEFAULT 0,
  `sub_total` decimal(14,2) NOT NULL DEFAULT 0.00,
  `yang_dibayar` decimal(14,2) NOT NULL DEFAULT 0.00,
  `kembalian` decimal(14,2) NOT NULL DEFAULT 0.00,
  `jenis_pembayaran` varchar(20) NOT NULL DEFAULT 'TUNAI'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_penjualan`
--

INSERT INTO `mediasoft_penjualan` (`id`, `id_toko`, `kd_tansaksi_jual`, `tgl_wkt_transaksi`, `deskripsi`, `username_transaksi`, `total_qty`, `sub_total`, `yang_dibayar`, `kembalian`, `jenis_pembayaran`) VALUES
(2, 1, 'JUAL-2608-00002', '2026-08-22 04:54:30', NULL, 'Developer', 2, 7000.00, 10000.00, 3000.00, 'TUNAI');

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_penjualan_detail`
--

DROP TABLE IF EXISTS `mediasoft_penjualan_detail`;
CREATE TABLE `mediasoft_penjualan_detail` (
  `kd_trans_jual_detail` bigint(20) NOT NULL,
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
  `tgl_waktu_input` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_penjualan_detail`
--

INSERT INTO `mediasoft_penjualan_detail` (`kd_trans_jual_detail`, `id_toko`, `id_penjualan`, `kd_tansaksi_jual`, `id_barang`, `kd_barang`, `harga_modal`, `harga_jual`, `qty`, `disc`, `harga_disc`, `total_harga_jual`, `nama_pengguna`, `tgl_waktu_input`) VALUES
(1, 1, 1, 'JUAL-2608-00001', 1, NULL, 0.00, 0.00, 3, 10, 0.00, 0.00, 'Developer', '2026-08-22 04:53:42'),
(2, 1, 2, 'JUAL-2608-00002', 1, NULL, 0.00, 3500.00, 2, 0, 0.00, 7000.00, 'Developer', '2026-08-22 04:54:30'),
(3, 1, 3, 'JUAL-2608-00003', 2, NULL, 0.00, 15000.00, 3, 10, 4500.00, 40500.00, 'Developer', '2026-08-22 07:10:38');

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_penyetokkan`
--

DROP TABLE IF EXISTS `mediasoft_penyetokkan`;
CREATE TABLE `mediasoft_penyetokkan` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `kd_penyetokkan` varchar(50) NOT NULL,
  `tgl_wkt_nyetok` datetime DEFAULT NULL,
  `username_nyetok` varchar(50) DEFAULT NULL,
  `total_inputan_nyetok` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_penyetokkan`
--

INSERT INTO `mediasoft_penyetokkan` (`id`, `id_toko`, `kd_penyetokkan`, `tgl_wkt_nyetok`, `username_nyetok`, `total_inputan_nyetok`) VALUES
(1, 1, 'NYETOK-2608-00001', '2026-08-22 04:53:42', 'Developer', 5),
(6, 1, 'NYETOK-2608-00002', '2026-08-22 07:17:12', 'Developer', 2),
(7, 1, 'NYETOK-2608-00003', '2026-08-22 07:17:12', 'Developer', 3);

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_penyetokkan_detail`
--

DROP TABLE IF EXISTS `mediasoft_penyetokkan_detail`;
CREATE TABLE `mediasoft_penyetokkan_detail` (
  `kd_nyetok_detail` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `id_penyetokkan` bigint(20) NOT NULL,
  `kd_penyetokkan` varchar(50) DEFAULT NULL,
  `id_barang` bigint(20) NOT NULL,
  `kd_barang` varchar(25) DEFAULT NULL,
  `qty` int(11) NOT NULL DEFAULT 0,
  `stok_tersisa` int(11) NOT NULL DEFAULT 0,
  `total_stok` int(11) NOT NULL DEFAULT 0,
  `nama_pengguna` varchar(50) DEFAULT NULL,
  `tgl_wkt_input` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_penyetokkan_detail`
--

INSERT INTO `mediasoft_penyetokkan_detail` (`kd_nyetok_detail`, `id_toko`, `id_penyetokkan`, `kd_penyetokkan`, `id_barang`, `kd_barang`, `qty`, `stok_tersisa`, `total_stok`, `nama_pengguna`, `tgl_wkt_input`) VALUES
(1, 1, 1, 'NYETOK-2608-00001', 1, NULL, 5, 67, 72, 'Developer', '2026-08-22 04:53:42'),
(2, 1, 6, 'NYETOK-2608-00002', 2, NULL, 2, 40, 42, 'Developer', '2026-08-22 07:17:12'),
(3, 1, 7, 'NYETOK-2608-00003', 2, NULL, 3, 42, 45, 'Developer', '2026-08-22 07:17:12');

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_satuan`
--

DROP TABLE IF EXISTS `mediasoft_satuan`;
CREATE TABLE `mediasoft_satuan` (
  `kd_satuan` int(11) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `nama_satuan` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_satuan`
--

INSERT INTO `mediasoft_satuan` (`kd_satuan`, `id_toko`, `nama_satuan`) VALUES
(1, 1, 'Pcs'),
(3, 1, 'Probe');

-- --------------------------------------------------------

--
-- Struktur dari tabel `mediasoft_supplier`
--

DROP TABLE IF EXISTS `mediasoft_supplier`;
CREATE TABLE `mediasoft_supplier` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `kd_suplier` varchar(50) NOT NULL,
  `nama_suplier` varchar(150) NOT NULL,
  `alamat_suplier` varchar(255) DEFAULT NULL,
  `no_telp_hp` varchar(14) DEFAULT NULL,
  `tgl_wkt_simpan` datetime DEFAULT NULL,
  `tgl_wkt_edit` datetime DEFAULT NULL,
  `nama_pengguna` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `mediasoft_supplier`
--

INSERT INTO `mediasoft_supplier` (`id`, `id_toko`, `kd_suplier`, `nama_suplier`, `alamat_suplier`, `no_telp_hp`, `tgl_wkt_simpan`, `tgl_wkt_edit`, `nama_pengguna`) VALUES
(1, 1, 'SUP-2608-00001', 'CV Sumber Makmur', 'Jl. Industri No.5', '081234567890', '2026-08-22 04:13:02', NULL, 'Developer');

-- --------------------------------------------------------

--
-- Struktur dari tabel `saas_admin_platform`
--

DROP TABLE IF EXISTS `saas_admin_platform`;
CREATE TABLE `saas_admin_platform` (
  `id` bigint(20) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(120) NOT NULL,
  `kata_sandi` varchar(255) NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `saas_admin_platform`
--

INSERT INTO `saas_admin_platform` (`id`, `nama`, `email`, `kata_sandi`, `status_aktif`, `dibuat_pada`) VALUES
(1, 'Super Admin Platform', 'superadmin@mediasoft.test', '$2b$10$gLDKkw0WLw1LaJU81YNo1ujwcSEzD.gD8Rm7mL.gCTNMHfRwU88Xu', 1, '2026-08-22 00:58:07');

-- --------------------------------------------------------

--
-- Struktur dari tabel `saas_invoice`
--

DROP TABLE IF EXISTS `saas_invoice`;
CREATE TABLE `saas_invoice` (
  `id` bigint(20) NOT NULL,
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
  `dibuat_pada` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `saas_invoice`
--

INSERT INTO `saas_invoice` (`id`, `nomor_invoice`, `id_toko`, `id_langganan`, `periode`, `jumlah`, `total`, `status`, `jatuh_tempo`, `metode_pembayaran`, `bukti_bayaran`, `diverifikasi_oleh`, `verified_at`, `catatan`, `dibuat_pada`) VALUES
(1, 'INV-202608-0001', 1, 1, '2026-08', 99000.00, 99000.00, 'PAID', '2026-09-05', 'TRANSFER', 'bukti-bayar/INV-202608-0001-1787379666112.png', 1, '2026-08-22 06:21:06', NULL, '2026-08-22 06:21:05');

-- --------------------------------------------------------

--
-- Struktur dari tabel `saas_langganan`
--

DROP TABLE IF EXISTS `saas_langganan`;
CREATE TABLE `saas_langganan` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) NOT NULL,
  `id_paket` int(11) NOT NULL,
  `tgl_mulai` date NOT NULL,
  `tgl_berakhir` date NOT NULL,
  `status` enum('TRIAL','AKTIF','JATUH_TEMPO','EXPIRED','DIBATALKAN') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `saas_langganan`
--

INSERT INTO `saas_langganan` (`id`, `id_toko`, `id_paket`, `tgl_mulai`, `tgl_berakhir`, `status`) VALUES
(1, 1, 2, '2026-08-22', '2026-10-05', 'AKTIF'),
(2, 2, 2, '2026-08-22', '2026-09-05', 'TRIAL');

-- --------------------------------------------------------

--
-- Struktur dari tabel `saas_log_aktivitas`
--

DROP TABLE IF EXISTS `saas_log_aktivitas`;
CREATE TABLE `saas_log_aktivitas` (
  `id` bigint(20) NOT NULL,
  `id_toko` bigint(20) DEFAULT NULL,
  `actor` varchar(120) NOT NULL,
  `aksi` varchar(255) NOT NULL,
  `detail` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`detail`)),
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `saas_log_aktivitas`
--

INSERT INTO `saas_log_aktivitas` (`id`, `id_toko`, `actor`, `aksi`, `detail`, `created_at`) VALUES
(1, NULL, 'superadmin@mediasoft.test', 'REKENING_TAMBAH', '{\"id\":2,\"bank\":\"BCA\"}', '2026-08-22 06:21:05'),
(2, 1, 'superadmin@mediasoft.test', 'INVOICE_GENERATE', '{\"nomorInvoice\":\"INV-202608-0001\",\"total\":99000,\"sudahAda\":false,\"periode\":\"2026-08\"}', '2026-08-22 06:21:05'),
(3, 1, 'superadmin@mediasoft.test', 'INVOICE_VERIFIKASI', '{\"invoice\":\"INV-202608-0001\",\"perpanjangSampai\":\"2026-10-05\"}', '2026-08-22 06:21:06');

-- --------------------------------------------------------

--
-- Struktur dari tabel `saas_menu`
--

DROP TABLE IF EXISTS `saas_menu`;
CREATE TABLE `saas_menu` (
  `id` int(11) NOT NULL,
  `kode` varchar(50) NOT NULL,
  `label` varchar(100) NOT NULL,
  `ikon` varchar(60) NOT NULL DEFAULT 'fa-solid fa-circle',
  `url` varchar(120) DEFAULT NULL,
  `parent_id` int(11) DEFAULT NULL,
  `urutan` int(11) NOT NULL DEFAULT 0,
  `aktif` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `saas_menu`
--

INSERT INTO `saas_menu` (`id`, `kode`, `label`, `ikon`, `url`, `parent_id`, `urutan`, `aktif`) VALUES
(1, 'nav_dashboard', 'Dashboard', 'fa-solid fa-house', '/pos/dashboard', NULL, 1, 1),
(2, 'nav_barang', 'Barang', 'fa-solid fa-boxes-stacked', '/pos/barang', NULL, 2, 1),
(3, 'nav_kategori_barang', 'Kategori Barang', 'fa-solid fa-tags', '/pos/kategori', NULL, 3, 1),
(4, 'nav_satuan', 'Satuan', 'fa-solid fa-layer-group', '/pos/satuan', NULL, 4, 1),
(5, 'nav_supplier', 'Supplier', 'fa-solid fa-truck', '/pos/supplier', NULL, 5, 1),
(6, 'nav_setting_harga', 'Setting Harga', 'fa-solid fa-coins', '/pos/setting-harga', NULL, 6, 1),
(7, 'nav_penjualan', 'Penjualan', 'fa-solid fa-cart-shopping', '/pos/penjualan', NULL, 7, 1),
(8, 'nav_pembelian', 'Pembelian', 'fa-solid fa-bag-shopping', '/pos/pembelian', NULL, 8, 1),
(9, 'laporan', 'Laporan', 'fa-solid fa-chart-line', NULL, NULL, 9, 1),
(10, 'nav_laporan_penjualan', 'Laporan Penjualan', 'fa-solid fa-file-pdf', '/pos/laporan/penjualan', 9, 1, 1),
(11, 'nav_laporan_pembelian', 'Laporan Pembelian', 'fa-solid fa-file-invoice-dollar', '/pos/laporan/pembelian', 9, 2, 1),
(12, 'pengaturan', 'Pengaturan', 'fa-solid fa-gear', NULL, NULL, 10, 1),
(13, 'nav_identitas', 'Identitas Toko', 'fa-solid fa-id-card', '/pos/identitas', 12, 1, 1),
(14, 'nav_menu', 'Manajemen Menu', 'fa-solid fa-list-check', '/pos/menu', 12, 2, 1),
(15, 'nav_pengguna', 'Pengguna', 'fa-solid fa-users', '/pos/pengguna', 12, 3, 1),
(16, 'nav_hak_akses', 'Hak Akses', 'fa-solid fa-user-shield', '/pos/hak-akses', 12, 4, 1),
(17, 'nav_billing', 'Billing & Langganan', 'fa-solid fa-wallet', '/pos/billing', NULL, 11, 1),
(18, 'nav_profile', 'Profile', 'fa-solid fa-user-gear', '/pos/profile', NULL, 12, 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `saas_paket`
--

DROP TABLE IF EXISTS `saas_paket`;
CREATE TABLE `saas_paket` (
  `id` int(11) NOT NULL,
  `kode_paket` varchar(30) NOT NULL,
  `nama_paket` varchar(100) NOT NULL,
  `harga_bulanan` decimal(12,2) NOT NULL,
  `max_user` int(11) NOT NULL DEFAULT 3,
  `max_barang` int(11) NOT NULL DEFAULT 500,
  `fitur` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL DEFAULT '[]' CHECK (json_valid(`fitur`)),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `urutan` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `saas_paket`
--

INSERT INTO `saas_paket` (`id`, `kode_paket`, `nama_paket`, `harga_bulanan`, `max_user`, `max_barang`, `fitur`, `is_active`, `urutan`) VALUES
(1, 'BASIC', 'Basic', 49000.00, 3, 500, '[\"3 pengguna\",\"500 barang\",\"Kasir penjualan & pembelian\",\"Laporan dasar\",\"1 outlet\"]', 1, 1),
(2, 'PRO', 'Pro', 99000.00, 10, 5000, '[\"10 pengguna\",\"5.000 barang\",\"Semua fitur Basic\",\"Setting harga draft-terapkan\",\"Grafik laporan + export PDF\",\"Prioritas support\"]', 1, 2),
(3, 'BUSINESS', 'Business', 199000.00, 25, 25000, '[\"25 pengguna\",\"25.000 barang\",\"Semua fitur Pro\",\"Multi grup & hak akses lanjutan\",\"Support prioritas tertinggi\"]', 1, 3);

-- --------------------------------------------------------

--
-- Struktur dari tabel `saas_rekening`
--

DROP TABLE IF EXISTS `saas_rekening`;
CREATE TABLE `saas_rekening` (
  `id` int(11) NOT NULL,
  `nama_bank` varchar(50) NOT NULL,
  `no_rekening` varchar(40) NOT NULL,
  `atas_nama` varchar(100) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `saas_rekening`
--

INSERT INTO `saas_rekening` (`id`, `nama_bank`, `no_rekening`, `atas_nama`, `is_active`) VALUES
(1, 'BCA', '0000000000', 'MediaSoft Solusindo', 0),
(2, 'BCA', '1234567890', 'MediaSoft Solusindo', 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `saas_toko`
--

DROP TABLE IF EXISTS `saas_toko`;
CREATE TABLE `saas_toko` (
  `id` bigint(20) NOT NULL,
  `slug` varchar(80) NOT NULL,
  `nama_toko` varchar(150) NOT NULL,
  `email_owner` varchar(120) NOT NULL,
  `telepon` varchar(20) DEFAULT NULL,
  `alamat` text DEFAULT NULL,
  `status` enum('TRIAL','AKTIF','SUSPENDED') NOT NULL DEFAULT 'TRIAL',
  `trial_sampai` datetime DEFAULT NULL,
  `dibuat_pada` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `saas_toko`
--

INSERT INTO `saas_toko` (`id`, `slug`, `nama_toko`, `email_owner`, `telepon`, `alamat`, `status`, `trial_sampai`, `dibuat_pada`) VALUES
(1, 'toko-demo', 'Toko Demo MediaSoft', 'demo@mediasoft.test', '081234567890', 'Jl. Contoh No. 1, Jakarta', 'AKTIF', '2026-09-05 00:45:22', '2026-08-22 00:45:22'),
(2, 'toko-uji-coba-riko', 'Toko Uji Coba Riko', 'uji@rikotest.com', NULL, NULL, 'TRIAL', '2026-09-05 01:25:35', '2026-08-22 01:25:35');

--
-- Indeks untuk tabel yang dibuang
--

--
-- Indeks untuk tabel `mediasoft_barang`
--
ALTER TABLE `mediasoft_barang`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_barang_toko_kd` (`id_toko`,`kd_barang`);

--
-- Indeks untuk tabel `mediasoft_grup_pengguna`
--
ALTER TABLE `mediasoft_grup_pengguna`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_grup_toko_nama` (`id_toko`,`nama_grup`);

--
-- Indeks untuk tabel `mediasoft_grup_pengguna_hak_akses`
--
ALTER TABLE `mediasoft_grup_pengguna_hak_akses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_grup_hak_akses` (`id_grup`,`menu_code`),
  ADD KEY `mediasoft_grup_pengguna_hak_akses_id_toko_saas_toko_id_fk` (`id_toko`);

--
-- Indeks untuk tabel `mediasoft_harga`
--
ALTER TABLE `mediasoft_harga`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_harga_toko_barang` (`id_toko`,`id_barang`);

--
-- Indeks untuk tabel `mediasoft_harga_temp`
--
ALTER TABLE `mediasoft_harga_temp`
  ADD PRIMARY KEY (`kd_harga_temp`);

--
-- Indeks untuk tabel `mediasoft_historiprint_gantishift`
--
ALTER TABLE `mediasoft_historiprint_gantishift`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_print_shift_toko_kd` (`id_toko`,`kd_print_ganti_shift`);

--
-- Indeks untuk tabel `mediasoft_historiprint_pemasukan`
--
ALTER TABLE `mediasoft_historiprint_pemasukan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_print_masuk_toko_kd` (`id_toko`,`kd_print_masuk`);

--
-- Indeks untuk tabel `mediasoft_historiprint_pengeluaran`
--
ALTER TABLE `mediasoft_historiprint_pengeluaran`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_print_keluar_toko_kd` (`id_toko`,`kd_print_keluar`);

--
-- Indeks untuk tabel `mediasoft_histori_harga`
--
ALTER TABLE `mediasoft_histori_harga`
  ADD PRIMARY KEY (`kd_histori_harga`);

--
-- Indeks untuk tabel `mediasoft_identitas`
--
ALTER TABLE `mediasoft_identitas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_identitas_toko` (`id_toko`);

--
-- Indeks untuk tabel `mediasoft_kategori_barang`
--
ALTER TABLE `mediasoft_kategori_barang`
  ADD PRIMARY KEY (`kd_kategori_barang`);

--
-- Indeks untuk tabel `mediasoft_pembelian`
--
ALTER TABLE `mediasoft_pembelian`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_pembelian_toko_kd` (`id_toko`,`kd_tansaksi_beli`);

--
-- Indeks untuk tabel `mediasoft_pembelian_detail`
--
ALTER TABLE `mediasoft_pembelian_detail`
  ADD PRIMARY KEY (`kd_trans_beli_detail`);

--
-- Indeks untuk tabel `mediasoft_pengguna`
--
ALTER TABLE `mediasoft_pengguna`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_pengguna_email` (`email`),
  ADD UNIQUE KEY `uq_pengguna_toko_nama` (`id_toko`,`nama_pengguna`);

--
-- Indeks untuk tabel `mediasoft_pengguna_hak_akses`
--
ALTER TABLE `mediasoft_pengguna_hak_akses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_pengguna_hak` (`id_pengguna`,`kd_hak`);

--
-- Indeks untuk tabel `mediasoft_penjualan`
--
ALTER TABLE `mediasoft_penjualan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_penjualan_toko_kd` (`id_toko`,`kd_tansaksi_jual`);

--
-- Indeks untuk tabel `mediasoft_penjualan_detail`
--
ALTER TABLE `mediasoft_penjualan_detail`
  ADD PRIMARY KEY (`kd_trans_jual_detail`);

--
-- Indeks untuk tabel `mediasoft_penyetokkan`
--
ALTER TABLE `mediasoft_penyetokkan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_nyetok_toko_kd` (`id_toko`,`kd_penyetokkan`);

--
-- Indeks untuk tabel `mediasoft_penyetokkan_detail`
--
ALTER TABLE `mediasoft_penyetokkan_detail`
  ADD PRIMARY KEY (`kd_nyetok_detail`);

--
-- Indeks untuk tabel `mediasoft_satuan`
--
ALTER TABLE `mediasoft_satuan`
  ADD PRIMARY KEY (`kd_satuan`);

--
-- Indeks untuk tabel `mediasoft_supplier`
--
ALTER TABLE `mediasoft_supplier`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_supplier_toko_kd` (`id_toko`,`kd_suplier`);

--
-- Indeks untuk tabel `saas_admin_platform`
--
ALTER TABLE `saas_admin_platform`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_admin_platform_email` (`email`);

--
-- Indeks untuk tabel `saas_invoice`
--
ALTER TABLE `saas_invoice`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_invoice_nomor` (`nomor_invoice`);

--
-- Indeks untuk tabel `saas_langganan`
--
ALTER TABLE `saas_langganan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_langganan_toko_mulai` (`id_toko`,`tgl_mulai`);

--
-- Indeks untuk tabel `saas_log_aktivitas`
--
ALTER TABLE `saas_log_aktivitas`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `saas_menu`
--
ALTER TABLE `saas_menu`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_menu_kode` (`kode`),
  ADD KEY `fk_menu_parent` (`parent_id`);

--
-- Indeks untuk tabel `saas_paket`
--
ALTER TABLE `saas_paket`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `saas_paket_kode_paket_unique` (`kode_paket`);

--
-- Indeks untuk tabel `saas_rekening`
--
ALTER TABLE `saas_rekening`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `saas_toko`
--
ALTER TABLE `saas_toko`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_saas_toko_slug` (`slug`),
  ADD UNIQUE KEY `uq_saas_toko_email_owner` (`email_owner`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `mediasoft_barang`
--
ALTER TABLE `mediasoft_barang`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_grup_pengguna`
--
ALTER TABLE `mediasoft_grup_pengguna`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_grup_pengguna_hak_akses`
--
ALTER TABLE `mediasoft_grup_pengguna_hak_akses`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=177;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_harga`
--
ALTER TABLE `mediasoft_harga`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_harga_temp`
--
ALTER TABLE `mediasoft_harga_temp`
  MODIFY `kd_harga_temp` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_historiprint_gantishift`
--
ALTER TABLE `mediasoft_historiprint_gantishift`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_historiprint_pemasukan`
--
ALTER TABLE `mediasoft_historiprint_pemasukan`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_historiprint_pengeluaran`
--
ALTER TABLE `mediasoft_historiprint_pengeluaran`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_histori_harga`
--
ALTER TABLE `mediasoft_histori_harga`
  MODIFY `kd_histori_harga` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_identitas`
--
ALTER TABLE `mediasoft_identitas`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_kategori_barang`
--
ALTER TABLE `mediasoft_kategori_barang`
  MODIFY `kd_kategori_barang` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_pembelian`
--
ALTER TABLE `mediasoft_pembelian`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_pembelian_detail`
--
ALTER TABLE `mediasoft_pembelian_detail`
  MODIFY `kd_trans_beli_detail` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_pengguna`
--
ALTER TABLE `mediasoft_pengguna`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_pengguna_hak_akses`
--
ALTER TABLE `mediasoft_pengguna_hak_akses`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_penjualan`
--
ALTER TABLE `mediasoft_penjualan`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_penjualan_detail`
--
ALTER TABLE `mediasoft_penjualan_detail`
  MODIFY `kd_trans_jual_detail` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_penyetokkan`
--
ALTER TABLE `mediasoft_penyetokkan`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_penyetokkan_detail`
--
ALTER TABLE `mediasoft_penyetokkan_detail`
  MODIFY `kd_nyetok_detail` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_satuan`
--
ALTER TABLE `mediasoft_satuan`
  MODIFY `kd_satuan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `mediasoft_supplier`
--
ALTER TABLE `mediasoft_supplier`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `saas_admin_platform`
--
ALTER TABLE `saas_admin_platform`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `saas_invoice`
--
ALTER TABLE `saas_invoice`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `saas_langganan`
--
ALTER TABLE `saas_langganan`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `saas_log_aktivitas`
--
ALTER TABLE `saas_log_aktivitas`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `saas_menu`
--
ALTER TABLE `saas_menu`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT untuk tabel `saas_paket`
--
ALTER TABLE `saas_paket`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `saas_rekening`
--
ALTER TABLE `saas_rekening`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `saas_toko`
--
ALTER TABLE `saas_toko`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `mediasoft_barang`
--
ALTER TABLE `mediasoft_barang`
  ADD CONSTRAINT `mediasoft_barang_id_toko_saas_toko_id_fk` FOREIGN KEY (`id_toko`) REFERENCES `saas_toko` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

--
-- Ketidakleluasaan untuk tabel `mediasoft_grup_pengguna`
--
ALTER TABLE `mediasoft_grup_pengguna`
  ADD CONSTRAINT `mediasoft_grup_pengguna_id_toko_saas_toko_id_fk` FOREIGN KEY (`id_toko`) REFERENCES `saas_toko` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

--
-- Ketidakleluasaan untuk tabel `mediasoft_grup_pengguna_hak_akses`
--
ALTER TABLE `mediasoft_grup_pengguna_hak_akses`
  ADD CONSTRAINT `mediasoft_grup_pengguna_hak_akses_id_toko_saas_toko_id_fk` FOREIGN KEY (`id_toko`) REFERENCES `saas_toko` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

--
-- Ketidakleluasaan untuk tabel `saas_menu`
--
ALTER TABLE `saas_menu`
  ADD CONSTRAINT `fk_menu_parent` FOREIGN KEY (`parent_id`) REFERENCES `saas_menu` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
