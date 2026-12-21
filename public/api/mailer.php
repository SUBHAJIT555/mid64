<?php
declare(strict_types=1);

function ne_env(string $key, string $default = ''): string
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

function ne_find_autoload(): ?string
{
    $candidates = array(
        __DIR__ . '/vendor/autoload.php',
        __DIR__ . '/../vendor/autoload.php',
        dirname(__DIR__) . '/vendor/autoload.php',
        dirname(dirname(__DIR__)) . '/vendor/autoload.php',
    );
    foreach ($candidates as $path) {
        if (is_file($path)) {
            return $path;
        }
    }
    return null;
}

function ne_mail_last_error(): string
{
    return isset($GLOBALS['ne_last_mail_error']) ? (string) $GLOBALS['ne_last_mail_error'] : '';
}

/**
 * Send HTML mail via SMTP when configured, otherwise PHP mail().
 */
function ne_deliver_mail(
    string $toEmail,
    string $toName,
    string $subject,
    string $html,
    string $alt,
    string $replyEmail = '',
    string $replyName = ''
): bool {
    $GLOBALS['ne_last_mail_error'] = '';
    $toEmail = trim(str_replace(array("\r", "\n", "\0"), '', $toEmail));
    $toName = str_replace(array("\r", "\n", "\0"), '', $toName);
    $replyEmail = str_replace(array("\r", "\n", "\0"), '', $replyEmail);
    $replyName = str_replace(array("\r", "\n", "\0"), '', $replyName);
    if ($toEmail === '' || !filter_var($toEmail, FILTER_VALIDATE_EMAIL)) {
        $GLOBALS['ne_last_mail_error'] = 'Invalid or missing recipient email.';
        return false;
    }

    $smtpHost = ne_env('SMTP_HOST');
    $smtpUser = ne_env('SMTP_USER');
    $smtpPass = ne_env('SMTP_PASS');
    $smtpPort = (int) ne_env('SMTP_PORT', '465');
    $smtpSecure = ne_env('SMTP_SECURE', 'smtps');
    $fromEmail = ne_env('MAIL_FROM', ne_env('ORDER_NOTIFY_EMAIL', ne_env('MAIL_TO', ne_env('MERCHANT_EMAIL'))));
    if ($smtpUser !== '') {
        $fromEmail = $smtpUser;
    }
    $fromName = ne_env('MAIL_FROM_NAME', ne_env('MERCHANT_NAME', 'Supreme Cart'));
    if ($fromEmail === '' || !filter_var($fromEmail, FILTER_VALIDATE_EMAIL)) {
        $GLOBALS['ne_last_mail_error'] = 'MAIL_FROM / SMTP_USER is not a valid email in public/api/.env.';
        return false;
    }

    if ($smtpHost !== '' && $smtpUser !== '' && $smtpPass !== '') {
        $autoload = ne_find_autoload();
        if (!$autoload) {
            $GLOBALS['ne_last_mail_error'] = 'PHPMailer is missing from public/api/vendor.';
            return false;
        }
        try {
            require_once $autoload;
            if (!class_exists('PHPMailer\\PHPMailer\\PHPMailer')) {
                $GLOBALS['ne_last_mail_error'] = 'PHPMailer failed to load.';
                return false;
            }
            $mail = new PHPMailer\PHPMailer\PHPMailer(true);
            $mail->Timeout = 20;
            $mail->isSMTP();
            $mail->Host = $smtpHost;
            $mail->SMTPAuth = true;
            $mail->Username = $smtpUser;
            $mail->Password = $smtpPass;
            $mail->Port = $smtpPort > 0 ? $smtpPort : 465;
            if ($smtpSecure === 'smtps' || $smtpPort === 465) {
                $mail->SMTPSecure = PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS;
            } else {
                $mail->SMTPSecure = PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
            }
            $mail->CharSet = 'UTF-8';
            $mail->setFrom($fromEmail, $fromName);
            $mail->addAddress($toEmail, $toName);
            if ($replyEmail !== '' && filter_var($replyEmail, FILTER_VALIDATE_EMAIL)) {
                $mail->addReplyTo($replyEmail, $replyName !== '' ? $replyName : $replyEmail);
            }
            $mail->isHTML(true);
            $mail->Subject = $subject;
            $mail->Body = $html;
            $mail->AltBody = $alt !== '' ? $alt : strip_tags($subject);
            $mail->send();
            return true;
        } catch (Throwable $e) {
            $detail = trim($e->getMessage());
            $GLOBALS['ne_last_mail_error'] = $detail !== '' ? $detail : 'SMTP send failed.';
            return false;
        }
    }

    $fromHeader = '=?UTF-8?B?' . base64_encode($fromName) . '?= <' . $fromEmail . '>';
    $headers = array(
        'MIME-Version: 1.0',
        'Content-type: text/html; charset=UTF-8',
        'From: ' . $fromHeader,
    );
    if ($replyEmail !== '' && filter_var($replyEmail, FILTER_VALIDATE_EMAIL)) {
        $replyLabel = $replyName !== '' ? $replyName : $replyEmail;
        $headers[] = 'Reply-To: =?UTF-8?B?' . base64_encode($replyLabel) . '?= <' . $replyEmail . '>';
    }
    $headers[] = 'X-Mailer: PHP/' . phpversion();

    if (!function_exists('mail')) {
        $GLOBALS['ne_last_mail_error'] = 'SMTP is not set in public/api/.env and PHP mail() is disabled.';
        return false;
    }

    $extra = PHP_OS_FAMILY === 'Windows' ? '' : '-f' . $fromEmail;
    $sent = $extra !== ''
        ? @mail($toEmail, '=?UTF-8?B?' . base64_encode($subject) . '?=', $html, implode("\r\n", $headers), $extra)
        : @mail($toEmail, '=?UTF-8?B?' . base64_encode($subject) . '?=', $html, implode("\r\n", $headers));

    if ($sent) {
        return true;
    }

    $last = error_get_last();
    $hint = ($last && !empty($last['message'])) ? ' ' . $last['message'] : '';
    $GLOBALS['ne_last_mail_error'] = 'SMTP_HOST, SMTP_USER, and SMTP_PASS are empty in public/api/.env, and PHP mail() cannot send from this computer.' . $hint;
    return false;
}

if (!function_exists('deliverMail')) {
    function deliverMail(
        $toEmail,
        $toName,
        $subject,
        $html,
        $alt,
        $replyEmail = '',
        $replyName = ''
    ) {
        return ne_deliver_mail(
            (string) $toEmail,
            (string) $toName,
            (string) $subject,
            (string) $html,
            (string) $alt,
            (string) $replyEmail,
            (string) $replyName
        );
    }
}

if (!function_exists('findAutoload')) {
    function findAutoload()
    {
        return ne_find_autoload();
    }
}
