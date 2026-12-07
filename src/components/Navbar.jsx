import React, { useState } from 'react';
import { Camera, ShieldCheck, Sparkles, RefreshCw, Info } from 'lucide-react';
import { PRIVACY_STATEMENT } from '../utils/privacyUtils';

export default function Navbar({ activePage, setActivePage, onResetSession, hasPhotos }) {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-studio-50/90 backdrop-blur-md border-b border-studio-200/60 px-4 sm:px-8 py-3 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => setActivePage('home')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-full bg-studio-900 text-studio-50 flex items-center justify-center font-serif font-bold text-sm tracking-wider shadow-sm transition-transform group-hover:scale-105">
              P.
            </div>
            <div>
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
              onClick={() => setActivePage('home')}
              className={`px-3 py-1.5 rounded-full transition-all ${
                activePage === 'home' 
                  ? 'bg-studio-900 text-studio-50' 
                  : 'hover:text-studio-900 hover:bg-studio-100'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setActivePage('studio')}
              className={`px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${
                activePage === 'studio' 
                  ? 'bg-studio-900 text-studio-50' 
                  : 'hover:text-studio-900 hover:bg-studio-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Studio
            </button>
            <button
              onClick={() => setActivePage('templates')}
              className={`px-3 py-1.5 rounded-full transition-all ${
                activePage === 'templates' 
                  ? 'bg-studio-900 text-studio-50' 
                  : 'hover:text-studio-900 hover:bg-studio-100'
              }`}
            >
              Templates
            </button>
            <button
              onClick={() => setActivePage('my-designs')}
              className={`px-3 py-1.5 rounded-full transition-all ${
                activePage === 'my-designs' 
                  ? 'bg-studio-900 text-studio-50' 
                  : 'hover:text-studio-900 hover:bg-studio-100'
              }`}
            >
              My Designs
            </button>
          </nav>

          {/* Right Action: Privacy Badge & Session Reset */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPrivacyModal(true)}
              className="flex items-center gap-1 text-xs text-studio-600 hover:text-studio-900 px-2.5 py-1 rounded-full bg-studio-100 border border-studio-200 hover:bg-studio-200/60 transition-colors"
              title="Click to view privacy guarantee"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-sage" />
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
              onClick={() => setActivePage('studio')}
              className="md:hidden flex items-center gap-1 bg-studio-900 text-studio-50 text-xs px-3 py-1.5 rounded-full font-medium shadow-sm active:scale-95 transition-transform"
            >
              <Camera className="w-3.5 h-3.5" />
              Studio
            </button>
          </div>
        </div>
      </header>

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
