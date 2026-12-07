import React from 'react';
import PhotoEditor from '../components/PhotoEditor';

export default function Studio({
  photos,
  setPhotos,
  onResetSession,
  onSaveDesignToSession,
  onNavigateHome,
  initialLayoutId,
  initialThemeId,
}) {
  return (
    <div className="w-full h-full">
      <PhotoEditor
        photos={photos}
        setPhotos={setPhotos}
        onResetSession={onResetSession}
        onSaveDesignToSession={onSaveDesignToSession}
        onNavigateHome={onNavigateHome}
        initialLayoutId={initialLayoutId}
        initialThemeId={initialThemeId}
      />
    </div>
  );
}
