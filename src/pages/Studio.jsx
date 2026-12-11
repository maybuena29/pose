import React from 'react';
import PhotoEditor from '../components/PhotoEditor';

export default function Studio({
  photos,
  setPhotos,
  onResetSession,
  onSaveDesignToSession,
  onSyncDraft,
  onNavigateHome,
  initialLayoutId,
  initialThemeId,
  initialDesign = null,
}) {
  return (
    <div className="w-full h-full">
      <PhotoEditor
        photos={photos}
        setPhotos={setPhotos}
        onResetSession={onResetSession}
        onSaveDesignToSession={onSaveDesignToSession}
        onSyncDraft={onSyncDraft}
        onNavigateHome={onNavigateHome}
        initialLayoutId={initialLayoutId}
        initialThemeId={initialThemeId}
        initialDesign={initialDesign}
      />
    </div>
  );
}
