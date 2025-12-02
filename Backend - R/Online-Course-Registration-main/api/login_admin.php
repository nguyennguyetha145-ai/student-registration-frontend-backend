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

$input = json_decode(file_get_contents("php://input"), true);
if (!$input) {
    $input = $_POST;
}

$username = $input["username"] ?? "";
$password = $input["password"] ?? "";

if (!$username || !$password) {
    echo json_encode([
        "success" => false,
        "message" => "Username and password are required.",
    ]);
    exit;
}

$hashed = md5($password);

$query  = "SELECT * FROM admin WHERE username = ? AND password = ?";
$stmt   = mysqli_prepare($bd, $query);
mysqli_stmt_bind_param($stmt, "ss", $username, $hashed);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$row    = mysqli_fetch_assoc($result);

if ($row) {
    echo json_encode([
        "success" => true,
        "admin"   => [
            "id"       => $row["id"],
            "username" => $row["username"],
            "role"     => "admin",
            "name"     => "Administrator",
        ],
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Invalid admin username or password.",
    ]);
}
