<?php
// api/delete_goal.php
require_once '../config/database.php';
requireLogin();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $user_id = getCurrentUserId();
    $goal_id = intval($_POST['goal_id']);
    
    $sql = "DELETE FROM saving_goals WHERE goal_id = ? AND user_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ii", $goal_id, $user_id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Goal deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to delete goal']);
    }
}
?>