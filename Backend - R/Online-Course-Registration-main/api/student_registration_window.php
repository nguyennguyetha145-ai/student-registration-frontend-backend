<?php
header('Content-Type: application/json');
$mysqli = new mysqli("localhost", "root", "", "online_course_reg");
if ($mysqli->connect_errno) {
    echo json_encode(["success" => false, "message" => "DB connection failed"]);
    exit;
}

$year = $_GET['academicYear'] ?? '';
$semester = (int)($_GET['semester'] ?? 1);

$year = $mysqli->real_escape_string($year);

// Lấy window đang mở, ngày hiện tại nằm trong khoảng
$sql = "
    SELECT *
    FROM registration_windows
    WHERE academic_year = '$year'
      AND semester = $semester
      AND status = 'Open'
      AND CURDATE() BETWEEN reg_start AND reg_end
    LIMIT 1
";

$result = $mysqli->query($sql);

if ($row = $result->fetch_assoc()) {
    echo json_encode([
        "success" => true,
        "isRegistrationOpen" => true,
        "window" => [
            "academicYear" => $row["academic_year"],
            "semester" => $row["semester"],
            "regStart" => $row["reg_start"],
            "regEnd" => $row["reg_end"],
            "addDropDeadline" => $row["add_drop_deadline"],
            "status" => $row["status"]
        ]
    ]);
} else {
    echo json_encode([
        "success" => true,
        "isRegistrationOpen" => false
    ]);
}
