const WINNER_STORAGE_BUCKET = "winners";

function sanitizeFileName(fileName) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
}

export function buildWinnerVerificationPath(userId, drawId, fileName) {
  const safeFileName = sanitizeFileName(fileName || "verification.png");
  return `${userId}/${drawId}/${Date.now()}-${safeFileName}`;
}

export function getWinnerVerificationBucket() {
  return WINNER_STORAGE_BUCKET;
}

export function formatWinnerVerificationFileUrl(path) {
  return `${WINNER_STORAGE_BUCKET}/${path}`;
}

export function getWinnerVerificationObjectPath(fileUrl) {
  return fileUrl.startsWith(`${WINNER_STORAGE_BUCKET}/`)
    ? fileUrl.slice(WINNER_STORAGE_BUCKET.length + 1)
    : fileUrl;
}
