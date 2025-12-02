<?php
// CORS
$origin = "http://localhost:5173";
header("Access-Control-Allow-Origin: $origin");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Preflight
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

require_once "../includes/config.php";

$input       = json_decode(file_get_contents("php://input"), true);
if (!$input) {
    $input = $_POST;
}

$regno       = $input["regno"]       ?? "";
$oldPassword = $input["oldPassword"] ?? "";
$newPassword = $input["newPassword"] ?? "";

if (!$regno || !$oldPassword || !$newPassword) {
    echo json_encode([
        "success" => false,
        "message" => "Registration number, old password and new password are required.",
    ]);
    exit;
}

$oldHashed = md5($oldPassword);
$newHashed = md5($newPassword);

// Verify old password
$query  = "SELECT id FROM students WHERE StudentRegno = ? AND password = ?";
$stmt   = mysqli_prepare($bd, $query);
mysqli_stmt_bind_param($stmt, "ss", $regno, $oldHashed);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$row    = mysqli_fetch_assoc($result);

if (!$row) {
    echo json_encode([
        "success" => false,
        "message" => "Old password is incorrect.",
    ]);
    exit;
}

// Update password
$update = mysqli_prepare($bd, "UPDATE students SET password = ? WHERE StudentRegno = ?");
mysqli_stmt_bind_param($update, "ss", $newHashed, $regno);
mysqli_stmt_execute($update);

echo json_encode([
    "success" => true,
    "message" => "Password has been updated successfully.",
]);
