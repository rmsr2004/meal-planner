const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff]);

function detectPhotoType(data) {
    if (startsWith(data, JPEG_SIGNATURE)) {
        return 'image/jpeg';
    }
    if (startsWith(data, PNG_SIGNATURE)) {
        return 'image/png';
    }
    if (isWebp(data)) {
        return 'image/webp';
    }
    return null;
}

function startsWith(data, signature) {
    return data.subarray(0, signature.length).equals(signature);
}

function isWebp(data) {
    return data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP';
}

module.exports = { detectPhotoType };
