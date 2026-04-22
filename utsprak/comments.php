<?php
// ============================================================
//  comments.php  –  Backend API untuk Comment Section
//  Azira Kania Portfolio
// ============================================================

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

// ── DATABASE CONFIG ──────────────────────────────────────────
// Ganti nilai di bawah sesuai hosting / local MySQL kamu
define('DB_HOST', 'localhost');
define('DB_USER', 'root');         // ← ganti
define('DB_PASS', '');             // ← ganti
define('DB_NAME', 'azira_portfolio'); // ← ganti

// ── CONNECT ─────────────────────────────────────────────────
function getDB(): mysqli {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database connection failed.']);
        exit;
    }
    $conn->set_charset('utf8mb4');
    return $conn;
}

// ── CREATE TABLE (auto, sekali jalan) ───────────────────────
function ensureTable(mysqli $conn): void {
    $sql = "CREATE TABLE IF NOT EXISTS comments (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        name        VARCHAR(100)  NOT NULL,
        message     TEXT          NOT NULL,
        avatar_seed VARCHAR(50)   NOT NULL,
        likes       INT DEFAULT 0,
        created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";
    $conn->query($sql);
}

// ── SANITIZE ────────────────────────────────────────────────
function clean(string $str): string {
    return htmlspecialchars(strip_tags(trim($str)), ENT_QUOTES, 'UTF-8');
}

// ── ROUTER ──────────────────────────────────────────────────
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

$conn = getDB();
ensureTable($conn);

if ($method === 'GET' && $action === 'get') {
    // ── GET COMMENTS ──────────────────────────────────────
    $page     = max(1, (int)($_GET['page'] ?? 1));
    $limit    = 6;
    $offset   = ($page - 1) * $limit;

    $total    = $conn->query("SELECT COUNT(*) AS c FROM comments")->fetch_assoc()['c'];
    $result   = $conn->query(
        "SELECT id, name, message, avatar_seed, likes,
                DATE_FORMAT(created_at, '%d %b %Y') AS date
         FROM comments
         ORDER BY created_at DESC
         LIMIT $limit OFFSET $offset"
    );

    $comments = [];
    while ($row = $result->fetch_assoc()) {
        $comments[] = $row;
    }

    echo json_encode([
        'success'      => true,
        'comments'     => $comments,
        'total'        => (int)$total,
        'current_page' => $page,
        'total_pages'  => ceil($total / $limit),
    ]);

} elseif ($method === 'POST' && $action === 'post') {
    // ── POST COMMENT ──────────────────────────────────────
    $data = json_decode(file_get_contents('php://input'), true);

    $name    = clean($data['name']    ?? '');
    $message = clean($data['message'] ?? '');

    if (!$name || !$message) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Name and message are required.']);
        exit;
    }

    if (mb_strlen($name) > 100) {
        echo json_encode(['success' => false, 'message' => 'Name too long (max 100 chars).']);
        exit;
    }

    if (mb_strlen($message) > 1000) {
        echo json_encode(['success' => false, 'message' => 'Message too long (max 1000 chars).']);
        exit;
    }

    // Avatar seed: huruf pertama nama untuk dicombine di frontend
    $seed = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $name));

    $stmt = $conn->prepare(
        "INSERT INTO comments (name, message, avatar_seed) VALUES (?, ?, ?)"
    );
    $stmt->bind_param('sss', $name, $message, $seed);

    if ($stmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Comment posted!',
            'id'      => $conn->insert_id,
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to save comment.']);
    }

} elseif ($method === 'POST' && $action === 'like') {
    // ── LIKE COMMENT ──────────────────────────────────────
    $data = json_decode(file_get_contents('php://input'), true);
    $id   = (int)($data['id'] ?? 0);

    if (!$id) {
        echo json_encode(['success' => false, 'message' => 'Invalid ID.']);
        exit;
    }

    $conn->query("UPDATE comments SET likes = likes + 1 WHERE id = $id");
    $row = $conn->query("SELECT likes FROM comments WHERE id = $id")->fetch_assoc();

    echo json_encode(['success' => true, 'likes' => (int)$row['likes']]);

} else {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Unknown action.']);
}

$conn->close();
?>
