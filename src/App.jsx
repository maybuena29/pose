import React, { useState } from 'react';
import Navbar from './components/Navbar';
import CameraCapture from './components/CameraCapture';
import ImageUploader from './components/ImageUploader';
import Home from './pages/Home';
import Studio from './pages/Studio';
import Templates from './pages/Templates';
import MyDesigns from './pages/MyDesigns';
import { purgeAllMemoryUrls } from './utils/privacyUtils';
import { LAYOUTS, THEMES } from './utils/templatesData';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [photos, setPhotos] = useState([]);
  const [sessionDesigns, setSessionDesigns] = useState([]);
  
  // Track selected template & theme across pages
  const [selectedLayoutId, setSelectedLayoutId] = useState('strip_4');
  const [selectedThemeId, setSelectedThemeId] = useState('minimalist');

  // Direct camera / upload modal triggers from homepage
  const [isDirectCameraOpen, setIsDirectCameraOpen] = useState(false);
  const [isDirectUploadOpen, setIsDirectUploadOpen] = useState(false);

  // Reset entire session memory
  const handleResetSession = () => {
    if (window.confirm('Reset current studio session? All temporary in-memory photos will be cleared.')) {
      purgeAllMemoryUrls();
      setPhotos([]);
      setSessionDesigns([]);
      setActivePage('home');
    }
  };

  // When photos captured from camera
  const handlePhotosFromDirectCamera = (captured) => {
    setPhotos((prev) => [...captured, ...prev]);
    setIsDirectCameraOpen(false);
    setActivePage('studio');
  };

  // When photos uploaded from home
  const handlePhotosFromDirectUpload = (uploaded) => {
    setPhotos((prev) => [...uploaded, ...prev]);
    setIsDirectUploadOpen(false);
    setActivePage('studio');
  };

  // When user selects a template from Templates or Home page
  const handleSelectTemplate = (layoutId, themeId) => {
    if (layoutId) setSelectedLayoutId(layoutId);
    if (themeId) setSelectedThemeId(themeId);
    setActivePage('studio');
  };

  // Save an exported design to session
  const handleSaveDesignToSession = (exportOptions) => {
    const newDesign = {
      ...exportOptions,
      id: `design_${Date.now()}`,
      timestamp: Date.now(),
    };
    setSessionDesigns((prev) => [newDesign, ...prev]);
  };

  return (
    <div className="min-h-screen bg-studio-50 flex flex-col justify-between text-studio-900 font-sans selection:bg-studio-200 antialiased overflow-x-hidden">
      
      {/* Top Sticky Navbar: Visible on browsing pages (Home, Templates, My Designs); Studio has its own integrated header */}
      {activePage !== 'studio' && (
        <Navbar
          activePage={activePage}
          setActivePage={setActivePage}
          onResetSession={handleResetSession}
          hasPhotos={photos.length > 0}
        />
      )}

      {/* Main View Router */}
      <main className="flex-1 pb-safe">
        {activePage === 'home' && (
          <Home
            onStartWithCamera={() => setIsDirectCameraOpen(true)}
            onStartWithUpload={() => setIsDirectUploadOpen(true)}
            onSelectTemplate={(layoutId, themeId) => {
              handleSelectTemplate(layoutId, themeId);
            }}
            onNavigateToTemplates={() => setActivePage('templates')}
            onOpenStudio={() => setActivePage('studio')}
          />
        )}

        {activePage === 'studio' && (
          <Studio
            photos={photos}
            setPhotos={setPhotos}
            onResetSession={handleResetSession}
            onSaveDesignToSession={handleSaveDesignToSession}
            onNavigateHome={() => setActivePage('home')}
            initialLayoutId={selectedLayoutId}
            initialThemeId={selectedThemeId}
          />
        )}

        {activePage === 'templates' && (
          <Templates
            onSelectTemplateWithTheme={(layoutId, themeId) => {
              handleSelectTemplate(layoutId, themeId);
            }}
          />
        )}

        {activePage === 'my-designs' && (
          <MyDesigns
            sessionDesigns={sessionDesigns}
            onClearSessionDesigns={() => setSessionDesigns([])}
            onOpenStudio={() => setActivePage('studio')}
          />
        )}
      </main>

      {/* Site Footer: Visible on browsing pages with automatic current year & Netlify badge clearance */}
      {activePage !== 'studio' && (
        <footer className="border-t border-studio-200/70 bg-studio-50 px-4 sm:px-8 pt-6 pb-14 sm:pb-8 text-center no-print">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-studio-500">
            <p className="font-medium text-studio-700">
              &copy; {new Date().getFullYear()} Benjie Maybuena. All rights reserved.
            </p>
            <p className="text-[11px] font-mono text-studio-400">
              POSE. Digital Self-Photo Studio
            </p>
          </div>
        </footer>
      )}

      {/* Direct Camera Capture Modal (when launched from Home) */}
      {isDirectCameraOpen && (
        <CameraCapture
          onPhotosCaptured={handlePhotosFromDirectCamera}
          onClose={() => setIsDirectCameraOpen(false)}
          maxNeeded={4}
          onSwitchToUpload={() => {
            setIsDirectCameraOpen(false);
            setIsDirectUploadOpen(true);
          }}
        />
      )}

      {/* Direct Upload Modal (when launched from Home) */}
      {isDirectUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 shadow-2xl border border-studio-200 text-left">
            <h3 className="font-serif font-bold text-lg text-studio-900 mb-1">
              Upload Photos
            </h3>
            <p className="text-xs text-studio-500 mb-4">
              Select one or multiple photos to start your photo booth composition.
            </p>
            <ImageUploader
              photos={[]}
              onPhotosAdded={handlePhotosFromDirectUpload}
            />
            <button
              onClick={() => setIsDirectUploadOpen(false)}
              className="mt-4 w-full py-2.5 rounded-xl border border-studio-200 text-xs text-studio-600 hover:bg-studio-100 font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
