<?php
declare(strict_types=1);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

require_once __DIR__ . '/db.php';

if (!$pdo) {
    http_response_code(503);
    echo json_encode(['status' => 'error', 'message' => 'Database unavailable']);
    exit(0);
}

try {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `crm_leads` (
            `id` VARCHAR(64) PRIMARY KEY,
            `name` VARCHAR(255) NOT NULL,
            `email` VARCHAR(255) DEFAULT '',
            `phone` VARCHAR(100) DEFAULT '',
            `company` VARCHAR(255) DEFAULT '',
            `website_url` VARCHAR(500) DEFAULT '',
            `source` VARCHAR(64) DEFAULT 'Contact Form',
            `stage` VARCHAR(64) DEFAULT 'New Lead',
            `owner` VARCHAR(64) DEFAULT 'Unassigned',
            `plan_tier` VARCHAR(120) DEFAULT '3-Month Quarterly (₹40,000)',
            `deal_value` INT DEFAULT 0,
            `notes` TEXT,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX `idx_email` (`email`),
            INDEX `idx_stage` (`stage`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
} catch (\Throwable $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Schema init failed']);
    exit(0);
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $email = trim((string)($_GET['email'] ?? ''));
    if ($email !== '') {
        $stmt = $pdo->prepare("SELECT * FROM crm_leads WHERE LOWER(email) = LOWER(?) OR id = ? ORDER BY created_at DESC LIMIT 1");
        $stmt->execute([$email, $email]);
        $row = $stmt->fetch();
        echo json_encode(['status' => 'ok', 'lead' => $row ?: null]);
        exit(0);
    }
    $stmt = $pdo->query("SELECT * FROM crm_leads ORDER BY created_at DESC LIMIT 250");
    echo json_encode(['status' => 'ok', 'leads' => $stmt->fetchAll()]);
    exit(0);
}

$raw = file_get_contents('php://input');
$body = json_decode($raw ?: '{}', true);
if (!is_array($body)) $body = [];

if ($method === 'POST') {
    $id = (string)($body['id'] ?? ('lead-' . time() . '-' . bin2hex(random_bytes(3))));
    $stmt = $pdo->prepare("
        INSERT INTO crm_leads (id, name, email, phone, company, website_url, source, stage, owner, plan_tier, deal_value, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            name = VALUES(name), email = VALUES(email), phone = VALUES(phone),
            company = VALUES(company), website_url = VALUES(website_url),
            stage = VALUES(stage), owner = VALUES(owner), plan_tier = VALUES(plan_tier),
            deal_value = VALUES(deal_value), notes = VALUES(notes)
    ");
    $stmt->execute([
        $id,
        (string)($body['name'] ?? 'Website Visitor'),
        (string)($body['email'] ?? ''),
        (string)($body['phone'] ?? ''),
        (string)($body['company'] ?? ''),
        (string)($body['websiteUrl'] ?? $body['website_url'] ?? ''),
        (string)($body['source'] ?? 'Contact Form'),
        (string)($body['stage'] ?? 'New Lead'),
        (string)($body['owner'] ?? 'Unassigned'),
        (string)($body['planTier'] ?? $body['plan_tier'] ?? '3-Month Quarterly (₹40,000)'),
        (int)($body['dealValue'] ?? $body['deal_value'] ?? 0),
        (string)($body['notes'] ?? ''),
    ]);
    echo json_encode(['status' => 'ok', 'id' => $id]);
    exit(0);
}

if ($method === 'PATCH') {
    $id = (string)($body['id'] ?? '');
    if ($id === '') {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Missing id']);
        exit(0);
    }
    $fields = [];
    $params = [];
    $map = [
        'name' => 'name', 'email' => 'email', 'phone' => 'phone',
        'company' => 'company', 'websiteUrl' => 'website_url',
        'source' => 'source', 'stage' => 'stage', 'owner' => 'owner',
        'planTier' => 'plan_tier', 'dealValue' => 'deal_value', 'notes' => 'notes',
    ];
    foreach ($map as $jsKey => $col) {
        if (array_key_exists($jsKey, $body)) {
            $fields[] = "`$col` = ?";
            $params[] = $jsKey === 'dealValue' ? (int)$body[$jsKey] : (string)$body[$jsKey];
        }
    }
    if (!empty($fields)) {
        $params[] = $id;
        $stmt = $pdo->prepare("UPDATE crm_leads SET " . implode(', ', $fields) . " WHERE id = ?");
        $stmt->execute($params);
    }
    echo json_encode(['status' => 'ok']);
    exit(0);
}

if ($method === 'DELETE') {
    $id = (string)($body['id'] ?? $_GET['id'] ?? '');
    if ($id !== '') {
        $stmt = $pdo->prepare("DELETE FROM crm_leads WHERE id = ?");
        $stmt->execute([$id]);
    }
    echo json_encode(['status' => 'ok']);
    exit(0);
}

http_response_code(405);
echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
