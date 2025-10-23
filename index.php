<?php
// index.php - Main Entry Point
session_start();

// Include configuration
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';

// Check if user is logged in
$isLoggedIn = isset($_SESSION['user_id']);

// If logged in, redirect to dashboard
if ($isLoggedIn) {
    header('Location: pages/dashboard.php');
    exit;
}

// Otherwise, show login page
header('Location: login.php');
exit;
?>