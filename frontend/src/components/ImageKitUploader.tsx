'use client';

import { useState } from 'react';
import { IKUpload } from 'imagekitio-react';

interface ImageKitUploaderProps {
  publicKey: string;
  urlEndpoint: string;
  onUploadSuccess: (url: string) => void;
  currentFileUrl?: string | null;
  accept?: string;
  maxFileSize?: number;
  label: string;
}

export default function ImageKitUploader({
  publicKey,
  urlEndpoint,
  onUploadSuccess,
  currentFileUrl,
  accept = 'image/*',
  maxFileSize = 5242880, // 5MB
  label,
}: ImageKitUploaderProps) {
  const [uploading, setUploading] = useState(false);

  const handleSuccess = (response: any) => {
    if (response.url) {
      onUploadSuccess(response.url);
    }
    setUploading(false);
  };

  const handleStart = () => {
    setUploading(true);
  };

  const handleError = (error: any) => {
    console.error('Error subiendo:', error);
    setUploading(false);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-blue-200">{label}</label>
      
      {currentFileUrl && (
        <div className="mb-2">
          {accept.includes('image') ? (
            <img
              src={currentFileUrl}
              alt="Archivo actual"
              className="max-h-32 rounded border border-slate-600"
            />
          ) : (
            <a
              href={currentFileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 text-sm"
            >
              Ver archivo actual
            </a>
          )}
        </div>
      )}

      <div className="bg-slate-700 rounded-lg p-4">
        <IKUpload
          publicKey={publicKey}
          urlEndpoint={urlEndpoint}
          onSuccess={handleSuccess}
          onStart={handleStart}
          onError={handleError}
          accept={accept}
          maxFileSize={maxFileSize}
          multiple={false}
          className="text-white"
          style={{ width: '100%' }}
        />
      </div>

      {uploading && (
        <p className="text-sm text-blue-300">Subiendo archivo...</p>
      )}
    </div>
  );
}
