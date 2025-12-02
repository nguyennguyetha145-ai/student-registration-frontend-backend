<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: GET, OPTIONS");

require_once "../includes/config.php";

$stats = [
    "studentsRegistered"  => 0,
    "totalEnrollments"    => 0,
    "openClassOfferings"  => 0,
    "nearCapacityClasses" => 0,
];

// ví dụ: tổng số sinh viên (tuỳ logic, có thể filter theo semester hiện tại)
$res = mysqli_query($bd, "SELECT COUNT(*) AS c FROM students");
if ($res && $row = mysqli_fetch_assoc($res)) {
    $stats["studentsRegistered"] = (int)$row["c"];
}

// ví dụ: tổng số lượt đăng ký
$res = mysqli_query($bd, "SELECT COUNT(*) AS c FROM courseenrolls");
if ($res && $row = mysqli_fetch_assoc($res)) {
    $stats["totalEnrollments"] = (int)$row["c"];
}

// TODO: tuỳ DB của bạn, bổ sung logic openClassOfferings, nearCapacityClasses
// Tạm để 0 nếu chưa có đủ dữ liệu
$stats["openClassOfferings"]  = 0;
$stats["nearCapacityClasses"] = 0;

// latest enrollments
$latest = [];
$sql = "
    SELECT 
        ce.id,
        ce.StudentRegno AS studentId,
        c.courseCode    AS courseCode,
        ce.classId      AS classId,
        DATE_FORMAT(ce.enrollDate, '%d/%m/%Y') AS enrollmentDate,
        ce.status       AS status
    FROM courseenrolls ce
    JOIN course c ON ce.course = c.id
    ORDER BY ce.enrollDate DESC
    LIMIT 5
";

$res = mysqli_query($bd, $sql);
if ($res) {
    while ($row = mysqli_fetch_assoc($res)) {
        $latest[] = [
            "id"             => (int)$row["id"],
            "studentId"      => $row["studentId"],
            "courseCode"     => $row["courseCode"],
            "classId"        => $row["classId"],
            "enrollmentDate" => $row["enrollmentDate"],
            "status"         => $row["status"],
        ];
    }
}

echo json_encode([
    "success"          => true,
    "stats"            => $stats,
    "latestEnrollments"=> $latest,
]);
