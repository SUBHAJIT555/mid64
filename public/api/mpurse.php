<?php
declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
error_reporting(E_ALL);
header('Content-Type: application/json; charset=utf-8');

register_shutdown_function(function () {
    $error = error_get_last();
    if (!$error) {
        return;
    }
    $fatalTypes = array(E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR);
    if (!in_array($error['type'], $fatalTypes, true)) {
        return;
    }
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(500);
    }
    echo json_encode(array(
        'success' => false,
        'error' => 'Server error while processing payment.',
    ));
});

$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
$originHost = $origin ? (string) parse_url($origin, PHP_URL_HOST) : '';
$serverHost = isset($_SERVER['HTTP_HOST']) ? preg_replace('/:\d+$/', '', (string) $_SERVER['HTTP_HOST']) : '';
if ($origin && ($originHost === $serverHost || in_array($originHost, array('localhost', '127.0.0.1'), true))) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Max-Age: 86400');
if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

date_default_timezone_set('Asia/Kolkata');

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(array('success' => false, 'error' => 'Only POST allowed.'));
    exit;
}

loadEnvFiles();
require_once __DIR__ . '/mailer.php';
define('FD_API', true);
require_once __DIR__ . '/lib/pricing.php';
require_once __DIR__ . '/lib/credits.php';

$inputData = array();
$rawInput = file_get_contents('php://input');
$contentType = isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : '';
if (stripos($contentType, 'application/json') !== false && is_string($rawInput) && $rawInput !== '') {
    $decoded = json_decode($rawInput, true);
    if (is_array($decoded)) {
        $inputData = $decoded;
    }
} else {
    $inputData = $_POST;
}

if (!function_exists('openssl_encrypt')) {
    fail(500, 'PHP OpenSSL is required for payment encryption.');
}

$action = v('action', 'create_session');
try {
    if (isGatewayWebhook($inputData)) {
        handleGatewayWebhook();
    } elseif ($action === 'create_session') {
        startCheckoutPayment();
    } elseif ($action === 'quote') {
        quoteOrder();
    } elseif ($action === 'place_cod') {
        placeCodOrder();
    } elseif ($action === 'credit_purchase') {
        startCreditPurchase();
    } elseif ($action === 'credit_check') {
        checkCreditToken();
    } elseif ($action === 'status' || $action === 'confirm') {
        confirmPaymentStatus();
    } elseif ($action === 'webhook') {
        handleGatewayWebhook();
    } else {
        http_response_code(400);
        echo json_encode(array('success' => false, 'error' => 'Invalid action.'));
    }
} catch (FdCreditError $e) {
    fail($e->httpCode, $e->getMessage(), $e->extra);
}

