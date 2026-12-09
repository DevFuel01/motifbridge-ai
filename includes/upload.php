<?php
/**
 * MotifBridge AI - Secure Image Upload Validator & Handler
 */

declare(strict_types=1);

function mb_handle_image_upload(array $file): array
{
    if (!isset($file['error']) || is_array($file['error'])) {
        throw new InvalidArgumentException('Invalid file upload parameters.');
    }

    $errorMessages = [
        UPLOAD_ERR_INI_SIZE   => 'Uploaded image exceeds server size limit.',
        UPLOAD_ERR_FORM_SIZE  => 'Uploaded image exceeds form size limit.',
        UPLOAD_ERR_PARTIAL    => 'Image upload was interrupted. Please try again.',
        UPLOAD_ERR_NO_FILE    => 'Please select an image file to upload.',
        UPLOAD_ERR_NO_TMP_DIR => 'Server temporary upload folder is unavailable.',
        UPLOAD_ERR_CANT_WRITE => 'Failed to write uploaded image to disk.',
        UPLOAD_ERR_EXTENSION  => 'Image upload stopped by server policy.',
    ];

    if ($file['error'] !== UPLOAD_ERR_OK) {
        throw new InvalidArgumentException($errorMessages[$file['error']] ?? 'Image upload failed.');
    }

    $limitMb = max(1, min(15, (int)mb_get_app_setting('max_upload_mb', mb_config('max_upload_mb', 8))));
    $maxBytes = $limitMb * 1024 * 1024;
    if (($file['size'] ?? 0) <= 0 || $file['size'] > $maxBytes) {
        throw new InvalidArgumentException(
            sprintf('Image file must be under %d MB.', $limitMb)
        );
    }

    $tmpPath = (string)$file['tmp_name'];
    if (!is_uploaded_file($tmpPath)) {
        throw new InvalidArgumentException('Upload verification failed.');
    }

    // Strict server-side MIME detection using fileinfo magic bytes
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($tmpPath);

    $allowedMap = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
    ];

    if (!is_string($mime) || !isset($allowedMap[$mime])) {
        throw new InvalidArgumentException('Unsupported image format. Please upload JPG, JPEG, PNG, or WebP.');
    }

    // Confirm valid image dimensions via getimagesize
    $dimensions = @getimagesize($tmpPath);
    if ($dimensions === false || ($dimensions[0] ?? 0) < 16 || ($dimensions[1] ?? 0) < 16) {
        throw new InvalidArgumentException('The uploaded file does not appear to be a valid image.');
    }
    if ($dimensions[0] > 8000 || $dimensions[1] > 8000) {
        throw new InvalidArgumentException('Image resolution is too large (maximum 8000x8000 pixels).');
    }

    $uploadDir = MOTIFBRIDGE_ROOT . '/uploads/artworks';
    if (!is_dir($uploadDir) && !@mkdir($uploadDir, 0755, true)) {
        throw new RuntimeException('Unable to prepare uploads directory.');
    }

    $ext = $allowedMap[$mime];
    $safeName = 'art_' . date('Ymd_His') . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
    $destPath = $uploadDir . '/' . $safeName;

    if (!move_uploaded_file($tmpPath, $destPath)) {
        throw new RuntimeException('Failed to store uploaded artwork safely.');
    }

    @chmod($destPath, 0644);

    return [
        'filename'      => $safeName,
        'relative_path' => 'uploads/artworks/' . $safeName,
        'absolute_path' => $destPath,
        'mime_type'     => $mime,
        'width'         => (int)$dimensions[0],
        'height'        => (int)$dimensions[1],
        'size_bytes'    => (int)$file['size'],
    ];
}
