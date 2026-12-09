import React, { useState, useEffect } from 'react';
import { ShieldCheck, RefreshCw, Menu, X } from 'lucide-react';
import { PRIVACY_STATEMENT } from '../utils/privacyUtils';

export default function Navbar({ activePage, setActivePage, onResetSession, hasPhotos }) {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen]);

  const navigateTo = (page) => {
    setActivePage(page);
    setIsDrawerOpen(false);
  };

  const drawerNavItems = [
    { id: 'home', label: 'Home' },
    { id: 'templates', label: 'Templates' },
    { id: 'my-designs', label: 'My Designs' },
  ];

  return (
    <>
      <header className={`sticky top-0 z-40 border-b border-studio-200/60 px-3.5 sm:px-8 py-3 transition-all ${isDrawerOpen ? 'bg-studio-50' : 'bg-studio-50/95 backdrop-blur-md'}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2 cursor-pointer group min-w-0"
          >
            <div className="w-8 h-8 rounded-full bg-studio-900 text-studio-50 flex items-center justify-center font-serif font-bold text-sm tracking-wider shadow-sm transition-transform group-hover:scale-105 flex-shrink-0">
              P.
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-serif font-bold text-lg sm:text-xl tracking-tight text-studio-900">
                  POSE.
                </span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-studio-200/70 text-studio-700 tracking-wider hidden xs:inline-block">
                  Studio
                </span>
              </div>
              <p className="text-[10px] text-studio-500 font-sans tracking-wide hidden sm:block">
                Your moment, your style.
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-studio-600">
            <button
              onClick={() => navigateTo('home')}
              className={`px-3 py-1.5 rounded-full transition-all ${
                activePage === 'home' 
                  ? 'bg-studio-900 text-studio-50' 
                  : 'hover:text-studio-900 hover:bg-studio-100'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => navigateTo('studio')}
              className={`px-3 py-1.5 rounded-full transition-all ${
                activePage === 'studio' 
                  ? 'bg-studio-900 text-studio-50' 
                  : 'hover:text-studio-900 hover:bg-studio-100'
              }`}
            >
              Studio
            </button>
            <button
              onClick={() => navigateTo('templates')}
              className={`px-3 py-1.5 rounded-full transition-all ${
                activePage === 'templates' 
                  ? 'bg-studio-900 text-studio-50' 
                  : 'hover:text-studio-900 hover:bg-studio-100'
              }`}
            >
              Templates
            </button>
            <button
              onClick={() => navigateTo('my-designs')}
              className={`px-3 py-1.5 rounded-full transition-all ${
                activePage === 'my-designs' 
                  ? 'bg-studio-900 text-studio-50' 
                  : 'hover:text-studio-900 hover:bg-studio-100'
              }`}
            >
              My Designs
            </button>
          </nav>

          {/* Right Action: Privacy Badge, Session Reset, Mobile Studio CTA & Drawer Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <button
              onClick={() => setShowPrivacyModal(true)}
              className="flex items-center text-xs text-studio-600 hover:text-studio-900 px-2.5 py-1 rounded-full bg-studio-100 border border-studio-200 hover:bg-studio-200/60 transition-colors"
              title="Click to view privacy guarantee"
            >
              <span className="hidden sm:inline font-mono text-[11px]">100% Private</span>
              <span className="sm:hidden font-mono text-[11px]">Private</span>
            </button>

            {hasPhotos && (
              <button
                onClick={onResetSession}
                className="text-xs text-studio-500 hover:text-red-600 p-1.5 rounded-full hover:bg-red-50 transition-colors"
                title="Clear current session photos"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => navigateTo('studio')}
              className="md:hidden flex items-center bg-studio-900 text-studio-50 text-xs px-3 py-1.5 rounded-full font-medium shadow-sm active:scale-95 transition-transform"
            >
              Studio
            </button>

            <button
              type="button"
              onClick={() => setIsDrawerOpen((prev) => !prev)}
              aria-expanded={isDrawerOpen}
              aria-label={isDrawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden w-8 h-8 rounded-full border border-studio-200 bg-white text-studio-800 hover:bg-studio-100 flex items-center justify-center transition-colors shadow-2xs"
            >
              {isDrawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Top Navigation Drawer */}
        {isDrawerOpen && (
          <div className="md:hidden absolute inset-x-0 top-full z-40 bg-studio-50 border-b border-studio-200 shadow-2xl px-4 pt-3 pb-4 animate-fade-in">
            <div className="max-w-md mx-auto space-y-2">
              <div className="flex items-center justify-between px-1 pb-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-studio-500">
                  Navigation
                </span>
                <span className="text-[10px] font-mono text-studio-400">
                  On-Device Studio
                </span>
              </div>

              {drawerNavItems.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    className={`w-full flex items-center px-4 py-2.5 rounded-2xl border text-sm transition-all touch-manipulation ${
                      isActive
                        ? 'bg-studio-200 border-studio-300 text-studio-900 font-semibold shadow-2xs'
                        : 'bg-white border-studio-200 text-studio-700 hover:bg-studio-100'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {/* Emphasized Black Studio CTA Button inside Drawer */}
              <button
                onClick={() => navigateTo('studio')}
                className="w-full flex items-center px-4 py-3 rounded-2xl bg-studio-900 text-studio-50 hover:bg-studio-800 text-sm font-semibold shadow-sm active:scale-[0.99] transition-all touch-manipulation mt-1"
              >
                <span>Studio</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Backdrop to dismiss mobile drawer cleanly */}
      {isDrawerOpen && (
        <div
          onClick={() => setIsDrawerOpen(false)}
          className="md:hidden fixed inset-0 z-30 bg-black/25 backdrop-blur-[1px]"
          aria-hidden="true"
        />
      )}

      {/* Privacy Guarantee Modal */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-studio-200 text-left">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-full bg-emerald-50 text-emerald-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-lg text-studio-900">
                Strict Privacy Promise
              </h3>
            </div>
            
            <p className="text-sm text-studio-600 leading-relaxed mb-4">
              {PRIVACY_STATEMENT.banner}
            </p>

            <div className="space-y-2 text-xs text-studio-500 bg-studio-50 p-3 rounded-xl border border-studio-200 mb-5">
              <div className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Zero server uploads: everything renders on your device GPU/CPU.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>No database, cookies, or account tracking.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Closing or refreshing this tab completely clears memory.</span>
              </div>
            </div>

            <button
              onClick={() => setShowPrivacyModal(false)}
              className="w-full py-2.5 rounded-xl bg-studio-900 text-studio-50 font-medium text-sm hover:bg-studio-800 transition-colors"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </>
  );
}
