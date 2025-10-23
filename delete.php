<?php
// api/delete_transaction.php
require_once '../config/database.php';
requireLogin();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $user_id = getCurrentUserId();
    $transaction_id = intval($_POST['transaction_id']);
    
    $sql = "DELETE FROM transactions WHERE transaction_id = ? AND user_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ii", $transaction_id, $user_id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Transaction deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to delete transaction']);
    }
}
?>
