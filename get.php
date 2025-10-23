<?php
require_once __DIR__ . '/../database.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'User not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];

// Optional filters (for future enhancements)
$type = $_GET['type'] ?? 'all';
$category = $_GET['category'] ?? 'all';
$method = $_GET['method'] ?? 'all';
$view = $_GET['view'] ?? 'this_week';

// Build WHERE conditions
$conditions = ["t.user_id = ?"];
$params = [$user_id];
$types = "i";

// Filter by transaction type
if ($type !== 'all') {
    $conditions[] = "t.transaction_type = ?";
    $params[] = $type;
    $types .= "s";
}

// Filter by category
if ($category !== 'all') {
    $conditions[] = "t.category_id = ?";
    $params[] = $category;
    $types .= "i";
}

// Filter by payment method
if ($method !== 'all') {
    $conditions[] = "t.payment_method = ?";
    $params[] = $method;
    $types .= "s";
}

// Filter by time range
switch ($view) {
    case 'today':
        $conditions[] = "DATE(t.transaction_date) = CURDATE()";
        break;
    case 'this_week':
        $conditions[] = "YEARWEEK(t.transaction_date, 1) = YEARWEEK(CURDATE(), 1)";
        break;
    case 'this_month':
        $conditions[] = "MONTH(t.transaction_date) = MONTH(CURDATE()) AND YEAR(t.transaction_date) = YEAR(CURDATE())";
        break;
}

// Final SQL
$sql = "
    SELECT 
        t.transaction_id,
        t.transaction_type,
        t.amount,
        t.payment_method,
        t.description,
        t.transaction_date,
        c.category_name AS category_name
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.category_id
    WHERE " . implode(" AND ", $conditions) . "
    ORDER BY t.transaction_date DESC, t.created_at DESC
";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $conn->error]);
    exit;
}

$stmt->bind_param($types, ...$params);
$stmt->execute();
$result = $stmt->get_result();

$transactions = [];
while ($row = $result->fetch_assoc()) {
    $transactions[] = $row;
}

echo json_encode(['status' => 'success', 'transactions' => $transactions]);
$stmt->close();
