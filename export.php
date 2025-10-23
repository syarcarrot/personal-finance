<?php
// api/export.php
require_once '../config/database.php';
require_once '../includes/functions.php';
requireLogin();

$user_id = getCurrentUserId();
$format = $_GET['format'] ?? 'csv';
$start_date = $_GET['start_date'] ?? date('Y-m-01');
$end_date = $_GET['end_date'] ?? date('Y-m-d');

if ($format == 'csv') {
    exportToCSV($conn, $user_id, $start_date, $end_date);
}
?>