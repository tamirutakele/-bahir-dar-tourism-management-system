<?php
function ticket_code($bookingId): string
{
    $secret = 'change-this-to-your-own-long-random-text';
    $sign = substr(hash_hmac('sha256', (string)$bookingId, $secret), 0, 10);
    return "BDT-$bookingId-$sign";
}