import React, { useState } from 'react';
import { uploadFileObject } from '../services/storageService';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';

function storageErrorMessage(err) {
  if (!err?.code) return err?.message || 'Upload failed. Try again.';
  if (err.code === 'storage/unauthorized') {
    return 'Upload denied: sign in again or use a video/image file (see allowed formats).';
  }
  if (err.code === 'storage/canceled') return 'Upload was canceled.';
  if (err.code === 'storage/quota-exceeded') return 'Storage quota exceeded.';
  return err.message || 'Upload failed. Try again.';
}

export default function UploadZone({
  destinationPath,
  onComplete,
  disabled = false,
  accept = 'video/*,image/*',
}) {
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    const input = e.target;
    if (!file) return;

    if (file.size > 100 * 1024 * 1024) {
      toast.error("File is too large (max 100MB).");
      input.value = '';
      return;
    }

    setProgress(0);
    setUploading(true);
    let url;
    try {
      url = await uploadFileObject(file, destinationPath, setProgress);
    } catch (err) {
      const msg = typeof err?.message === 'string' && err.message.startsWith('Unsupported')
        ? err.message
        : storageErrorMessage(err);
      toast.error(msg);
      input.value = '';
      setUploading(false);
      setProgress(0);
      return;
    }

    // Storage is done — release the upload UI immediately. Saving to Firestore / navigation
    // can take longer or hang offline; that must not keep the bar stuck on “uploading”.
    setUploading(false);
    setProgress(0);
    input.value = '';

    if (onComplete) {
      Promise.resolve(onComplete(url)).catch((err) => {
        const msg =
          typeof err?.message === 'string' && err.message.startsWith('Unsupported')
            ? err.message
            : storageErrorMessage(err);
        toast.error(msg);
      });
    }
  };

  return (
    <div className={`w-full flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-xl hover:bg-slate-50 transition-colors ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="space-y-1 text-center w-full max-w-sm">
        {uploading ? (
          <div className="w-full">
            <div className="w-full bg-slate-200 rounded-full h-2.5 mb-2 overflow-hidden">
              {progress <= 1 ? (
                <div className="h-full w-full rounded-full bg-indigo-400/40 animate-pulse" />
              ) : (
                <div
                  className="bg-indigo-600 h-2.5 rounded-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              )}
            </div>
            <p className="text-sm text-slate-500 font-medium">
              {progress <= 1 ? 'Starting upload…' : `Uploading: ${progress}%`}
            </p>
          </div>
        ) : (
          <>
            <Upload className="mx-auto h-12 w-12 text-indigo-400 mb-3" />
            <div className="flex text-sm text-slate-600 justify-center">
              <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500 p-1">
                <span>Upload a file</span>
                <input id="file-upload" name="file-upload" type="file" accept={accept} className="sr-only" onChange={handleFileChange} disabled={disabled} />
              </label>
              <p className="pl-1 pt-1">or drag and drop</p>
            </div>
            <p className="text-xs text-slate-500 mt-2">MP4, MOV, WebM, JPG up to 100MB</p>
          </>
        )}
      </div>
    </div>
  );
}