function loadEnvFiles()
{
    $candidates = array(
        __DIR__ . DIRECTORY_SEPARATOR . '.env',
        __DIR__ . DIRECTORY_SEPARATOR . 'mpurse.env',
        dirname(__DIR__) . DIRECTORY_SEPARATOR . '.env',
        dirname(dirname(__DIR__)) . DIRECTORY_SEPARATOR . '.env',
        dirname(dirname(__DIR__)) . DIRECTORY_SEPARATOR . 'mpurse.env',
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
            $value = trim($value);
            $value = trim($value, "\"'");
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

function envVal($key, $default = '')
{
    if (isset($_ENV[$key]) && $_ENV[$key] !== '') {
        return (string) $_ENV[$key];
    }
    $fromEnv = getenv($key);
    if ($fromEnv !== false && $fromEnv !== '') {
        return (string) $fromEnv;
    }
    return $default;
}

function v($key, $default = '')
{
    global $inputData;
    if (!isset($inputData[$key])) {
        return $default;
    }
    if (is_array($inputData[$key])) {
        return $default;
    }
    $val = trim((string) $inputData[$key]);
    return $val !== '' ? $val : $default;
}

function fail($code, $error, $extra = array())
{
    // A checkout that reserved credits but couldn't start its UPI payment gives them back now.
    if (!empty($GLOBALS['fdReleaseOnFail'])) {
        $holdId = $GLOBALS['fdReleaseOnFail'];
        $GLOBALS['fdReleaseOnFail'] = '';
        try {
            fdReleaseHold($holdId, 'payment_not_started');
        } catch (Throwable $e) {
            error_log('[credits] could not release hold ' . $holdId . ': ' . $e->getMessage());
        }
    }
    http_response_code($code);
    echo json_encode(array_merge(array('success' => false, 'error' => $error), $extra));
    exit;
}

function ok($payload)
{
    echo json_encode(array_merge(array('success' => true), $payload));
    exit;
}

function clean($s)
{
    return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
}

/**
 * Folder for order JSON files. Uses api/data when PHP can write there; otherwise
 * falls back to a private folder outside public_html, then the system temp folder
 * (some hosts don't let PHP write inside public_html).
 */
function dataDir()
{
    static $chosen = null;
    if ($chosen !== null) {
        return $chosen;
    }
    $candidates = array(
        __DIR__ . DIRECTORY_SEPARATOR . 'data',
        dirname(dirname(__DIR__)) . DIRECTORY_SEPARATOR . 'orders-data',
        rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'orders-data-' . substr(md5(__DIR__), 0, 8),
    );
    foreach ($candidates as $dir) {
        if (!is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }
        if (is_dir($dir) && is_writable($dir)) {
            return $chosen = $dir;
        }
        error_log('[mpurse] order folder not writable: ' . $dir);
    }
    fail(500, 'Unable to store order details. Please allow PHP to write to public_html/api/data (permissions 755).');
}

function orderPath($orderId)
{
    return dataDir() . DIRECTORY_SEPARATOR . preg_replace('/[^A-Za-z0-9_-]/', '', $orderId) . '.json';
}

function saveOrder($order)
{
    $path = orderPath($order['order_id']);
    $json = json_encode($order, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    $ok = file_put_contents($path, $json, LOCK_EX);
    if ($ok === false) {
        fail(500, 'Unable to store order details.');
    }
}

function loadOrder($orderId)
{
    $path = orderPath($orderId);
    if (!is_file($path)) {
        return null;
    }
    $raw = file_get_contents($path);
    $data = json_decode((string) $raw, true);
    return is_array($data) ? $data : null;
}

function pruneOldOrders()
{
    $dir = dataDir();
    $files = glob($dir . DIRECTORY_SEPARATOR . '*.json');
    if (!is_array($files)) {
        return;
    }
    $cutoff = time() - (14 * 24 * 60 * 60);
    foreach ($files as $file) {
        if (is_file($file) && filemtime($file) < $cutoff) {
            @unlink($file);
        }
    }
}

function aesEncrypt($plainText, $base64Key)
{
    $key = base64_decode($base64Key, true);
    if ($key === false || strlen($key) !== 32) {
        fail(500, 'Payment encryption is not configured correctly.');
    }
    $iv = random_bytes(16);
    $cipher = openssl_encrypt($plainText, 'AES-256-CBC', $key, OPENSSL_RAW_DATA, $iv);
    if ($cipher === false) {
        fail(500, 'Unable to encrypt payment request.');
    }
    return base64_encode($iv . $cipher);
}

function aesDecrypt($encrypted, $base64Key)
{
    $key = base64_decode($base64Key, true);
    if ($key === false || strlen($key) !== 32) {
        return '';
    }
    $raw = base64_decode($encrypted, true);
    if ($raw === false || strlen($raw) < 17) {
        return '';
    }
    $iv = substr($raw, 0, 16);
    $cipher = substr($raw, 16);
    $plain = openssl_decrypt($cipher, 'AES-256-CBC', $key, OPENSSL_RAW_DATA, $iv);
    return is_string($plain) ? trim($plain) : '';
}

function mpurseKeys()
{
    $passKey = envVal('MPURSE_PASS_KEY');
    $clientId = envVal('MPURSE_CLIENT_ID');
    $clientSecret = envVal('MPURSE_CLIENT_SECRET');
    $aesKey = envVal('MPURSE_AES_KEY', envVal('MPURSE_ENCRYPTION_KEY'));
    $mid = envVal('MPURSE_MID');
    if ($passKey === '' || $clientId === '' || $clientSecret === '' || $aesKey === '' || $mid === '') {
        fail(500, 'Payment gateway is not configured.');
    }
    return array(
        'pass_key' => $passKey,
        'client_id' => $clientId,
        'client_secret' => $clientSecret,
        'aes_key' => $aesKey,
        'mid' => $mid,
    );
}

function headerSecrets($keys)
{
    $payload = json_encode(array(
        'client_id' => $keys['client_id'],
        'client_secret' => $keys['client_secret'],
        'epoch' => sprintf('%.0f', microtime(true) * 1000),
    ), JSON_UNESCAPED_SLASHES);
    return aesEncrypt($payload, $keys['aes_key']);
}

function siteUrl()
{
    $configured = rtrim(envVal('SITE_URL', ''), '/');
    if ($configured !== '') {
        return $configured;
    }
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower((string) $_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https')
        || (isset($_SERVER['SERVER_PORT']) && (string) $_SERVER['SERVER_PORT'] === '443');
    $host = isset($_SERVER['HTTP_HOST']) ? (string) $_SERVER['HTTP_HOST'] : '';
    if ($host === '') {
        return '';
    }
    return ($https ? 'https://' : 'http://') . $host;
}

function paymentMode()
{
    return 'web';
}

function firstHttpsUrl($value)
{
    if (is_string($value) && preg_match('#^https://#i', $value)) {
        return $value;
    }
    if (!is_array($value)) {
        return '';
    }
    foreach ($value as $item) {
        $found = firstHttpsUrl($item);
        if ($found !== '') {
            return $found;
        }
    }
    return '';
}

function withSessionId($url, $token)
{
    if ($url === '' || $token === '') {
        return $url;
    }
    $parts = parse_url($url);
    $query = array();
    if (!empty($parts['query'])) {
        parse_str($parts['query'], $query);
    }
    if (empty($query['id'])) {
        $query['id'] = $token;
    }
    if (empty($query['session_token'])) {
        $query['session_token'] = $token;
    }
    $host = isset($parts['host']) ? $parts['host'] : 'secure-sdk.mpurse.io';
    $scheme = isset($parts['scheme']) ? $parts['scheme'] : 'https';
    $path = isset($parts['path']) && $parts['path'] !== '' ? $parts['path'] : '/';
    return $scheme . '://' . $host . $path . '?' . http_build_query($query);
}

function hostedCheckoutUrl($session)
{
    if (!is_array($session)) {
        return '';
    }

    $token = gatewayText($session, array('session_token', 'sessionToken', 'id'));
    $sources = array($session);
    foreach (array('data', 'result', 'payload', 'sdk_payload') as $nested) {
        if (isset($session[$nested]) && is_array($session[$nested])) {
            $sources[] = $session[$nested];
            if (isset($session[$nested]['payload']) && is_array($session[$nested]['payload'])) {
                $sources[] = $session[$nested]['payload'];
            }
        }
    }

    $mode = paymentMode();
    $url = '';
    foreach ($sources as $source) {
        $links = isset($source['payment_links']) ? $source['payment_links'] : null;
        if (is_array($links)) {
            foreach (array($mode, strtoupper($mode), 'web', 'WEB', 'desktop', 'Desktop') as $key) {
                if (isset($links[$key])) {
                    $found = firstHttpsUrl($links[$key]);
                    if ($found !== '') {
                        $url = $found;
                        break 2;
                    }
                }
            }
            $found = firstHttpsUrl($links);
            if ($found !== '') {
                $url = $found;
                break;
            }
        } elseif (is_string($links)) {
            $found = firstHttpsUrl($links);
            if ($found !== '') {
                $url = $found;
                break;
            }
        }

        $direct = gatewayText($source, array('checkout_url', 'payment_url', 'redirect_url', 'paymentPageUrl'));
        if ($direct !== '' && preg_match('#^https://#i', $direct)) {
            $url = $direct;
            break;
        }
    }

    if ($url === '' && $token !== '') {
        $host = rtrim(envVal('MPURSE_CHECKOUT_HOST', 'https://secure-sdk.mpurse.io'), '/');
        $url = $host . '/?id=' . rawurlencode($token);
    }

    return withSessionId($url, $token);
}

function alphaName($value, $fallback)
{
    $clean = preg_replace('/[^A-Za-z]/', '', (string) $value);
    return $clean !== '' ? substr($clean, 0, 64) : $fallback;
}

function normalizePhone($value)
{
    $digits = preg_replace('/\D+/', '', (string) $value);
    if (strlen($digits) === 12 && strpos($digits, '91') === 0) {
        $digits = substr($digits, 2);
    }
    if (strlen($digits) === 11 && strpos($digits, '0') === 0) {
        $digits = substr($digits, 1);
    }
    return $digits;
}

function cartFail()
{
    fail(422, 'Some items in your bag are no longer available. Please review your bag.');
}

function inputArray($key)
{
    global $inputData;
    return isset($inputData[$key]) && is_array($inputData[$key]) ? $inputData[$key] : array();
}

/**
 * Prices the bag on the server and, when a credit token is given, works out the bonus
 * and how much of the token can be used. Token problems never block the order — they
 * just come back as `token_error` with no credits applied.
 * Returns array(pricing, tokenHash|null, tokenInfo|null, tokenError).
 */
function priceRequest()
{
    $customer = inputArray('customer');
    $mobile = normalizePhone(isset($customer['mobile']) && !is_array($customer['mobile']) ? (string) $customer['mobile'] : '');
    if (!preg_match('/^[6-9][0-9]{9}$/', $mobile)) {
        $mobile = '';
    }
    $creditUse = v('credit_use');
    if ($creditUse !== '' && !preg_match('/^[0-9]{1,7}$/', $creditUse)) {
        fail(422, 'Enter the credit amount to use in whole rupees.');
    }
    $pricing = fdPriceCart(inputArray('items'), v('referral_code'), time(), $mobile);
    $hash = null;
    $info = null;
    $tokenError = '';
    $tokenInput = v('credit_token');
    if ($tokenInput !== '') {
        list($hash, $info, $tokenError) = fdCheckToken($tokenInput);
        if ($tokenError !== '') {
            $hash = null;
        }
    }
    $pricing = fdApplyCredits($pricing, ($hash && $info) ? $info['available'] : 0, (int) $creditUse);
    return array($pricing, $hash, $info, $tokenError);
}

function quotePayload($pricing, $info, $tokenError)
{
    $lines = array();
    foreach ($pricing['lines'] as $l) {
        $lines[] = array('id' => $l['id'], 'type' => $l['type'], 'name' => $l['name'], 'quantity' => $l['quantity'], 'unit_price' => $l['unit_price'], 'line_total' => $l['line_total']);
    }
    return array(
        'lines' => $lines,
        'subtotal' => $pricing['subtotal'],
        'mrp_total' => $pricing['mrp_total'],
        'deal_savings' => $pricing['deal_savings'],
        'promotion' => $pricing['promotion'],
        'promo_discount' => $pricing['promo_discount'],
        'referral' => $pricing['referral'],
        'shipping' => isset($pricing['shipping']) ? $pricing['shipping'] : 0,
        'free_shipping_above' => isset($pricing['free_shipping_above']) ? $pricing['free_shipping_above'] : 0,
        'eligible_total' => $pricing['eligible_total'],
        'credit_bonus' => $pricing['credit_bonus'],
        'credits_applied' => $pricing['credits_applied'],
        'credits_max' => $pricing['credits_max'],
        'payable' => $pricing['payable'],
        'sale_active' => $pricing['sale_active'],
        'token' => ($info && $tokenError === '') ? $info : null,
        'token_error' => $tokenError,
    );
}

/** action=quote — the checkout page shows exactly these numbers. */
function quoteOrder()
{
    list($pricing, , $info, $tokenError) = priceRequest();
    ok(quotePayload($pricing, $info, $tokenError));
}

/** action=credit_check — balance lookup for one code the customer already has. */
function checkCreditToken()
{
    sweepExpiredHolds(1);
    list(, $info, $error) = fdCheckToken(v('credit_token'));
    if (!$info) {
        fail(404, $error);
    }
    ok(array('token' => $info, 'message' => $error));
}

/** Merchant details from .env (shown on the site via merchant.php and used in emails). */
function merchantName()
{
    $name = trim(envVal('MERCHANT_NAME'));
    return $name !== '' ? $name : 'Supreme Cart';
}

function curlJson($method, $url, $headers = array(), $body = null)
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        $opts = array(
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_CONNECTTIMEOUT => 15,
            CURLOPT_TIMEOUT => 30,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_CUSTOMREQUEST => $method,
        );
        if ($body !== null) {
            $opts[CURLOPT_POSTFIELDS] = $body;
        }
        curl_setopt_array($ch, $opts);
        $response = curl_exec($ch);
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);
        if ($response === false) {
            error_log('[mpurse] curl: ' . $curlError);
            fail(502, 'Unable to reach the payment gateway.');
        }
        $decoded = json_decode((string) $response, true);
        return array($httpCode, is_array($decoded) ? $decoded : array(), (string) $response);
    }

    $headerStr = implode("\r\n", $headers);
    $context = stream_context_create(array(
        'http' => array(
            'method' => $method,
            'header' => $headerStr,
            'content' => $body !== null ? $body : '',
            'timeout' => 30,
            'ignore_errors' => true,
        ),
    ));
    $response = @file_get_contents($url, false, $context);
    $httpCode = 0;
    if (isset($http_response_header) && is_array($http_response_header)) {
        foreach ($http_response_header as $line) {
            if (preg_match('/HTTP\/\S+\s+(\d+)/', $line, $m)) {
                $httpCode = (int) $m[1];
            }
        }
    }
    if ($response === false) {
        fail(502, 'Unable to reach the payment gateway.');
    }
    $decoded = json_decode((string) $response, true);
    return array($httpCode, is_array($decoded) ? $decoded : array(), (string) $response);
}

function decodeGatewayBody($decoded, $aesKey)
{
    if (isset($decoded['ResponseData']) && is_string($decoded['ResponseData'])) {
        $plain = aesDecrypt($decoded['ResponseData'], $aesKey);
        $end = max(strrpos($plain, '}'), strrpos($plain, ']'));
        if ($end !== false) {
            $plain = substr($plain, 0, $end + 1);
        }
        $parsed = json_decode($plain, true);
        if (is_array($parsed)) {
            return $parsed;
        }
    }
    return is_array($decoded) ? $decoded : array();
}

/** Customer details from the request. Credit purchases don't need an address. */
function collectCustomer($needAddress)
{
    global $inputData;
    $customer = (isset($inputData['customer']) && is_array($inputData['customer'])) ? $inputData['customer'] : array();
    $get = function ($key) use ($customer) {
        return (isset($customer[$key]) && !is_array($customer[$key])) ? trim((string) $customer[$key]) : '';
    };

    $fullName = preg_replace('/\s+/', ' ', $get('name'));
    $parts = preg_split('/\s+/', $fullName, 2);
    $email = $get('email');
    $phone = normalizePhone($get('mobile'));
    $address = preg_replace('/\s+/', ' ', $get('address'));

    if (strlen($fullName) < 2) {
        fail(422, 'Enter your full name.');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        fail(422, 'Enter a valid email address.');
    }
    if (!preg_match('/^[6-9][0-9]{9}$/', $phone)) {
        fail(422, 'Enter a valid 10-digit Indian mobile number.');
    }
    if ($needAddress && (strlen($address) < 10 || strlen($address) > 300)) {
        fail(422, 'Enter your full delivery address, including PIN code.');
    }
    $custName = trim(preg_replace('/[^A-Za-z ]/', '', $fullName));

    return array(
        'first_name' => isset($parts[0]) ? $parts[0] : '',
        'last_name' => isset($parts[1]) ? $parts[1] : '',
        'email' => $email,
        'phone' => $phone,
        'address' => $needAddress ? $address : '',
        'town' => '',
        'state' => '',
        'postcode' => '',
        'notes' => substr(preg_replace('/\s+/', ' ', $get('notes')), 0, 500),
        'cust_name' => substr($custName !== '' ? $custName : 'Customer', 0, 64),
    );
}

function newOrderId($prefix)
{
    return $prefix . strtoupper(bin2hex(random_bytes(8)));
}

/**
 * A merchandise checkout priced on the server. `amount` is what UPI must collect:
 * the remaining payable after promotion, credit bonus and credits.
 */
function collectCheckout()
{
    $customer = collectCustomer(true);
    list($pricing, $hash, $info, $tokenError) = priceRequest();
    if (v('credit_token') !== '' && $tokenError !== '') {
        fail(422, $tokenError, array('quote' => quotePayload($pricing, $info, $tokenError)));
    }
    $expected = v('expectedPayable');
    if (!ctype_digit($expected) || (int) $expected !== (int) $pricing['payable']) {
        fail(409, 'Prices, offers or your credit balance changed. Please review the updated total and try again.', array(
            'quote' => quotePayload($pricing, $info, $tokenError),
        ));
    }
    $items = array();
    foreach ($pricing['lines'] as $l) {
        $items[] = array('name' => $l['name'], 'quantity' => $l['quantity'], 'price' => number_format($l['unit_price'], 2, '.', ''), 'id' => $l['id']);
    }
    return array_merge($customer, array(
        'kind' => 'order',
        'items' => $items,
        'pricing' => $pricing,
        'token_hash' => $hash,
        'token_info' => $info,
        'amount' => number_format($pricing['payable'], 2, '.', ''),
        'order_id' => newOrderId('OR'),
        'description' => substr(merchantName() . ' order', 0, 50),
    ));
}

function billingOf($checkout)
{
    return array(
        'first_name' => $checkout['first_name'],
        'last_name' => $checkout['last_name'],
        'email' => $checkout['email'],
        'phone' => $checkout['phone'],
        'address' => $checkout['address'],
        'town' => $checkout['town'],
        'state' => $checkout['state'],
        'postcode' => $checkout['postcode'],
        'notes' => $checkout['notes'],
    );
}

/** Seconds a credit hold stays reserved: UPI QR expiry + a grace period. */
function creditHoldSeconds()
{
    return ((int) envVal('MPURSE_EXPIRY_MINUTES', '10') + (int) envVal('CREDIT_HOLD_GRACE_MINUTES', '20')) * 60;
}

function startCheckoutPayment()
{
    $method = strtolower(v('payment_method', 'upi'));
    if ($method === 'card' || $method === 'netbanking') {
        fail(422, 'Card and net banking are not available yet. Please pay with UPI.');
    }
    pruneOldOrders();
    sweepExpiredHolds(2);
    $checkout = collectCheckout();
    $pricing = $checkout['pricing'];
    $credits = (int) $pricing['credits_applied'];
    $extra = array(
        'kind' => 'order',
        'pricing' => fdSummary($pricing),
        'credit_token_hint' => $checkout['token_info'] ? $checkout['token_info']['hint'] : '',
        'promo_first_order' => !empty($pricing['referral']['first_order']) ? $pricing['referral']['code'] : '',
    );

    // Credits cover everything: no Rs 0 UPI payment — check and deduct in one locked step.
    if ($credits > 0 && (int) $pricing['payable'] === 0) {
        $idem = substr(preg_replace('/[^A-Za-z0-9_-]/', '', v('idempotency_key')), 0, 64);
        list($orderId, $after, $repeat) = fdRedeemNow($checkout['order_id'], $checkout['token_hash'], $credits, (int) $pricing['credit_bonus'], $idem);
        if (!$repeat) {
            $order = array_merge(array(
                'order_id' => $orderId,
                'amount' => '0.00',
                'mid' => '',
                'status' => 'PAID_WITH_CREDITS',
                'paid_by' => 'credits',
                'paid_at' => date('c'),
                'payment_method' => 'credits',
                'emailed' => false,
                'emailed_merchant' => false,
                'emailed_customer' => false,
                'created_at' => date('c'),
                'billing' => billingOf($checkout),
                'cart' => $checkout['items'],
            ), $extra);
            $order['credit_status'] = 'committed';
            recordFirstOrderPromo($order);
            emailPaidOrder($order, array());
            saveOrder($order);
        }
        ok(array('order_id' => $orderId, 'flow' => 'credits', 'amount' => '0.00', 'credits_applied' => $credits, 'token' => $after));
    }

    if ($credits > 0) {
        fdReserve($checkout['order_id'], $checkout['token_hash'], $credits, (int) $pricing['credit_bonus'], creditHoldSeconds());
        $GLOBALS['fdReleaseOnFail'] = $checkout['order_id'];
        $extra['credit_hold'] = $credits;
        $extra['credit_status'] = 'held';
    }
    createUpiPayment($checkout, $extra);
}

/**
 * action=place_cod - Cash on Delivery. The order is priced and validated on the server exactly
 * like an online order, saved, and emailed to the merchant and the customer. No gateway call.
 */
function placeCodOrder()
{
    if (envVal('COD_ENABLED', 'true') === 'false') {
        fail(422, 'Cash on Delivery is not available right now. Please pay online with UPI.');
    }
    pruneOldOrders();
    $checkout = collectCheckout();
    $pricing = $checkout['pricing'];
    $codMax = (int) envVal('COD_MAX_AMOUNT', '0');
    if ($codMax > 0 && (int) $pricing['payable'] > $codMax) {
        fail(422, 'Cash on Delivery is available for orders up to Rs ' . number_format($codMax) . '. Please pay online with UPI.');
    }
    $order = array(
        'order_id' => $checkout['order_id'],
        'kind' => 'order',
        'amount' => $checkout['amount'],
        'mid' => '',
        'status' => 'COD_PLACED',
        'paid_by' => 'cod',
        'payment_method' => 'cod',
        'placed_at' => date('c'),
        'emailed' => false,
        'emailed_merchant' => false,
        'emailed_customer' => false,
        'created_at' => date('c'),
        'billing' => billingOf($checkout),
        'cart' => $checkout['items'],
        'pricing' => fdSummary($pricing),
    );
    emailPaidOrder($order, array());
    saveOrder($order);
    ok(array('order_id' => $order['order_id'], 'flow' => 'cod', 'amount' => $checkout['amount'], 'pricing' => $order['pricing']));
}

/** action=credit_purchase — buy a store-credit token for any whole-rupee amount in range. */
function startCreditPurchase()
{
    $settings = fdCreditSettings();
    fdCreditSecret();                         // refuse to take money if credits can't be issued
    fdLedger(function () {
        return true;
    }, false);                                // ...or if the ledger is unreadable
    $raw = v('amount');
    if (!preg_match('/^[0-9]{1,7}$/', $raw)) {
        fail(422, 'Enter a whole rupee amount (no paise).');
    }
    $amount = (int) $raw;
    if ($amount < $settings['min'] || $amount > $settings['max']) {
        fail(422, 'Enter an amount between Rs ' . $settings['min'] . ' and Rs ' . $settings['max'] . '.');
    }
    if ($amount % $settings['step'] !== 0) {
        fail(422, 'Credits are sold in steps of Rs ' . $settings['step'] . '. Try Rs ' . (int) (round($amount / $settings['step']) * $settings['step']) . '.');
    }
    $bonus = fdTopupBonus($amount);
    pruneOldOrders();
    sweepExpiredHolds(1);
    $customer = collectCustomer(false);
    $checkout = array_merge($customer, array(
        'kind' => 'credit',
        'items' => array(array('name' => 'Prepaid credits (Rs ' . $amount . ')', 'quantity' => 1, 'price' => number_format($amount, 2, '.', ''))),
        'amount' => number_format($amount, 2, '.', ''),
        'order_id' => newOrderId('KP'),
        'description' => substr(merchantName() . ' prepaid credits', 0, 50),
    ));
    createUpiPayment($checkout, array('kind' => 'credit', 'credit_amount' => $amount, 'credit_bonus' => $bonus));
}

function postEncrypted($url, $keys, $payload)
{
    list($httpCode, $decoded) = curlJson(
        'POST',
        $url,
        array(
            'Content-Type: application/json',
            'pass_key: ' . $keys['pass_key'],
            'header_secrets: ' . headerSecrets($keys),
        ),
        json_encode(
            array('RequestData' => aesEncrypt(
                json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
                $keys['aes_key']
            )),
            JSON_UNESCAPED_SLASHES
        )
    );
    return array($httpCode, decodeGatewayBody($decoded, $keys['aes_key']), $decoded);
}

function normalizeUpiId($value)
{
    return strtolower(trim((string) $value));
}

function isValidUpiId($value)
{
    return (bool) preg_match('/^[a-z0-9.\-_]{2,256}@[a-z]{2,64}$/', normalizeUpiId($value));
}

function merchantPayeeName()
{
    $name = trim(envVal('MPURSE_PAYEE_NAME', merchantName()));
    return $name !== '' ? $name : merchantName();
}

function payeeForCheckout($checkout)
{
    return merchantVpa();
}

function merchantVpa()
{
    $vpa = normalizeUpiId(envVal('MPURSE_PAYEE_VPA'));
    return isValidUpiId($vpa) ? $vpa : '';
}

function vpaFromUpiUrl($url)
{
    if (!isUpiPayUrl($url)) {
        return '';
    }
    $parts = parse_url(trim((string) $url));
    if (empty($parts['query'])) {
        return '';
    }
    $query = array();
    parse_str($parts['query'], $query);
    $pa = isset($query['pa']) ? normalizeUpiId((string) $query['pa']) : '';
    return isValidUpiId($pa) ? $pa : '';
}

function resolvePayeeVpa($result, $intent, $qr)
{
    $configured = merchantVpa();
    if ($configured !== '') {
        return $configured;
    }
    $fromGateway = normalizeUpiId(gatewayText($result, array('payeeVPA', 'payee_vpa', 'payeeVpa', 'merchantVpa', 'vpa')));
    if (isValidUpiId($fromGateway)) {
        return $fromGateway;
    }
    foreach (array($intent, $qr) as $url) {
        $pa = vpaFromUpiUrl($url);
        if ($pa !== '') {
            return $pa;
        }
    }
    return '';
}

function isUpiPayUrl($value)
{
    return (bool) preg_match('#^upi://#i', trim((string) $value));
}

function rewriteUpiIntent($intent, $amount, $note, $orderId)
{
    $source = trim((string) $intent);
    if ($source === '' || !isUpiPayUrl($source)) {
        return $source;
    }

    $parts = parse_url($source);
    $query = array();
    if (!empty($parts['query'])) {
        parse_str($parts['query'], $query);
    }

    $configured = merchantVpa();
    if ($configured !== '') {
        $query['pa'] = $configured;
    }
    $query['pn'] = merchantPayeeName();
    if ($amount !== '' && (!isset($query['am']) || trim((string) $query['am']) === '')) {
        $query['am'] = $amount;
    }
    if (!isset($query['cu']) || trim((string) $query['cu']) === '') {
        $query['cu'] = 'INR';
    }
    if ($note !== '' && (!isset($query['tn']) || trim((string) $query['tn']) === '')) {
        $query['tn'] = substr($note, 0, 50);
    }
    if ($orderId !== '' && (!isset($query['tr']) || trim((string) $query['tr']) === '')) {
        $query['tr'] = $orderId;
    }

    $path = isset($parts['path']) && $parts['path'] !== '' ? $parts['path'] : 'pay';
    return 'upi://' . ltrim($path, '/') . '?' . http_build_query($query);
}

function createHostedSession($method)
{
    pruneOldOrders();
    $checkout = collectCheckout();
    $keys = mpurseKeys();
    $payload = array(
        'order_id' => $checkout['order_id'],
        'amount' => $checkout['amount'],
        'currency' => 'INR',
        'action' => 'paymentPage',
        'mode' => 'web',
        'mid' => $keys['mid'],
        'return_url' => siteUrl() . '/checkout/pay/?order_id=' . rawurlencode($checkout['order_id']),
        'customer_id' => $checkout['order_id'],
        'customer_email' => substr($checkout['email'], 0, 128),
        'customer_phone' => $checkout['phone'],
        'first_name' => alphaName($checkout['first_name'], 'Customer'),
        'last_name' => alphaName($checkout['last_name'], 'User'),
        'description' => $checkout['description'],
    );

    $url = envVal(
        'MPURSE_SESSION_URL',
        'https://api-prod.mpurse.io/encrV2/mpurse/super-switch/v1/payments/session'
    );
    list($httpCode, $session, $decoded) = postEncrypted($url, $keys, $payload);
    $checkoutUrl = hostedCheckoutUrl($session);

    if ($checkoutUrl === '' || $httpCode >= 400) {
        $message = 'Unable to start card / net banking payment. Please try UPI or try again.';
        if (isset($session['message']) && is_string($session['message'])) {
            $message = $session['message'];
        } elseif (isset($decoded['message']) && is_string($decoded['message'])) {
            $message = $decoded['message'];
        }
        fail(502, $message);
    }

    saveOrder(array(
        'order_id' => $checkout['order_id'],
        'amount' => $checkout['amount'],
        'mid' => $keys['mid'],
        'status' => isset($session['status']) ? (string) $session['status'] : 'NEW',
        'session_token' => isset($session['session_token']) ? (string) $session['session_token'] : '',
        'payment_method' => $method,
        'emailed' => false,
        'emailed_merchant' => false,
        'emailed_customer' => false,
        'created_at' => date('c'),
        'billing' => array(
            'first_name' => $checkout['first_name'],
            'last_name' => $checkout['last_name'],
            'email' => $checkout['email'],
            'phone' => $checkout['phone'],
            'address' => $checkout['address'],
            'town' => $checkout['town'],
            'state' => $checkout['state'],
            'postcode' => $checkout['postcode'],
            'notes' => $checkout['notes'],
        ),
        'cart' => $checkout['items'],
    ));

    ok(array(
        'order_id' => $checkout['order_id'],
        'flow' => 'hosted',
        'checkout_url' => $checkoutUrl,
        'amount' => $checkout['amount'],
    ));
}

function callUpiDirect($keys, $payload)
{
    $url = envVal(
        'MPURSE_UPI_DIRECT_URL',
        'https://api-prod.mpurse.io/encrV2/mpurse/super-switch/v1/payments/upi/direct'
    );
    list($httpCode, $result) = postEncrypted($url, $keys, $payload);
    return array($httpCode, $result);
}

function isUpiStarted($httpCode, $result)
{
    if ($httpCode >= 400) {
        return false;
    }
    $statusCode = gatewayText($result, array('statusCode', 'status_code'));
    $status = strtoupper(gatewayText($result, array('status')));
    $txnId = gatewayText($result, array('txn_id', 'txnId', 'transactionId', 'txnRef'));
    $intent = gatewayText($result, array('intent_url', 'intentUrl', 'upi_intent', 'upiIntent'));
    $qr = gatewayText($result, array('qr_Data', 'qr_data', 'qrData'));
    $msg = strtolower(gatewayText($result, array('message', 'statusDescription', 'error')));
    if (strpos($msg, 'required') !== false || strpos($msg, 'invalid') !== false || strpos($msg, 'connector error') !== false || strpos($msg, 'request failed') !== false) {
        return false;
    }
    return $statusCode === '00'
        || in_array($status, array('INITIATED', 'PENDING', 'SUCCESS'), true)
        || $txnId !== ''
        || $intent !== ''
        || $qr !== '';
}

function preferredUpiMode()
{
    return 'QR'; // QR on every device, mobile included
}

function upiDirectPayload($checkout, $paymentMode, $payeeVpa)
{
    $note = preg_replace('/\s+/', ' ', (string) $checkout['description']);
    $note = trim((string) $note);
    if ($note === '') {
        $note = merchantName() . ' order';
    }

    $keys = mpurseKeys();
    $payload = array(
        'mid' => $keys['mid'],
        'payeeName' => merchantPayeeName(),
        'paymentMode' => $paymentMode,
        'txnAmount' => $checkout['amount'],
        'channelId' => envVal('MPURSE_CHANNEL_ID', 'WEBUSER'),
        'txnNote' => substr($note, 0, 50),
        'order_id' => $checkout['order_id'],
        'merchantType' => envVal('MPURSE_MERCHANT_TYPE', 'AGGREGATE'),
        'expiryTime' => envVal('MPURSE_EXPIRY_MINUTES', envVal('MPURSE_QR_EXPIRY_MINUTES', '10')),
        'cust_name' => $checkout['cust_name'],
        'cust_mobilenumber' => $checkout['phone'],
        'currency' => 'INR',
        'param_a' => envVal('MPURSE_PARAM_A', ''),
        'param_b' => envVal('MPURSE_PARAM_B', ''),
        'param_c' => envVal('MPURSE_PARAM_C', ''),
    );
    if (isValidUpiId($payeeVpa)) {
        $payload['payeeVPA'] = $payeeVpa;
    }
    return $payload;
}

/**
 * Starts the Direct UPI QR payment for an already-priced checkout. $extra is stored with
 * the order (kind, price breakdown, credit hold). If a credit hold exists and the payment
 * can't be started, fail() releases the hold straight away.
 */
function createUpiPayment($checkout, $extra = array())
{
    $keys = mpurseKeys();
    $payeeVpa = payeeForCheckout($checkout);
    if ($payeeVpa !== '' && !isValidUpiId($payeeVpa)) {
        fail(500, 'Merchant UPI ID is not configured.');
    }

    $preferred = preferredUpiMode();
    $fallback = $preferred === 'QR' ? 'INTENT' : 'QR';
    list($httpCode, $result) = callUpiDirect($keys, upiDirectPayload($checkout, $preferred, $payeeVpa));
    $mode = $preferred;
    if (!isUpiStarted($httpCode, $result)) {
        $oldId = $checkout['order_id'];
        $checkout['order_id'] = newOrderId(substr($oldId, 0, 2));
        if (!empty($extra['credit_hold']) && fdRekeyHold($oldId, $checkout['order_id'])) {
            $GLOBALS['fdReleaseOnFail'] = $checkout['order_id'];
        }
        list($httpCode, $result) = callUpiDirect($keys, upiDirectPayload($checkout, $fallback, $payeeVpa));
        $mode = $fallback;
        if (!isUpiStarted($httpCode, $result)) {
            $message = gatewayFaultMessage($result);
            fail(502, $message !== '' ? $message : 'Could not start UPI payment. Try again in a moment.', array(
                'gateway_http' => $httpCode,
                'gateway_status' => gatewayText($result, array('status')),
                'gateway_code' => gatewayText($result, array('statusCode', 'status_code')),
            ));
        }
    }

    $txnId = gatewayText($result, array('txn_id', 'txnId', 'transactionId', 'txnRef'));
    $intentRaw = gatewayText($result, array('intent_url', 'intentUrl', 'upi_intent', 'upiIntent'));
    $intent = rewriteUpiIntent(
        $intentRaw,
        $checkout['amount'],
        $checkout['description'],
        $checkout['order_id']
    );
    $qrRaw = gatewayText($result, array('qr_Data', 'qr_data', 'qrData'));
    $qr = isUpiPayUrl($qrRaw)
        ? rewriteUpiIntent($qrRaw, $checkout['amount'], $checkout['description'], $checkout['order_id'])
        : (strlen($qrRaw) > 100 ? preg_replace('/\s+/', '', $qrRaw) : '');
    $status = strtoupper(gatewayText($result, array('status')));
    $resolvedVpa = resolvePayeeVpa($result, $intent !== '' ? $intent : $intentRaw, $qr !== '' ? $qr : $qrRaw);

    saveOrder(array_merge(array(
        'order_id' => $checkout['order_id'],
        'amount' => $checkout['amount'],
        'mid' => $keys['mid'],
        'payee_name' => merchantPayeeName(),
        'payee_vpa' => $resolvedVpa,
        'status' => $status !== '' ? $status : 'INITIATED',
        'txn_id' => $txnId,
        'qr_data' => $qr,
        'intent_url' => $intent,
        'payment_method' => 'upi',
        'payment_mode' => $mode,
        'payer_vpa' => '',
        'emailed' => false,
        'emailed_merchant' => false,
        'emailed_customer' => false,
        'created_at' => date('c'),
        'billing' => billingOf($checkout),
        'cart' => $checkout['items'],
    ), $extra));
    $GLOBALS['fdReleaseOnFail'] = '';

    ok(array(
        'kind' => isset($extra['kind']) ? $extra['kind'] : 'order',
        'pricing' => isset($extra['pricing']) ? $extra['pricing'] : null,
        'order_id' => $checkout['order_id'],
        'flow' => 'upi',
        'pay_url' => '/checkout/pay/?order_id=' . rawurlencode($checkout['order_id']),
        'amount' => $checkout['amount'],
        'qr_data' => $qr,
        'intent_url' => $intent,
        'payee_name' => merchantPayeeName(),
        'payee_vpa' => $resolvedVpa,
        'payer_vpa' => '',
        'payment_mode' => $mode,
        'txn_id' => $txnId,
        'expiry_minutes' => (int) envVal('MPURSE_EXPIRY_MINUTES', '10'),
    ));
}

function gatewayFaultMessage($data)
{
    $message = gatewayText($data, array('statusDescription', 'message', 'error', 'faultstring'));
    if ($message !== '') {
        return $message;
    }
    if (isset($data['fault']) && is_array($data['fault'])) {
        $fault = gatewayText($data['fault'], array('faultstring', 'message', 'error'));
        if ($fault !== '') {
            return $fault;
        }
    }
    return '';
}

function gatewayText($data, $keys)
{
    if (!is_array($data)) {
        return '';
    }
    foreach ((array) $keys as $key) {
        if (!array_key_exists($key, $data) || is_array($data[$key]) || is_object($data[$key]) || $data[$key] === null || $data[$key] === false) {
            continue;
        }
        $value = trim((string) $data[$key]);
        if ($value === '' || preg_match('/^(null|undefined|none|n\/a)$/i', $value)) {
            continue;
        }
        return $value;
    }
    foreach (array('data', 'result', 'payload', 'payment', 'fault', 'detail') as $nested) {
        if (isset($data[$nested]) && is_array($data[$nested])) {
            $found = gatewayText($data[$nested], $keys);
            if ($found !== '') {
                return $found;
            }
        }
    }
    return '';
}

function isStatusLookupMiss($gateway)
{
    $msg = strtolower(gatewayText($gateway, array('message', 'statusDescription', 'error', 'status_description')));
    if ($msg === '') {
        return false;
    }
    return strpos($msg, 'not found') !== false
        || strpos($msg, 'database error') !== false
        || strpos($msg, 'no record') !== false
        || strpos($msg, 'does not exist') !== false;
}

function normalizeStatus($status)
{
    $value = strtolower(trim((string) $status));
    if (in_array($value, array(
        'success',
        'successful',
        'paid',
        'captured',
        'completed',
        'charged',
        'authorized',
        'txn_success',
        '00',
    ), true)) {
        return 'success';
    }
    if (in_array($value, array('failed', 'failure', 'fail', 'cancelled', 'canceled', 'expired', 'declined'), true)) {
        return 'failed';
    }
    return 'pending';
}

function decodeStatusPayload($decoded)
{
    if (!is_array($decoded) || !$decoded) {
        return array();
    }
    try {
        $keys = mpurseKeys();
        $plain = decodeGatewayBody($decoded, $keys['aes_key']);
        return is_array($plain) && $plain ? $plain : $decoded;
    } catch (Throwable $e) {
        return $decoded;
    }
}

function fetchGatewayStatus($lookupId)
{
    $lookupId = trim((string) $lookupId);
    if ($lookupId === '') {
        return array();
    }

    $url = rtrim(envVal(
        'MPURSE_STATUS_URL',
        'https://services.mpurse.io/mpurse/super-switch/v1/payments/status'
    ), '/') . '/' . rawurlencode($lookupId);

    list($httpCode, $decoded) = curlJson('GET', $url, array('Content-Type: application/json'));
    $got = decodeStatusPayload($decoded);
    if ($httpCode === 404) {
        return array('status' => 'pending', 'message' => 'Payment not found');
    }
    if ($httpCode >= 500 && !$got) {
        return array('status' => 'pending');
    }
    return is_array($got) ? $got : array();
}

function isGatewayWebhook($data)
{
    if (!is_array($data)) {
        return false;
    }
    if (isset($data['cart_items']) || isset($data['billing_first_name']) || isset($data['payment_method'])) {
        return false;
    }
    $action = isset($data['action']) ? strtolower(trim((string) $data['action'])) : '';
    if (in_array($action, array('create_session', 'status', 'confirm', 'quote', 'credit_purchase', 'credit_check'), true)) {
        return false;
    }
    $orderId = gatewayText($data, array('orderId', 'order_id'));
    if ($orderId === '') {
        return false;
    }
    if ($action === 'webhook') {
        return true;
    }
    return gatewayText($data, array('txnId', 'txn_id')) !== ''
        || gatewayText($data, array('statusCode', 'status_code')) !== ''
        || in_array(strtoupper(gatewayText($data, array('status'))), array('SUCCESS', 'FAILED', 'FAILURE'), true);
}

function resolveGatewayStatus($gateway, $webhookHint = array())
{
    $rawStatus = gatewayText($gateway, array('status'));
    if ($rawStatus === '') {
        $rawStatus = gatewayText($webhookHint, array('status'));
    }
    $statusCode = gatewayText($gateway, array('statusCode', 'status_code'));
    if ($statusCode === '') {
        $statusCode = gatewayText($webhookHint, array('statusCode', 'status_code'));
    }
    if ($rawStatus === '' && $statusCode === '00') {
        $rawStatus = 'SUCCESS';
    }
    $status = normalizeStatus($rawStatus);
    if ($status === 'pending' && $statusCode === '00') {
        $status = 'success';
        if ($rawStatus === '') {
            $rawStatus = 'SUCCESS';
        }
    }
    return array($status, $rawStatus);
}

function amountsMatch($left, $right)
{
    if ($left === '' || $left === null || $right === '' || $right === null) {
        return true;
    }
    return abs((float) $left - (float) $right) < 0.05;
}

/** Marks a first-order promo code as used for this mobile number once the order is paid. */
function recordFirstOrderPromo(&$order)
{
    if (empty($order['promo_first_order']) || !empty($order['promo_recorded'])) {
        return;
    }
    $phone = isset($order['billing']['phone']) ? (string) $order['billing']['phone'] : '';
    if (!fdRecordPromoUse((string) $order['promo_first_order'], $phone, (string) $order['order_id'])) {
        $order['needs_review'] = 'First-order code ' . $order['promo_first_order'] . ' was used on two orders at the same time.';
    }
    $order['promo_recorded'] = true;
}

function orderKind($order)
{
    return is_array($order) && isset($order['kind']) ? (string) $order['kind'] : 'order';
}

/** Sends the merchant + customer receipts once (flags on $order stop repeats). */
function emailPaidOrder(&$order, $gateway, $credit = null)
{
    $billingEmail = isset($order['billing']['email']) ? (string) $order['billing']['email'] : '';
    $needsMerchant = empty($order['emailed_merchant']);
    $needsCustomer = $billingEmail !== '' && empty($order['emailed_customer']);
    if (!$needsMerchant && !$needsCustomer) {
        return;
    }
    $mailResult = sendOrderPaidEmail($order, $gateway, $credit);
    if (!empty($mailResult['merchant'])) {
        $order['emailed_merchant'] = true;
    }
    if (!empty($mailResult['customer'])) {
        $order['emailed_customer'] = true;
    }
    $order['emailed'] = !empty($order['emailed_merchant'])
        && (empty($billingEmail) || !empty($order['emailed_customer']));
    if (!$order['emailed']) {
        $order['mail_error'] = isset($mailResult['error']) ? (string) $mailResult['error'] : 'Could not send confirmation email.';
    } else {
        unset($order['mail_error']);
    }
}

function applyGatewayUpdate($orderId, $gateway, $lookupMiss)
{
    $order = loadOrder($orderId);
    $savedTxnId = gatewayText($order ?: array(), array('txn_id', 'txnId'));
    list($status, $rawStatus) = resolveGatewayStatus($gateway);
    $message = '';
    $kind = orderKind($order);
    $usesCredits = $kind === 'credit' || ($order && !empty($order['credit_hold']));

    if ($lookupMiss) {
        $status = 'pending';
        $rawStatus = $order && !empty($order['status']) ? (string) $order['status'] : 'PENDING';
    } else {
        $message = gatewayText($gateway, array('message', 'statusDescription', 'status_description'));
        $paidAmount = gatewayText($gateway, array('amount'));
        if ($status === 'success' && $order) {
            if ($usesCredits && $paidAmount === '') {
                // Stored value is only issued / spent against a confirmed amount.
                $status = 'pending';
                $message = 'Payment received — confirming the amount. Please check again in a minute.';
            } elseif (!amountsMatch($order['amount'], $paidAmount === '' ? null : $paidAmount)) {
                $status = 'pending';
                $message = 'Payment amount does not match this order.';
            }
        }
    }

    $txnId = gatewayText($gateway, array('txn_id', 'txnId'));
    if ($txnId === '') {
        $txnId = $savedTxnId;
    }
    if ($txnId !== '') {
        $gateway['txn_id'] = $txnId;
    }
    $rrn = gatewayText($gateway, array('rrn'));
    if ($rrn !== '') {
        $gateway['rrn'] = $rrn;
    }

    $credit = null;
    if ($order && !$lookupMiss) {
        $order['gateway'] = $gateway;
        $order['status'] = $rawStatus !== '' ? $rawStatus : $order['status'];
        if ($txnId !== '') {
            $order['txn_id'] = $txnId;
        }
        if ($status === 'success') {
            if (empty($order['paid_at'])) {
                $order['paid_at'] = date('c');
            }
            if ($kind === 'credit') {
                // Idempotent: repeated polls / webhooks get the same token back.
                $credit = fdIssueToken($orderId, (int) $order['credit_amount'], $txnId !== '' ? $txnId : $orderId, isset($order['credit_bonus']) ? (int) $order['credit_bonus'] : 0);
                $order['credit_status'] = 'issued';
                $order['credit_token_hint'] = $credit['token']['hint'];
            } elseif (!empty($order['credit_hold']) && (empty($order['credit_status']) || $order['credit_status'] !== 'committed')) {
                $result = fdCommitHold($orderId);
                $order['credit_status'] = $result === 'shortfall' ? 'shortfall' : 'committed';
                if ($result === 'shortfall') {
                    $order['needs_review'] = 'Credits expired on hold and were used elsewhere before this payment arrived.';
                    error_log('[credits] shortfall on paid order ' . $orderId);
                }
            }
            recordFirstOrderPromo($order);
            emailPaidOrder($order, $gateway, $credit);
        } elseif ($status === 'failed' && !empty($order['credit_hold']) && isset($order['credit_status']) && $order['credit_status'] === 'held') {
            fdReleaseHold($orderId, 'payment_failed');
            $order['credit_status'] = 'released';
        }
        saveOrder($order);
    } elseif ($status === 'success') {
        sendBarePaidEmail($orderId, $gateway);
    }

    return statusPayload($orderId, $order, $status, $rawStatus, $gateway, $txnId, $message, $credit);
}

function statusPayload($orderId, $order, $status, $rawStatus, $gateway, $txnId, $message, $credit)
{
    $receiptSent = $order && !empty($order['emailed_customer']);
    // Server mail errors stay in the order file; they are only shown to the browser in debug mode.
    $mailError = ($order && !empty($order['mail_error']) && envVal('APP_DEBUG', 'false') === 'true') ? (string) $order['mail_error'] : '';
    $creditStatus = $order && isset($order['credit_status']) ? (string) $order['credit_status'] : '';

    return array(
        'order_id' => $orderId,
        'kind' => orderKind($order),
        'status' => $status,
        'gateway_status' => $rawStatus,
        'amount' => $order ? $order['amount'] : (isset($gateway['amount']) ? $gateway['amount'] : null),
        'txn_id' => $txnId,
        'rrn' => gatewayText($gateway, array('rrn')),
        'message' => $message,
        'items' => ($order && isset($order['cart']) && is_array($order['cart'])) ? $order['cart'] : array(),
        'pricing' => $order && isset($order['pricing']) ? $order['pricing'] : null,
        'paid_by' => $order && !empty($order['paid_by']) ? $order['paid_by'] : 'upi',
        'credit_status' => $creditStatus,
        'credit_token_hint' => $order && !empty($order['credit_token_hint']) ? $order['credit_token_hint'] : '',
        'credit' => $credit ? array(
            'code' => $credit['code'],
            'original' => $credit['token']['original'],
            'paid' => $credit['token']['paid'],
            'bonus' => $credit['token']['bonus'],
            'balance' => $credit['token']['balance'],
            'available' => $credit['token']['available'],
            'status' => $credit['token']['status'],
            'created_at' => $credit['token']['created_at'],
            'expires_at' => $credit['token']['expires_at'],
        ) : null,
        'needs_review' => $order && !empty($order['needs_review']),
        'customer_name' => $order ? trim((isset($order['billing']['first_name']) ? $order['billing']['first_name'] : '') . ' ' . (isset($order['billing']['last_name']) && $order['billing']['last_name'] !== 'Customer' ? $order['billing']['last_name'] : '')) : '',
        'customer_email' => ($order && isset($order['billing']['email'])) ? $order['billing']['email'] : '',
        'qr_data' => ($order && !empty($order['qr_data'])) ? $order['qr_data'] : '',
        'intent_url' => ($order && !empty($order['intent_url'])) ? $order['intent_url'] : '',
        'payee_name' => $order && !empty($order['payee_name']) ? $order['payee_name'] : merchantPayeeName(),
        'payee_vpa' => $order && !empty($order['payee_vpa']) ? $order['payee_vpa'] : merchantVpa(),
        'payer_vpa' => $order && !empty($order['payer_vpa']) ? $order['payer_vpa'] : '',
        'payment_method' => $order && !empty($order['payment_method']) ? $order['payment_method'] : '',
        'payment_mode' => $order && !empty($order['payment_mode']) ? $order['payment_mode'] : '',
        'receipt_sent' => $receiptSent,
        'mail_error' => $mailError,
        'created_at' => ($order && !empty($order['created_at'])) ? (string) $order['created_at'] : '',
        'expiry_minutes' => (int) envVal('MPURSE_EXPIRY_MINUTES', '10'),
    );
}

/**
 * Asks the Status API about our own order id and the txn id mPurse gave us when the QR
 * was created. Ids supplied by a caller (e.g. in a webhook body) are never looked up,
 * so nobody can point an order at somebody else's successful payment.
 */
function lookupGatewayForOrder($orderId, $extraTxnId = '')
{
    $order = loadOrder($orderId);
    $ids = array();
    foreach (array(
        $orderId,
        gatewayText($order ?: array(), array('txn_id', 'txnId')),
    ) as $id) {
        $id = trim((string) $id);
        if ($id !== '' && !in_array($id, $ids, true)) {
            $ids[] = $id;
        }
    }

    $gateway = array();
    $lookupMiss = true;
    foreach ($ids as $id) {
        $candidate = fetchGatewayStatus($id);
        if (!$candidate) {
            continue;
        }
        $candidateMiss = isStatusLookupMiss($candidate);
        $candidateStatus = normalizeStatus(gatewayText($candidate, array('status')));
        if ($candidateStatus === 'pending' && gatewayText($candidate, array('statusCode', 'status_code')) === '00') {
            $candidateStatus = 'success';
        }
        if ($candidateStatus === 'success') {
            return array($order, $candidate, false);
        }
        if (!$candidateMiss) {
            $gateway = $candidate;
            $lookupMiss = false;
            if ($candidateStatus === 'failed') {
                return array($order, $gateway, false);
            }
        } elseif ($lookupMiss) {
            $gateway = $candidate;
        }
    }
    return array($order, $gateway, $lookupMiss);
}

function confirmPaymentStatus()
{
    $orderId = preg_replace('/[^A-Za-z0-9_-]/', '', v('order_id'));
    if ($orderId === '') {
        fail(422, 'Missing order id.');
    }
    sweepExpiredHolds(1);
    $order = loadOrder($orderId);
    if ($order && isset($order['paid_by']) && $order['paid_by'] === 'cod') {
        ok(statusPayload($orderId, $order, 'success', 'COD_PLACED', array(), '', '', null));
    }
    if ($order && isset($order['paid_by']) && $order['paid_by'] === 'credits') {
        // Paid fully with credits on our own server — there is no UPI transaction to look up.
        ok(statusPayload($orderId, $order, 'success', 'PAID_WITH_CREDITS', array(), '', '', null));
    }
    if ($order && orderKind($order) === 'credit' && isset($order['credit_status']) && $order['credit_status'] === 'issued') {
        // Already verified and issued: show the same token again without another gateway call.
        ok(statusPayload($orderId, $order, 'success', (string) $order['status'], isset($order['gateway']) ? $order['gateway'] : array(), isset($order['txn_id']) ? $order['txn_id'] : '', '', fdIssuedForOrder($orderId)));
    }
    list($order, $gateway, $lookupMiss) = lookupGatewayForOrder($orderId);
    ok(applyGatewayUpdate($orderId, $gateway, $lookupMiss));
}

function handleGatewayWebhook()
{
    global $inputData;
    $orderId = preg_replace('/[^A-Za-z0-9_-]/', '', gatewayText($inputData, array('orderId', 'order_id')));
    if ($orderId === '') {
        fail(422, 'Missing order id.');
    }

    list($order, $gateway, $lookupMiss) = lookupGatewayForOrder($orderId);
    // Only mPurse's Status API decides the result; the webhook is just a "re-check" signal.

    $payload = applyGatewayUpdate($orderId, $gateway, $lookupMiss);
    // Never echo a credit token back to whoever called the webhook.
    unset($payload['credit']);
    echo json_encode(array('success' => true, 'received' => true, 'order_id' => $payload['order_id'], 'status' => $payload['status']));
    exit;
}

/**
 * Settles credit holds whose UPI payment window has passed: commits them if the payment
 * did succeed late, otherwise releases the credits. Runs at most once a minute, checks a
 * couple of holds per request, and never lets a gateway error break the current request.
 */
function sweepExpiredHolds($limit)
{
    try {
        $mark = fdCreditDir() . DIRECTORY_SEPARATOR . '.last-sweep';
        if (is_file($mark) && filemtime($mark) > time() - 60) {
            return;
        }
        @touch($mark);
        $ids = fdExpiredHolds($limit);
    } catch (FdCreditError $e) {
        return;
    }
    foreach ($ids as $oid) {
        $order = loadOrder($oid);
        $found = null;
        foreach (array($oid, gatewayText($order ?: array(), array('txn_id', 'txnId'))) as $id) {
            if ($id === '') {
                continue;
            }
            $got = quietStatusLookup($id);
            if ($got === null) {
                $found = false; // network problem: try again on a later sweep
                break;
            }
            list($st) = resolveGatewayStatus($got);
            if (!isStatusLookupMiss($got) && $st === 'success') {
                $found = $got;
                break;
            }
        }
        if ($found === false) {
            continue;
        }
        if (is_array($found)) {
            $result = applyGatewayUpdate($oid, $found, false);
            if ($result['status'] === 'success') {
                continue;
            }
        }
        if (fdReleaseHold($oid, 'expired') && $order) {
            $order['credit_status'] = 'released';
            saveOrder($order);
        }
    }
}

/** Status API call that returns null on network errors instead of ending the request. */
function quietStatusLookup($lookupId)
{
    if (!function_exists('curl_init')) {
        return null;
    }
    $url = rtrim(envVal('MPURSE_STATUS_URL', 'https://services.mpurse.io/mpurse/super-switch/v1/payments/status'), '/') . '/' . rawurlencode($lookupId);
    $ch = curl_init($url);
    curl_setopt_array($ch, array(
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 8,
        CURLOPT_HTTPHEADER => array('Content-Type: application/json'),
    ));
    $response = curl_exec($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($response === false || $httpCode >= 500 || $httpCode === 0) {
        return null;
    }
    if ($httpCode === 404) {
        return array('status' => 'pending', 'message' => 'Payment not found');
    }
    $decoded = json_decode((string) $response, true);
    return decodeStatusPayload(is_array($decoded) ? $decoded : array());
}

function kvRow($label, $value, $multiline = false)
{
    if ($value === '') {
        $value = '-';
    }
    $body = $multiline ? nl2br(clean($value)) : clean($value);
    return '<p style="margin:0 0 8px;"><strong>' . clean($label) . ':</strong> ' . ($multiline ? '<br>' : '') . $body . '</p>';
}

function wrapEmail($subject, $mainContent, $toEmail)
{
    $brandName = envVal('MAIL_FROM_NAME', merchantName());
    $tagline = envVal('MERCHANT_TAGLINE', 'Farm-fresh fruits, vegetables and staples, delivered.');
    $brandColor = '#111111';
    $accent = envVal('MAIL_ACCENT', '#4f7a00');
    return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>' . clean($subject) . '</title></head>
<body style="margin:0;padding:0;background:#f6f6f6;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr><td align="center" style="padding:30px 10px;">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:#ffffff;border:1px solid #e5e5e5;border-radius:6px;">
        <tr><td align="center" style="padding:24px 10px;background:' . $accent . ';">
          <h1 style="margin:0;font-family:Georgia,serif;font-size:22px;color:#ffffff;">' . clean($brandName) . '</h1>
          <p style="margin:6px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#f7e3c4;">' . clean($tagline) . '</p>
        </td></tr>
        <tr><td align="center" style="padding:20px;">
          <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:600;color:' . $brandColor . ';">' . clean($subject) . '</p>
          <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#6b7280;">Received at ' . date('Y-m-d H:i:s') . ' (IST)</p>
        </td></tr>
        ' . $mainContent . '
        <tr><td align="center" style="padding:14px 20px;background:#f7f1ef;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#6b7280;">
          This email was generated from the <strong>' . clean($brandName) . '</strong> website and sent to ' . clean($toEmail) . '.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>';
}

function sendOrderPaidEmail($order, $gateway, $credit = null)
{
    $result = array(
        'merchant' => false,
        'customer' => false,
        'error' => '',
    );
    $brandName = envVal('MAIL_FROM_NAME', merchantName());
    $toEmail = envVal('ORDER_NOTIFY_EMAIL', envVal('MAIL_TO', envVal('MERCHANT_EMAIL')));
    if ($toEmail !== '' && !filter_var($toEmail, FILTER_VALIDATE_EMAIL)) {
        $toEmail = '';
    }
    $border = '#e8ddd8';
    $brandColor = '#38383A';
    $billing = isset($order['billing']) && is_array($order['billing']) ? $order['billing'] : array();
    $cart = isset($order['cart']) && is_array($order['cart']) ? $order['cart'] : array();
    $name = trim((isset($billing['first_name']) ? $billing['first_name'] : '') . ' ' . (isset($billing['last_name']) ? $billing['last_name'] : ''));
    $email = isset($billing['email']) ? (string) $billing['email'] : '';
    $orderId = (string) $order['order_id'];
    $amount = (string) $order['amount'];
    $txnId = isset($gateway['txn_id']) ? (string) $gateway['txn_id'] : '';
    $rrn = isset($gateway['rrn']) ? (string) $gateway['rrn'] : '';
    $isCod = isset($order['paid_by']) && $order['paid_by'] === 'cod';

    $cartHtml = '<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin-top:8px;">
      <tr style="background:#f7f1ef;">
        <th align="left" style="padding:8px;border:1px solid ' . $border . ';font-family:Arial,Helvetica,sans-serif;">Item</th>
        <th align="center" style="padding:8px;border:1px solid ' . $border . ';font-family:Arial,Helvetica,sans-serif;">Qty</th>
        <th align="right" style="padding:8px;border:1px solid ' . $border . ';font-family:Arial,Helvetica,sans-serif;">Price</th>
      </tr>';
    $alt = ($isCod ? 'New COD order ' : 'Paid order ') . $orderId . "\n\n";
    foreach ($cart as $item) {
        $itemName = isset($item['name']) ? (string) $item['name'] : '';
        $itemQty = isset($item['quantity']) ? (string) $item['quantity'] : '';
        $itemPrice = isset($item['price']) ? (string) $item['price'] : '';
        $cartHtml .= '<tr>
          <td align="left" style="padding:8px;border:1px solid ' . $border . ';font-family:Arial,Helvetica,sans-serif;">' . clean($itemName) . '</td>
          <td align="center" style="padding:8px;border:1px solid ' . $border . ';font-family:Arial,Helvetica,sans-serif;">' . clean($itemQty) . '</td>
          <td align="right" style="padding:8px;border:1px solid ' . $border . ';font-family:Arial,Helvetica,sans-serif;">' . clean($itemPrice) . '</td>
        </tr>';
        $alt .= $itemName . ' x ' . $itemQty . ' - ' . $itemPrice . "\n";
    }
    $cartHtml .= '</table>';

    $townLine = (isset($billing['address']) ? $billing['address'] : '') . ', ' . (isset($billing['town']) ? $billing['town'] : '');
    if (!empty($billing['state'])) {
        $townLine .= ', ' . $billing['state'];
    }
    if (!empty($billing['postcode'])) {
        $townLine .= ' - ' . $billing['postcode'];
    }

    $mainContent =
        '<tr><td style="padding:0 24px 24px;">
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid ' . $border . ';border-radius:4px;">
          <tr><td style="background:#f7f1ef;padding:8px 10px;font-family:Arial,Helvetica,sans-serif;font-weight:600;color:' . $brandColor . ';">Payment</td></tr>
          <tr><td style="padding:10px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#333;">'
        . kvRow('Order ID', $orderId)
        . breakdownRows($order)
        . ($isCod ? kvRow('Payment', 'Cash on Delivery - collect INR ' . $amount . ' at delivery') : kvRow(orderKind($order) === 'credit' ? 'Prepaid credits purchased' : 'Paid by UPI', 'INR ' . $amount))
        . kvRow('Txn ID', $txnId)
        . kvRow('RRN', $rrn)
        . kvRow('MID', isset($order['mid']) ? (string) $order['mid'] : '')
        . '</td></tr></table></td></tr>
        <tr><td style="padding:0 24px 24px;">
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid ' . $border . ';border-radius:4px;">
          <tr><td style="background:#f7f1ef;padding:8px 10px;font-family:Arial,Helvetica,sans-serif;font-weight:600;color:' . $brandColor . ';">Billing</td></tr>
          <tr><td style="padding:10px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#333;">
            <p><strong>' . clean($name) . '</strong></p>
            <p>' . clean($email) . '</p>
            <p>Phone: ' . clean(isset($billing['phone']) ? (string) $billing['phone'] : '') . '</p>
            <p>' . clean($townLine) . '</p>'
        . (!empty($billing['notes']) ? '<p><strong>Notes:</strong> ' . nl2br(clean((string) $billing['notes'])) . '</p>' : '')
        . '</td></tr></table></td></tr>
        <tr><td style="padding:0 24px 24px;">
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid ' . $border . ';border-radius:4px;">
          <tr><td style="background:#f7f1ef;padding:8px 10px;font-family:Arial,Helvetica,sans-serif;font-weight:600;color:' . $brandColor . ';">Order Summary</td></tr>
          <tr><td style="padding:10px;">' . $cartHtml . '</td></tr>
        </table></td></tr>';

    $subject = ($isCod ? 'New order (Cash on Delivery) - ' : 'Paid order - ') . merchantName() . ' - ' . $orderId;
    $html = wrapEmail($subject, $mainContent, $toEmail);
    $alt .= "Billing: {$name}\nEmail: {$email}\nAmount: {$amount}\n";

    if (empty($order['emailed_merchant'])) {
        $result['merchant'] = $toEmail !== ''
            ? deliverMail($toEmail, $brandName, $subject, $html, $alt, $email, $name)
            : false;
        if ($toEmail === '') {
            $result['error'] = 'ORDER_NOTIFY_EMAIL, MAIL_TO or MERCHANT_EMAIL is missing in public/api/.env.';
        }
    } else {
        $result['merchant'] = true;
    }

    if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL) && empty($order['emailed_customer'])) {
        $customerIntro =
            '<tr><td style="padding:0 24px 8px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#333;">'
            . '<p>Hi ' . clean($name) . ',</p>'
            . ($isCod
                ? '<p>Thank you for your order <strong>' . clean($orderId) . '</strong>. Please keep <strong>₹' . clean($amount) . '</strong> ready to pay when it is delivered. We will contact you if we need to confirm anything.</p>'
                : (isset($order['paid_by']) && $order['paid_by'] === 'credits'
                ? '<p>Thank you — order <strong>' . clean($orderId) . '</strong> was paid in full with your store credits.</p>'
                : '<p>Thank you — we received your payment of <strong>₹' . clean($amount) . '</strong> for order <strong>' . clean($orderId) . '</strong>.</p>'))
            . '<p>This is your receipt. Keep the order ID if you need to contact us.</p>'
            . creditEmailBlock($order, $credit)
            . '</td></tr>';
        $result['customer'] = deliverMail(
            $email,
            $name,
            ($isCod ? 'Order confirmation' : 'Payment receipt') . ' — ' . $brandName . ' — ' . $orderId,
            wrapEmail($isCod ? 'Order confirmation' : 'Payment receipt', $customerIntro . $mainContent, $email),
            ($isCod ? 'Order confirmation for ' : 'Payment receipt for order ') . $orderId . ' — ₹' . $amount . "\n" . $alt
        );
    } elseif (!empty($order['emailed_customer'])) {
        $result['customer'] = true;
    }

    $mailDetail = function_exists('ne_mail_last_error') ? ne_mail_last_error() : '';
    if (!$result['merchant'] && !$result['customer']) {
        $result['error'] = $mailDetail !== '' ? $mailDetail : 'Could not send the receipt email.';
    } elseif (!$result['customer'] && $email !== '') {
        $result['error'] = $mailDetail !== ''
            ? 'Merchant notified, but the customer receipt failed: ' . $mailDetail
            : 'Merchant notified but customer receipt email could not be sent.';
    } elseif (!$result['merchant']) {
        $result['error'] = $mailDetail !== ''
            ? 'Customer receipt sent, but the merchant copy failed: ' . $mailDetail
            : 'Customer receipt sent, but the merchant copy could not be sent.';
    }

    return $result;
}

