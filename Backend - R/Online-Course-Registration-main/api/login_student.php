<?php
// CORS
$origin = "http://localhost:5173";
header("Access-Control-Allow-Origin: $origin");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Preflight request (OPTIONS)
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

require_once "../includes/config.php";

// Read JSON or form-data
$input = json_decode(file_get_contents("php://input"), true);
if (!$input) {
    $input = $_POST;
}

$regno    = $input["regno"] ?? "";
$password = $input["password"] ?? "";

if (!$regno || !$password) {
    echo json_encode([
        "success" => false,
        "message" => "Reg no and password are required.",
    ]);
    exit;
}

$hashed = md5($password);

$query  = "SELECT * FROM students WHERE StudentRegno = ? AND password = ?";
$stmt   = mysqli_prepare($bd, $query);
mysqli_stmt_bind_param($stmt, "ss", $regno, $hashed);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$row    = mysqli_fetch_assoc($result);

if ($row) {
    echo json_encode([
        "success" => true,
        "student" => [
            "id"         => $row["id"],
            "regno"      => $row["StudentRegno"],
            "fullName"   => $row["studentName"],
            "department" => $row["department"] ?? "",
            "session"    => $row["session"] ?? "",
            "level"      => $row["level"] ?? "",
        ],
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Invalid student Reg no or password.",
    ]);
}
