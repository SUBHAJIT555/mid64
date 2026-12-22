<?php
/**
 * Server-side pricing. Every amount that is charged is calculated here from api/catalog.json
 * (generated from public/fakedata/products.json by scripts/export-catalog.mjs), never from
 * prices sent by the browser.
 *
 * Order of calculation:
 *   1. Subtotal  = sum of (catalogue net price x qty)   (must be within orderLimits)
 *   2. Promotion = best promo code, if any are configured (none by default)
 *   3. Delivery  = free when (subtotal - promotion) >= shipping.freeAbove, else shipping.charge
 *   4. Payable   = subtotal - promotion + delivery
 * All amounts are whole rupees.
 *
 * Weight-based products ("weighed": true in the catalogue) are priced per kg: the customer sends
 * the weight in grams and the unit price is round(price per kg x grams / 1000). Packs are priced
 * per piece as before.
 */
if (!defined('FD_API')) {
    http_response_code(404);
    exit;
}

function fdCatalog()
{
    static $catalog = null;
    if ($catalog !== null) {
        return $catalog;
    }
    $path = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'catalog.json';
    $decoded = is_file($path) ? json_decode((string) file_get_contents($path), true) : null;
    if (!is_array($decoded) || empty($decoded['products']) || !is_array($decoded['products'])) {
        fail(500, 'Product catalogue is missing. Run "yarn catalog" and upload api/catalog.json.');
    }
    $byId = array();
    foreach ($decoded['products'] as $p) {
        if (is_array($p) && isset($p['id'])) {
            $byId[(string) $p['id']] = $p;
        }
    }
    $decoded['byId'] = $byId;
    $defaults = array(
        'promoCodes' => array(),
        'creditBonus' => array('enabled' => false),
        'orderLimits' => array('min' => 1, 'max' => 500000),
        'shipping' => array('freeAbove' => 999, 'charge' => 50),
        'maxQty' => 50,
    );
    foreach ($defaults as $key => $default) {
        if (!isset($decoded[$key]) || (is_array($default) && !is_array($decoded[$key]))) {
            $decoded[$key] = $default;
        }
    }
    return $catalog = $decoded;
}

function fdNormalizeCode($code)
{
    return strtoupper(preg_replace('/\s+/', '', (string) $code));
}

/** Promo codes: configure them in the catalogue "promoCodes" map. None by default. */
function fdPromo($code, $subtotal, $mobile)
{
    $c = fdNormalizeCode($code);
    if ($c === '') {
        return array(false, 0, '');
    }
    $codes = fdCatalog()['promoCodes'];
    if (!isset($codes[$c]) || !is_array($codes[$c])) {
        return array(false, 0, 'This code is not valid.');
    }
    $rule = $codes[$c];
    if ($subtotal < (int) $rule['minOrder']) {
        return array(true, 0, 'Add items worth Rs ' . ((int) $rule['minOrder'] - $subtotal) . ' more to use ' . $c . '.');
    }
    $raw = $rule['type'] === 'flat' ? (int) $rule['amount'] : min((int) $rule['maxDiscount'], (int) floor($subtotal * (int) $rule['percent'] / 100));
    return array(true, min($raw, $subtotal), '');
}

/** Delivery charge for an order value (after any promotion). */
function fdShipping($amount)
{
    $rule = fdCatalog()['shipping'];
    if ($amount <= 0) {
        return 0;
    }
    return $amount >= (int) $rule['freeAbove'] ? 0 : (int) $rule['charge'];
}

/** 250 -> "250 g", 1000 -> "1 kg", 1500 -> "1.5 kg" */
function fdWeightLabel($grams)
{
    if ($grams < 1000) {
        return $grams . ' g';
    }
    return rtrim(rtrim(number_format($grams / 1000, 3, '.', ''), '0'), '.') . ' kg';
}

