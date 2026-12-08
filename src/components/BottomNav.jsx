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
    <div className="md:hidden sticky top-[57px] z-30 bg-studio-50/95 backdrop-blur-lg border-b border-studio-200/80 px-2 py-1.5 shadow-2xs bottom-nav">
      <div className="flex items-center justify-around max-w-md mx-auto gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`flex items-center justify-center gap-1.5 flex-1 py-1.5 px-2 rounded-full text-xs transition-all touch-manipulation ${
                isActive 
                  ? 'bg-studio-900 text-studio-50 font-semibold shadow-xs' 
                  : 'text-studio-600 hover:bg-studio-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="text-[11px] whitespace-nowrap tracking-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
