<?php
// api/update_goal.php
require_once '../config/database.php';
requireLogin();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $user_id = getCurrentUserId();
    $goal_id = intval($_POST['goal_id']);
    $amount = floatval($_POST['amount']);
    
    $sql = "UPDATE saving_goals 
            SET current_amount = current_amount + ?,
                status = CASE 
                    WHEN current_amount + ? >= target_amount THEN 'completed'
                    ELSE status 
                END
            WHERE goal_id = ? AND user_id = ?";
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ddii", $amount, $amount, $goal_id, $user_id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Goal updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update goal']);
    }
}
?>
