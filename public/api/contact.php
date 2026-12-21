<?php
declare(strict_types=1);

/**
 * Contact form + newsletter sign-up -> email to the shop owner (and an acknowledgement to the sender).
 *
 *   POST /api/contact.php  {"type":"contact","name","email","phone","subject","message"}
 *   POST /api/contact.php  {"type":"newsletter","email"}
 *
 * SMTP and recipient settings come from api/.env (see api/.env.example). Uses mailer.php.
 */

ini_set('display_errors', '0');
error_reporting(E_ALL);
header('Content-Type: application/json; charset=utf-8');
date_default_timezone_set('Asia/Kolkata');

$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
$originHost = $origin ? (string) parse_url($origin, PHP_URL_HOST) : '';
$serverHost = isset($_SERVER['HTTP_HOST']) ? preg_replace('/:\d+$/', '', (string) $_SERVER['HTTP_HOST']) : '';
if ($origin && ($originHost === $serverHost || in_array($originHost, array('localhost', '127.0.0.1'), true))) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}
if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    reply(405, array('success' => false, 'error' => 'Only POST allowed.'));
}

loadEnv();
require_once __DIR__ . '/mailer.php';

$data = array();
$raw = file_get_contents('php://input');
$type = isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : '';
if (stripos($type, 'application/json') !== false && is_string($raw) && $raw !== '') {
    $decoded = json_decode($raw, true);
    if (is_array($decoded)) {
        $data = $decoded;
    }
} else {
    $data = $_POST;
}

// Honeypot: real visitors never fill this hidden field.
if (field($data, 'website') !== '') {
    reply(200, array('success' => true, 'message' => 'Thank you.'));
}

throttle();

$kind = field($data, 'type') === 'newsletter' ? 'newsletter' : 'contact';
$email = field($data, 'email', 120);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    reply(422, array('success' => false, 'error' => 'Please enter a valid email address.'));
}

$brand = ne_env('MERCHANT_NAME', 'Supreme Cart');
$to = ne_env('CONTACT_NOTIFY_EMAIL', ne_env('MAIL_TO', ne_env('ORDER_NOTIFY_EMAIL', ne_env('MERCHANT_EMAIL'))));
if ($to === '') {
    reply(500, array('success' => false, 'error' => 'The site mailbox is not configured yet. Please call us instead.'));
}

if ($kind === 'newsletter') {
    $subject = 'New newsletter subscriber - ' . $brand;
    $html = layout('New newsletter subscriber', row('Email', $email) . row('Time', date('d M Y, h:i A')));
    $alt = "New newsletter subscriber: {$email}";
    $sent = deliverMail($to, $brand, $subject, $html, $alt, $email, '');
    if (!$sent) {
        error_log('[contact] newsletter mail failed: ' . ne_mail_last_error());
        reply(502, array('success' => false, 'error' => 'We could not subscribe you right now. Please try again later.'));
    }
    reply(200, array('success' => true, 'message' => 'Thank you for subscribing!'));
}

$name = field($data, 'name', 80);
$phone = field($data, 'phone', 25);
$subjectIn = field($data, 'subject', 120);
$message = field($data, 'message', 3000, true);
if ($name === '' || strlen($name) < 2) {
    reply(422, array('success' => false, 'error' => 'Please enter your name.'));
}
if ($phone !== '' && !preg_match('/^[0-9+()\-\s]{7,20}$/', $phone)) {
    reply(422, array('success' => false, 'error' => 'Please enter a valid phone number.'));
}
if (strlen($message) < 5) {
    reply(422, array('success' => false, 'error' => 'Please write your message.'));
}

$subject = 'Website enquiry' . ($subjectIn !== '' ? ': ' . $subjectIn : '') . ' - ' . $name;
$html = layout(
    'New website enquiry',
    row('Name', $name)
    . row('Email', $email)
    . row('Phone', $phone !== '' ? $phone : '-')
    . row('Subject', $subjectIn !== '' ? $subjectIn : '-')
    . row('Message', $message, true)
    . row('Received', date('d M Y, h:i A'))
);
$alt = "Name: {$name}\nEmail: {$email}\nPhone: {$phone}\nSubject: {$subjectIn}\n\n{$message}";
if (!deliverMail($to, $brand, $subject, $html, $alt, $email, $name)) {
    error_log('[contact] enquiry mail failed: ' . ne_mail_last_error());
    reply(502, array('success' => false, 'error' => 'Your message could not be sent. Please try again or call us.'));
}

