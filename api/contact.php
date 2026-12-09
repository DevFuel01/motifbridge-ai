<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'GET') {
    mb_json_response([
        'ok'       => true,
        'channels' => [
            'organization' => 'DevFuel Technologies Ltd.',
            'email'        => 'hello@devfuel.tech',
            'partnerships' => 'cultural-archives@devfuel.tech',
            'event'        => 'InnovArt 2027 — Art and Technology Hack Day',
            'location'     => 'Lagos, Nigeria & Pan-African Digital Studio',
        ],
    ]);
}

if ($method === 'POST') {
    $body = mb_get_json_body();
    mb_require_csrf($body);

    $rate = mb_rate_limit_check('contact_form', 8, 600);
    if (!$rate['allowed']) {
        mb_json_error('Too many contact submissions. Please wait before sending another message.', 429);
    }

    $name = mb_str_clean($body['full_name'] ?? '', 120);
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $org = mb_str_clean($body['organization'] ?? '', 160);
    $inquiry = (string)($body['inquiry_type'] ?? 'general');
    $message = mb_str_clean($body['message'] ?? '', 3000);

    $allowedInquiries = ['general', 'partnership', 'cultural_archive', 'educator', 'accessibility', 'press'];
    if (!in_array($inquiry, $allowedInquiries, true)) {
        $inquiry = 'general';
    }

    if (mb_strlen($name) < 2) {
        mb_json_error('Please enter your name (at least 2 characters).', 422);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        mb_json_error('Please enter a valid email address.', 422);
    }
    if (mb_strlen($message) < 10) {
        mb_json_error('Please provide a message of at least 10 characters.', 422);
    }

    try {
        $stmt = mb_db()->prepare(
            'INSERT INTO contact_messages (full_name, email, organization, inquiry_type, message)
             VALUES (:name, :email, :org, :inq, :msg)'
        );
        $stmt->execute([
            ':name'  => $name,
            ':email' => $email,
            ':org'   => $org !== '' ? $org : null,
            ':inq'   => $inquiry,
            ':msg'   => $message,
        ]);

        mb_json_response([
            'ok'      => true,
            'id'      => (int)mb_db()->lastInsertId(),
            'message' => 'Thank you for reaching out to DevFuel Technologies Ltd. Your message has been recorded.',
        ], 201);
    } catch (Throwable $e) {
        mb_log_error('api.contact', $e->getMessage());
        mb_json_error('Unable to submit your message right now. Please try again.', 500);
    }
}

mb_json_error('Method not allowed.', 405);
