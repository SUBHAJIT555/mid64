<?php
/**
 * Prepaid store credits are NOT used on this site. This file only provides inert versions of
 * the functions that mpurse.php (shared with the other merchant sites) calls, so the same
 * payment code can run here unchanged. Nothing is read from or written to any ledger.
 */
if (!defined('FD_API')) {
    http_response_code(404);
    exit;
}

class FdCreditError extends Exception
{
    public $httpCode;
    public $extra;

    public function __construct($httpCode, $message, $extra = array())
    {
        parent::__construct($message);
        $this->httpCode = $httpCode;
        $this->extra = $extra;
    }
}

function fdCreditOff()
{
    throw new FdCreditError(404, 'Prepaid credits are not available on this website.');
}

function fdCreditSettings() { fdCreditOff(); }
function fdCreditSecret() { fdCreditOff(); }
function fdCreditDir() { fdCreditOff(); }
function fdLedger($fn, $write = true) { fdCreditOff(); }
function fdTopupBonus($amount) { return 0; }
function fdCheckToken($input) { return array(null, null, 'Prepaid credits are not available on this website.'); }
function fdIssueToken($orderId, $amount, $paymentRef, $bonus = 0) { fdCreditOff(); }
function fdIssuedForOrder($orderId) { return null; }
function fdReserve($orderId, $hash, $amount, $bonus, $ttlSeconds) { fdCreditOff(); }
function fdRekeyHold($oldId, $newId) { return false; }
function fdCommitHold($orderId) { return 'none'; }
function fdReleaseHold($orderId, $reason) { return false; }
function fdRedeemNow($orderId, $hash, $amount, $bonus, $idemKey) { fdCreditOff(); }
function fdExpiredHolds($limit) { return array(); }
function fdRecordPromoUse($code, $mobile, $orderId) { return true; }