/** Prices cart rows [{id, quantity, grams?}] against the catalogue. */
function fdPriceCart($rows, $code, $now, $mobile = '')
{
    $cat = fdCatalog();
    if (!is_array($rows) || count($rows) === 0) {
        fail(422, 'Your cart is empty.');
    }
    if (count($rows) > 60) {
        cartFail();
    }
    $lines = array();
    $seen = array();
    foreach ($rows as $row) {
        if (!is_array($row)) {
            cartFail();
        }
        $id = isset($row['id']) && (is_string($row['id']) || is_int($row['id'])) ? (string) $row['id'] : '';
        $qty = isset($row['quantity']) && is_numeric($row['quantity']) ? (int) $row['quantity'] : 0;
        if ($id === '' || !isset($cat['byId'][$id])) {
            cartFail();
        }
        if ($qty < 1 || $qty > (int) $cat['maxQty']) {
            cartFail();
        }
        $p = $cat['byId'][$id];
        $unit = (int) $p['price'];
        if ($unit <= 0) {
            cartFail();
        }
        $name = (string) $p['name'];
        $key = $id;
        $grams = 0;
        if (!empty($p['weighed'])) {
            $w = isset($cat['weight']) && is_array($cat['weight']) ? $cat['weight'] : array('min' => 250, 'max' => 50000, 'step' => 50);
            $g = isset($row['grams']) ? $row['grams'] : null;
            if (!(is_int($g) || (is_string($g) && ctype_digit($g)))) {
                cartFail();
            }
            $grams = (int) $g;
            if ($grams < (int) $w['min'] || $grams > (int) $w['max'] || $grams % (int) $w['step'] !== 0) {
                cartFail();
            }
            // price per kg -> price of this weight, rounded to the nearest rupee
            $unit = intdiv($unit * $grams + 500, 1000);
            if ($unit <= 0) {
                cartFail();
            }
            $name .= ' (' . fdWeightLabel($grams) . ')';
            $key = $id . '|' . $grams;
        }
        if (isset($seen[$key])) {
            cartFail();
        }
        $seen[$key] = true;
        $lines[] = array(
            'id' => $id,
            'type' => 'product',
            'name' => substr($name, 0, 180),
            'quantity' => $qty,
            'grams' => $grams,
            'unit_price' => $unit,
            'line_total' => $unit * $qty,
        );
    }

    $subtotal = 0;
    foreach ($lines as $l) {
        $subtotal += $l['line_total'];
    }
    $limits = $cat['orderLimits'];
    if ($subtotal < (int) $limits['min']) {
        fail(422, 'The minimum order is Rs ' . (int) $limits['min'] . '.');
    }
    if ($subtotal > (int) $limits['max']) {
        fail(422, 'The maximum order is Rs ' . number_format((int) $limits['max']) . '. Please reduce the quantity or split your order.');
    }

    $promotion = null;
    $c = fdNormalizeCode($code);
    list($codeValid, $codeDiscount, $codeMessage) = fdPromo($c, $subtotal, $mobile);
    if ($codeDiscount > 0) {
        $promotion = array('source' => 'code', 'id' => $c, 'title' => 'Code ' . $c, 'discount' => $codeDiscount);
    }
    $promoDiscount = $promotion ? min($promotion['discount'], $subtotal) : 0;
    $afterPromo = $subtotal - $promoDiscount;
    $shipping = fdShipping($afterPromo);

    return array(
        'lines' => $lines,
        'subtotal' => $subtotal,
        'mrp_total' => $subtotal,
        'deal_savings' => 0,
        'promotion' => $promotion,
        'promo_discount' => $promoDiscount,
        'referral' => array('code' => $c, 'valid' => $codeValid, 'applied' => $promotion !== null, 'message' => $codeMessage, 'first_order' => false),
        'shipping' => $shipping,
        'free_shipping_above' => (int) $cat['shipping']['freeAbove'],
        'eligible_total' => $afterPromo + $shipping,
        'sale_active' => false,
    );
}

/** Store credits are not used on this site: the whole eligible total is payable. */
function fdApplyCredits($pricing, $available, $requested = 0)
{
    $pricing['credit_bonus'] = 0;
    $pricing['credits_max'] = 0;
    $pricing['credits_applied'] = 0;
    $pricing['payable'] = (int) $pricing['eligible_total'];
    return $pricing;
}

function fdSummary($pricing)
{
    return array(
        'subtotal' => (int) $pricing['subtotal'],
        'mrp_total' => (int) $pricing['subtotal'],
        'promotion' => $pricing['promotion'] ? $pricing['promotion']['title'] : '',
        'promo_discount' => (int) $pricing['promo_discount'],
        'shipping' => isset($pricing['shipping']) ? (int) $pricing['shipping'] : 0,
        'credit_bonus' => 0,
        'credits_applied' => 0,
        'payable' => isset($pricing['payable']) ? (int) $pricing['payable'] : (int) $pricing['eligible_total'],
    );
}
