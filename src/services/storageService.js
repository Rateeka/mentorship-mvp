import { storage } from '../firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

/** Storage rules require video/* or image/* — browsers sometimes omit file.type. */
export function resolveUploadContentType(file) {
  if (file.type && /^video\/|^image\//.test(file.type)) {
    return file.type;
  }
  const n = file.name.toLowerCase();
  if (/\.(mp4|m4v)$/.test(n)) return 'video/mp4';
  if (/\.(mov)$/.test(n)) return 'video/quicktime';
  if (/\.(webm)$/.test(n)) return 'video/webm';
  if (/\.(jpe?g)$/.test(n)) return 'image/jpeg';
  if (/\.(png)$/.test(n)) return 'image/png';
  if (/\.(gif)$/.test(n)) return 'image/gif';
  if (/\.(webp)$/.test(n)) return 'image/webp';
  if (/\.(heic|heif)$/.test(n)) return 'image/heic';
  return null;
}

function safeFileName(name) {
  const base = name.replace(/[/\\#?]+/g, '-').trim() || 'upload';
  return base.slice(0, 200);
}

export const uploadFileObject = (file, pathPrefix, onProgress) => {
  const contentType = resolveUploadContentType(file);
  if (!contentType) {
    return Promise.reject(
      new Error(
        'Unsupported file type. Use a video (MP4, MOV, WebM) or image (JPG, PNG).'
      )
    );
  }

  const path = `${pathPrefix.replace(/\/$/, '')}/${safeFileName(file.name)}`;

  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file, { contentType });

    // First snapshot can be 0% for a while — show activity so the UI doesn’t look frozen.
    if (onProgress) onProgress(1);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const total =
          snapshot.totalBytes > 0 ? snapshot.totalBytes : file.size || 1;
        const transferred = snapshot.bytesTransferred;
        let pct = Math.min(100, (transferred / total) * 100);
        if (pct === 0 && snapshot.state === 'running') pct = 2;
        if (onProgress) onProgress(Math.min(100, Math.round(pct)));
      },
      (error) => reject(error),
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(downloadURL);
      }
    );
  });
};
