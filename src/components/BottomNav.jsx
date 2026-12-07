import React from 'react';
import { Home, Sparkles, LayoutTemplate, Heart } from 'lucide-react';

export default function BottomNav({ activePage, setActivePage, isCameraOpen }) {
  // Hide bottom nav when camera is actively running to maximize screen space for shooting
  if (isCameraOpen) return null;

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'studio', label: 'Studio', icon: Sparkles, highlight: true },
    { id: 'templates', label: 'Templates', icon: LayoutTemplate },
    { id: 'my-designs', label: 'My Designs', icon: Heart },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-studio-50/95 backdrop-blur-lg border-t border-studio-200/80 px-2 py-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-lg bottom-nav">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
                isActive 
                  ? 'text-studio-900 font-semibold' 
                  : 'text-studio-400 hover:text-studio-600'
              } ${item.highlight && isActive ? 'scale-105' : ''}`}
            >
              <div className={`relative p-1 rounded-full transition-colors ${
                isActive && item.highlight 
                  ? 'bg-studio-900 text-studio-50' 
                  : isActive 
                    ? 'text-studio-900' 
                    : ''
              }`}>
                <Icon className="w-5 h-5" />
                {item.highlight && !isActive && (
                  <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-rosewood animate-ping" />
                )}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