// Best-effort acknowledgement to the sender (never blocks the response).
$ackHtml = layout(
    'We received your message',
    '<p style="margin:0 0 12px;">Hello ' . h($name) . ',</p>'
    . '<p style="margin:0 0 12px;">Thank you for contacting ' . h($brand) . '. We have received your message and will reply shortly.</p>'
    . row('Your message', $message, true)
);
deliverMail($email, $name, 'We received your message - ' . $brand, $ackHtml, "Hello {$name},\n\nThank you for contacting {$brand}. We have received your message and will reply shortly.", $to, $brand);

reply(200, array('success' => true, 'message' => 'Thank you! Your message has been sent. We will get back to you soon.'));

// ---------------------------------------------------------------------------------------------

function reply($code, $payload)
{
    http_response_code($code);
    echo json_encode($payload);
    exit;
}

function field($data, $key, $max = 200, $multiline = false)
{
    if (!isset($data[$key]) || is_array($data[$key])) {
        return '';
    }
    $value = (string) $data[$key];
    $value = str_replace("\0", '', $value);
    $value = $multiline ? preg_replace("/\r\n?/", "\n", $value) : preg_replace('/\s+/', ' ', $value);
    return substr(trim($value), 0, $max);
}

function h($s)
{
    return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
}

function row($label, $value, $multiline = false)
{
    $v = $multiline ? nl2br(h($value)) : h($value);
    return '<tr><td style="padding:8px 12px;border-bottom:1px solid #e8eddc;color:#6b7560;width:130px;vertical-align:top;">' . h($label)
        . '</td><td style="padding:8px 12px;border-bottom:1px solid #e8eddc;color:#1c2616;">' . $v . '</td></tr>';
}

function layout($title, $body)
{
    $brand = ne_env('MERCHANT_NAME', 'Supreme Cart');
    $accent = ne_env('MAIL_ACCENT', '#4f7a00');
    $inner = strpos($body, '<tr>') === 0 ? '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;">' . $body . '</table>' : $body;
    return '<div style="background:#f4f7ee;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;">'
        . '<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:10px;overflow:hidden;border:1px solid #e2e8d6;">'
        . '<div style="background:' . h($accent) . ';color:#fff;padding:16px 20px;font-size:18px;font-weight:bold;">' . h($brand) . '</div>'
        . '<div style="padding:20px;"><h2 style="margin:0 0 14px;font-size:17px;color:#1c2616;">' . h($title) . '</h2>' . $inner . '</div>'
        . '</div></div>';
}

/** Max 8 submissions per IP per 10 minutes (kept in the system temp folder). */
function throttle()
{
    $ip = isset($_SERVER['REMOTE_ADDR']) ? (string) $_SERVER['REMOTE_ADDR'] : 'x';
    $file = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'contact-rl-' . md5($ip . __DIR__);
    $now = time();
    $hits = array();
    if (is_file($file)) {
        $stored = json_decode((string) @file_get_contents($file), true);
        if (is_array($stored)) {
            foreach ($stored as $t) {
                if (is_int($t) && $t > $now - 600) {
                    $hits[] = $t;
                }
            }
        }
    }
    if (count($hits) >= 8) {
        reply(429, array('success' => false, 'error' => 'Too many messages. Please try again in a few minutes.'));
    }
    $hits[] = $now;
    @file_put_contents($file, json_encode($hits), LOCK_EX);
}

function loadEnv()
{
    $candidates = array(
        __DIR__ . DIRECTORY_SEPARATOR . '.env',
        dirname(__DIR__) . DIRECTORY_SEPARATOR . '.env',
        dirname(dirname(__DIR__)) . DIRECTORY_SEPARATOR . '.env',
    );
    foreach ($candidates as $path) {
        if (!is_file($path) || !is_readable($path)) {
            continue;
        }
        $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if (!is_array($lines)) {
            continue;
        }
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || strpos($line, '#') === 0 || strpos($line, '=') === false) {
                continue;
            }
            list($key, $value) = explode('=', $line, 2);
            $key = trim($key);
            $value = trim(trim($value), "\"'");
            if ($key === '') {
                continue;
            }
            if (!isset($_ENV[$key]) || $_ENV[$key] === '') {
                $_ENV[$key] = $value;
            }
            if (getenv($key) === false || getenv($key) === '') {
                putenv($key . '=' . $value);
            }
        }
    }
}