function sendBarePaidEmail($orderId, $gateway)
{
    $brandName = envVal('MAIL_FROM_NAME', merchantName());
    $toEmail = envVal('ORDER_NOTIFY_EMAIL', envVal('MAIL_TO', envVal('MERCHANT_EMAIL')));
    if ($toEmail === '' || !filter_var($toEmail, FILTER_VALIDATE_EMAIL)) {
        return;
    }
    $amount = isset($gateway['amount']) ? (string) $gateway['amount'] : '';
    $txnId = isset($gateway['txn_id']) ? (string) $gateway['txn_id'] : '';
    $subject = 'Paid order - ' . merchantName() . ' - ' . $orderId;
    $main = '<tr><td style="padding:0 24px 24px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#333;">'
        . kvRow('Order ID', $orderId)
        . kvRow('Amount', $amount)
        . kvRow('Txn ID', $txnId)
        . '</td></tr>';
    deliverMail($toEmail, $brandName, $subject, wrapEmail($subject, $main, $toEmail), $subject);
}

/** Price breakdown rows for receipts (merchandise orders only). */
function breakdownRows($order)
{
    if (orderKind($order) === 'credit' || empty($order['pricing']) || !is_array($order['pricing'])) {
        return '';
    }
    $p = $order['pricing'];
    $rows = kvRow('Order subtotal', 'INR ' . $p['subtotal']);
    $rows .= kvRow('Delivery', !empty($p['shipping']) ? 'INR ' . $p['shipping'] : 'Free');
    if (!empty($p['promo_discount'])) {
        $rows .= kvRow('Promotion (' . $p['promotion'] . ')', '- INR ' . $p['promo_discount']);
    }
    if (!empty($p['credit_bonus'])) {
        $rows .= kvRow('Credit bonus discount', '- INR ' . $p['credit_bonus']);
    }
    if (!empty($p['credits_applied'])) {
        $hint = !empty($order['credit_token_hint']) ? ' (' . $order['credit_token_hint'] . ')' : '';
        $rows .= kvRow('Prepaid credits used' . $hint, '- INR ' . $p['credits_applied']);
    }
    if (!empty($order['needs_review'])) {
        $rows .= kvRow('Needs review', (string) $order['needs_review']);
    }
    return $rows;
}

