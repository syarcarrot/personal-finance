<?php
// api/update_transaction.php
require_once '../config/database.php';
require_once '../includes/functions.php';
requireLogin();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $user_id = getCurrentUserId();
    $transaction_id = intval($_POST['transaction_id']);
    $category_id = intval($_POST['category_id']);
    $amount = floatval($_POST['amount']);
    $transaction_type = sanitize($_POST['transaction_type']);
    $payment_method = sanitize($_POST['payment_method']);
    $description = sanitize($_POST['description']);
    $transaction_date = sanitize($_POST['transaction_date']);
    
    $sql = "UPDATE transactions 
            SET category_id = ?, amount = ?, transaction_type = ?, payment_method = ?, description = ?, transaction_date = ?
            WHERE transaction_id = ? AND user_id = ?";
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("idssssis", $category_id, $amount, $transaction_type, $payment_method, $description, $transaction_date, $transaction_id, $user_id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Transaction updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update transaction']);
    }
}
?>