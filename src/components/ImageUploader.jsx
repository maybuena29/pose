import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, X, Plus, AlertCircle } from 'lucide-react';
import { createTrackedBlobUrl } from '../utils/privacyUtils';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

export default function ImageUploader({
  photos = [],
  onPhotosAdded,
  onPhotoRemoved,
  onPhotoReplaced,
  selectedSlotIndex = 0,
  onAssignPhotoToSlot,
}) {
  const fileInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const [replacingPhotoId, setReplacingPhotoId] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Process selected file list
  const processFiles = (files) => {
    setErrorMessage(null);
    const validPhotos = [];
    const invalidFiles = [];

    Array.from(files).forEach((file) => {
      if (ALLOWED_TYPES.includes(file.type.toLowerCase())) {
        const url = createTrackedBlobUrl(file);
        validPhotos.push({
          id: `up_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          url,
          name: file.name,
          presetId: 'original',
          adjustments: {}
        });
      } else {
        invalidFiles.push(file.name);
      }
    });

    if (invalidFiles.length > 0) {
      setErrorMessage(`Unsupported format: ${invalidFiles.join(', ')}. Please use JPG, PNG, or WebP.`);
    }

    if (validPhotos.length > 0) {
      onPhotosAdded(validPhotos);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
      e.target.value = ''; // reset so same file can be re-selected if desired
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  // Replace photo handler
  const handleReplaceClick = (photoId) => {
    setReplacingPhotoId(photoId);
    if (replaceInputRef.current) {
      replaceInputRef.current.click();
    }
  };

  const handleReplaceFileChange = (e) => {
    if (e.target.files && e.target.files[0] && replacingPhotoId) {
      const file = e.target.files[0];
      if (ALLOWED_TYPES.includes(file.type.toLowerCase())) {
        const url = createTrackedBlobUrl(file);
        onPhotoReplaced(replacingPhotoId, {
          id: replacingPhotoId,
          url,
          name: file.name,
          presetId: 'original',
          adjustments: {}
        });
        setReplacingPhotoId(null);
      } else {
        setErrorMessage('Unsupported format. Please select JPG, PNG, or WebP.');
      }
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      
      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/jpg"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/jpg"
        onChange={handleReplaceFileChange}
        className="hidden"
      />

      {/* Upload Drop Zone / Button */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-4 text-center transition-all ${
          isDragging 
            ? 'border-studio-900 bg-studio-100/80 scale-[0.99]' 
            : 'border-studio-300 hover:border-studio-500 bg-white/70 hover:bg-studio-100/40'
        }`}
      >
        <div className="flex flex-col items-center justify-center gap-1.5 py-2">
          <div className="w-10 h-10 rounded-full bg-studio-100 flex items-center justify-center text-studio-700">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-studio-800">
              Drop photos here or <span className="underline font-semibold text-studio-900">browse</span>
            </p>
            <p className="text-[11px] text-studio-500 mt-0.5 font-mono">
              Supports JPG, PNG, WebP • 100% Private (device memory only)
            </p>
          </div>
        </div>
      </div>

      {/* Error message if unsupported format */}
      {errorMessage && (
        <div className="flex items-center gap-2 p-3 text-xs bg-red-50 text-red-700 rounded-xl border border-red-200">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
          <button 
            onClick={() => setErrorMessage(null)} 
            className="ml-auto text-red-500 hover:text-red-700"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Uploaded Photos Reel */}
      {photos.some((p) => p?.url) && (
        <div>
          <div className="flex items-center justify-between mb-1.5 text-xs text-studio-600 font-medium">
            <span>Photos in Session ({photos.filter((p) => p?.url).length})</span>
            <span className="text-[10px] text-studio-400 font-mono">Tap photo to replace</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {photos.map((photo, index) => {
              if (!photo?.url) return null;
              return (
                <div 
                  key={photo.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/pose-photo-index', String(index));
                    e.dataTransfer.effectAllowed = 'copyMove';
                  }}
                  className="relative flex-shrink-0 group rounded-xl overflow-hidden border border-studio-200 bg-studio-100 shadow-sm cursor-grab active:cursor-grabbing"
                >
                  <img
                    src={photo.url}
                    alt={`Photo ${index + 1}`}
                    draggable={false}
                    onClick={() => handleReplaceClick(photo.id)}
                    className="w-16 h-20 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                    title="Click to replace or drag onto canvas slot"
                  />

                  <span className="absolute bottom-1 left-1 bg-black/60 text-[9px] font-mono px-1 rounded text-white pointer-events-none">
                    #{index + 1}
                  </span>

                  {onAssignPhotoToSlot && selectedSlotIndex !== index && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAssignPhotoToSlot(index);
                      }}
                      className="absolute bottom-1 right-1 bg-studio-900/85 hover:bg-studio-900 text-white text-[9px] font-mono px-1.5 py-0.5 rounded shadow active:scale-95 transition-all"
                      title={`Move or swap to Slot #${selectedSlotIndex + 1}`}
                    >
                      →#{selectedSlotIndex + 1}
                    </button>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPhotoRemoved(photo.id);
                    }}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-studio-900/80 text-white flex items-center justify-center shadow hover:bg-red-600 transition-colors"
                    title="Remove photo"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            {/* Quick Add More Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-16 h-20 flex-shrink-0 rounded-xl border border-dashed border-studio-300 hover:border-studio-500 flex flex-col items-center justify-center gap-1 text-studio-500 hover:text-studio-900 bg-studio-50 transition-colors"
              title="Add more photos"
            >
              <Plus className="w-5 h-5" />
              <span className="text-[9px] font-medium uppercase font-mono">Add</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