/** Customer-only block with the purchased token code (never sent to the merchant copy). */
function creditEmailBlock($order, $credit)
{
    if (orderKind($order) !== 'credit' || !$credit) {
        return '';
    }
    return '<div style="margin:16px 0;padding:16px;border:2px dashed #4f7a00;border-radius:8px;background:#f5faea;">'
        . '<p style="margin:0 0 6px;font-size:13px;color:#6b7280;">Prepaid credit token issued</p>'
        . '<p style="margin:0 0 10px;font-family:Consolas,Menlo,monospace;font-size:20px;font-weight:700;letter-spacing:1px;color:#111;">' . clean($credit['token']['hint']) . '</p>'
        . '<p style="margin:0;font-size:13px;color:#333;">Value: <strong>₹' . clean((string) $credit['token']['original']) . '</strong>' . ((int) $credit['token']['bonus'] > 0 ? ' (paid ₹' . clean((string) $credit['token']['paid']) . ' + bonus ₹' . clean((string) $credit['token']['bonus']) . ')' : '') . ' · Valid until <strong>' . clean(date('j M Y', strtotime($credit['token']['expires_at']))) . '</strong></p>'
        . '<p style="margin:10px 0 0;font-size:12px;color:#6b7280;">For your security the full code is shown only on the payment confirmation page — use the code you copied there under “Redeem prepaid credits” at checkout.</p>'
        . '</div>';
}
