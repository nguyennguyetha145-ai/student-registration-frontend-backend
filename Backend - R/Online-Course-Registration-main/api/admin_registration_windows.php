<?php
header('Content-Type: application/json');

// Kết nối DB
$mysqli = new mysqli("localhost", "root", "", "online_course_reg");
if ($mysqli->connect_errno) {
    echo json_encode(["success" => false, "message" => "DB connection failed"]);
    exit;
}

// Đọc method + body JSON
$method = $_SERVER['REQUEST_METHOD'];
$raw = file_get_contents("php://input");
$data = json_decode($raw, true) ?? [];

// GET: lấy toàn bộ windows cho trang Admin
if ($method === 'GET') {
    $result = $mysqli->query("SELECT * FROM registration_windows ORDER BY academic_year DESC, semester ASC");
    $windows = [];
    while ($row = $result->fetch_assoc()) {
        $windows[] = [
            "id" => (int)$row["id"],
            "academicYear" => $row["academic_year"],
            "semester" => $row["semester"],
            "regStart" => $row["reg_start"],
            "regEnd" => $row["reg_end"],
            "addDropDeadline" => $row["add_drop_deadline"],
            "status" => $row["status"],
        ];
    }
    echo json_encode(["success" => true, "windows" => $windows]);
    exit;
}

// POST: create / delete / update_status
if ($method === 'POST') {
    $action = $data['action'] ?? '';

    if ($action === 'create') {
        $w = $data['window'] ?? [];

        $academicYear = $mysqli->real_escape_string($w['academicYear'] ?? '');
        $semester     = (int)($w['semester'] ?? 1);
        $regStart     = $mysqli->real_escape_string($w['regStart'] ?? '');
        $regEnd       = $mysqli->real_escape_string($w['regEnd'] ?? '');
        $addDrop      = $mysqli->real_escape_string($w['addDropDeadline'] ?? '');
        $status       = $mysqli->real_escape_string($w['status'] ?? 'Open');

        $sql = "INSERT INTO registration_windows
                (academic_year, semester, reg_start, reg_end, add_drop_deadline, status)
                VALUES ('$academicYear', $semester, '$regStart', '$regEnd',
                        " . ($addDrop ? "'$addDrop'" : "NULL") . ", '$status')";
        if ($mysqli->query($sql)) {
            $id = $mysqli->insert_id;
            echo json_encode([
                "success" => true,
                "id" => $id,
                "window" => [
                    "id" => $id,
                    "academicYear" => $academicYear,
                    "semester" => $semester,
                    "regStart" => $regStart,
                    "regEnd" => $regEnd,
                    "addDropDeadline" => $addDrop ?: null,
                    "status" => $status,
                ]
            ]);
        } else {
            echo json_encode(["success" => false, "message" => "Insert failed"]);
        }
        exit;
    }

    if ($action === 'delete') {
        $id = (int)($data['id'] ?? 0);
        if ($id <= 0) {
            echo json_encode(["success" => false, "message" => "Invalid id"]);
            exit;
        }
        $mysqli->query("DELETE FROM registration_windows WHERE id = $id");
        echo json_encode(["success" => true]);
        exit;
    }

    if ($action === 'update_status') {
        $id = (int)($data['id'] ?? 0);
        $status = $mysqli->real_escape_string($data['status'] ?? 'Open');
        if ($id <= 0) {
            echo json_encode(["success" => false, "message" => "Invalid id"]);
            exit;
        }
        $mysqli->query("UPDATE registration_windows SET status = '$status' WHERE id = $id");
        echo json_encode(["success" => true]);
        exit;
    }

    echo json_encode(["success" => false, "message" => "Unknown action"]);
    exit;
}

echo json_encode(["success" => false, "message" => "Unsupported method"]);
