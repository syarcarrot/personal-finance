<?php
// api/get_trend_data.php
require_once '../config/database.php';
requireLogin();

header('Content-Type: application/json');

$user_id = getCurrentUserId();
$months = isset($_GET['months']) ? intval($_GET['months']) : 6;

$labels = [];
$income_data = [];
$expense_data = [];

for ($i = $months - 1; $i >= 0; $i--) {
    $date = new DateTime();
    $date->modify("-$i months");
    $month = $date->format('n');
    $year = $date->format('Y');
    
    $labels[] = $date->format('M Y');
    
    $sql = "SELECT 
                SUM(CASE WHEN transaction_type = 'income' THEN amount ELSE 0 END) as income,
                SUM(CASE WHEN transaction_type = 'expense' THEN amount ELSE 0 END) as expense
            FROM transactions
            WHERE user_id = ? AND YEAR(transaction_date) = ? AND MONTH(transaction_date) = ?";
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("iii", $user_id, $year, $month);
    $stmt->execute();
    $result = $stmt->get_result()->fetch_assoc();
    
    $income_data[] = floatval($result['income'] ?? 0);
    $expense_data[] = floatval($result['expense'] ?? 0);
}

echo json_encode([
    'success' => true,
    'labels' => $labels,
    'income' => $income_data,
    'expenses' => $expense_data
]);
?>