const STORAGE_BUCKET = (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '').trim();

const normalizeStoragePath = (path: string) => path.replace(/^\/+/, '').replace(/\\/g, '/');

const encodeStoragePath = (path: string) =>
  path
    .split('/')
    .map((segment) => encodeURIComponent(decodeURIComponent(segment)))
    .join('/');

export function getFirebaseStorageBaseUrl(path: string) {
  const normalizedPath = normalizeStoragePath(path).replace(/\/+$/, '');

  if (!normalizedPath) {
    return '';
  }

  if (!STORAGE_BUCKET) {
    return `/${normalizedPath}/`;
  }

  const encodedPath = encodeStoragePath(normalizedPath);
  return `https://storage.googleapis.com/${STORAGE_BUCKET}/${encodedPath}/`;
}

export function getFirebaseStorageUrl(path: string) {
  const normalizedPath = normalizeStoragePath(path);

  if (!normalizedPath) {
    return '';
  }

  const encodedPath = encodeStoragePath(normalizedPath);

  if (!STORAGE_BUCKET) {
    return `/${normalizedPath}`;
  }

  return `https://firebasestorage.googleapis.com/v0/b/${STORAGE_BUCKET}/o/${encodedPath}?alt=media`;
}
