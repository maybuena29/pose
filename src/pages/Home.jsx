import React, { useState, useEffect, useMemo } from 'react';
import { Camera, UploadCloud, Sparkles, ShieldCheck, Printer, Heart, ArrowRight, Smartphone, Film, LayoutTemplate } from 'lucide-react';
import { LAYOUTS, THEMES, getLocalDateParts } from '../utils/templatesData';
import { PRESETS, renderFilterThumbnail } from '../utils/imageProcessing';
import { generateSamplePhotos } from '../utils/samplePhotos';
import { PRIVACY_STATEMENT } from '../utils/privacyUtils';
import TemplateMiniPreview from '../components/TemplateMiniPreview';

export default function Home({ onStartWithCamera, onStartWithUpload, onSelectTemplate, onOpenStudio, onNavigateToTemplates }) {
  const featuredTemplates = [
    { id: 'newspaper_front', themeId: 'manila_chronicle', name: 'The Manila Chronicle', theme: 'Broadsheet Newspaper', tag: 'Newspaper' },
    { id: 'newspaper_classic', themeId: 'manila_old_press', name: 'Manila Old Press', theme: 'Vintage Broadsheet', tag: 'Classic Press' },
    { id: 'boarding_pass', themeId: 'boarding_pass_mnl', name: 'Travel Boarding Pass', theme: 'POSE Airways Ticket', tag: 'Boarding Pass' },
    { id: 'wanted_poster', themeId: 'wanted_poster_classic', name: 'Wanted: Dead or Alive', theme: 'Charred Western Poster', tag: 'Wanted' },
    { id: 'receipt_strip', themeId: 'receipt_thermal', name: 'Thermal Receipt Strip', theme: 'Photobooth Receipt', tag: 'Receipt' },
    { id: 'postcard_airmail', themeId: 'postcard_airmail_vintage', name: 'Vintage Airmail Postcard', theme: 'Air Mail Postcard', tag: 'Postcard' },
    { id: 'magazine_cover', themeId: 'atelier_editorial_noir', name: 'Atelier Fashion Cover', theme: 'Noir Editorial Issue', tag: 'Editorial' },
    { id: 'scrapbook_layered_5', themeId: 'scrapbook_kraft_torn', name: 'Kraft Torn Paper Scrapbook', theme: 'Layered Collage (5)', tag: 'Scrapbook' },
  ];

  const featuredPresets = useMemo(() => PRESETS.slice(1, 7), []);
  const [presetThumbs, setPresetThumbs] = useState({});

  useEffect(() => {
    const sample = generateSamplePhotos()[0];
    if (!sample?.url) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const generated = {};
      featuredPresets.forEach((preset) => {
        try {
          const thumb = renderFilterThumbnail(img, preset.id, 160);
          if (thumb) generated[preset.id] = thumb;
        } catch {
          // Ignore canvas error and keep CSS fallback
        }
      });
      if (!cancelled) setPresetThumbs(generated);
    };
    img.src = sample.url;
    return () => {
      cancelled = true;
    };
  }, [featuredPresets]);

  const workflowSteps = [
    { num: '01', title: 'Capture', desc: 'Shoot directly using your device camera with timer & 4-cut burst, or upload existing photos.' },
    { num: '02', title: 'Customize', desc: 'Apply vintage film, editorial, or moody studio presets. Fine-tune grain, warmth, and vignette.' },
    { num: '03', title: 'Create', desc: 'Pick from 4-cut strips, grids, or polaroids. Add cute stickers, custom date stamps, and captions.' },
    { num: '04', title: 'Download & Print', desc: 'Export crystal-clear 300 DPI PNG, JPG, or PDF ready for 2×6" strips or standard photo paper.' },
  ];

  return (
    <div className="space-y-16 pb-16">
      
      {/* Hero Section */}
      <section className="relative px-4 sm:px-8 pt-8 sm:pt-16 max-w-6xl mx-auto text-center">
        
        {/* Aesthetic pill tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-studio-100 border border-studio-200 text-studio-700 text-xs font-mono mb-4 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-rosewood" />
          <span>Minimalist Digital Self-Photo Studio</span>
        </div>

        {/* Brand Title & Tagline */}
        <h1 className="font-serif font-bold text-4xl sm:text-6xl lg:text-7xl tracking-tight text-studio-900 leading-[1.1] max-w-3xl mx-auto">
          POSE.
        </h1>
        <p className="font-serif italic text-xl sm:text-2xl text-studio-600 mt-2">
          Your moment, your style.
        </p>

        <p className="mt-4 text-sm sm:text-base text-studio-600 max-w-xl mx-auto leading-relaxed">
          The minimalist personal photo booth in your browser. Capture fun memories, apply analog film presets, arrange multi-cut strips, and print your keepsakes in private.
        </p>

        {/* Primary CTA Buttons */}
        <div className="mt-8 flex flex-col xs:flex-row items-center justify-center gap-3 max-w-md mx-auto">
          <button
            onClick={onStartWithCamera}
            className="w-full xs:w-auto flex-1 py-3.5 px-6 rounded-full bg-studio-900 hover:bg-studio-800 text-white font-medium text-sm flex items-center justify-center shadow-lg shadow-studio-900/10 active:scale-95 transition-all"
          >
            <span>Take Photos</span>
          </button>

          <button
            onClick={onStartWithUpload}
            className="w-full xs:w-auto flex-1 py-3.5 px-6 rounded-full bg-white hover:bg-studio-100 text-studio-900 font-medium text-sm flex items-center justify-center border border-studio-300 shadow-xs active:scale-95 transition-all"
          >
            <span>Upload Photos</span>
          </button>
        </div>

        {/* Quick studio jump */}
        <button
          onClick={onOpenStudio}
          className="mt-3 text-xs text-studio-500 hover:text-studio-900 font-mono flex items-center justify-center mx-auto transition-colors"
        >
          <span>Or open Studio directly</span>
        </button>

        {/* Hero Interactive Photo Booth Strip Preview */}
        <div className="mt-12 relative flex justify-center items-center">
          <div className="relative w-48 sm:w-56 p-3 bg-white rounded-2xl shadow-korean-booth border border-studio-200 rotate-[-1.5deg] hover:rotate-0 transition-transform duration-300">
            <div className="space-y-2">
              {[
                { bg: 'from-amber-100 to-amber-200', num: '01' },
                { bg: 'from-rose-100 to-rose-200', num: '02' },
                { bg: 'from-emerald-100 to-emerald-200', num: '03' },
                { bg: 'from-sky-100 to-sky-200', num: '04' }
              ].map((s, idx) => (
                <div 
                  key={idx} 
                  className={`w-full aspect-[4/3] rounded-lg bg-gradient-to-tr ${s.bg} flex items-center justify-center border border-black/5 shadow-2xs relative overflow-hidden`}
                >
                  <span className="font-serif italic text-xs text-studio-700/60 font-medium">
                    POSE. Shot #{s.num}
                  </span>
                  <div className="absolute bottom-1 right-1 text-[8px] font-mono text-studio-500/70">
                    35mm
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 text-center pb-1">
              <p className="font-serif font-black text-xs tracking-widest text-studio-900 uppercase">
                POSE.
              </p>
              <p className="font-mono text-[9px] text-studio-400 mt-0.5">
                {getLocalDateParts().dotted} • 4-CUT STUDIO
              </p>
            </div>
          </div>
        </div>

      </section>

      {/* Strict Privacy Guarantee Banner */}
      <section className="px-4 max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-studio-200 shadow-sm flex flex-col sm:flex-row items-center gap-6 text-left">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 shadow-2xs">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-bold text-lg text-studio-900">
                Strict Privacy: Zero Cloud Storage
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                100% Client-Side
              </span>
            </div>
            <p className="text-xs sm:text-sm text-studio-600 leading-relaxed">
              {PRIVACY_STATEMENT.banner}
            </p>
          </div>
        </div>
      </section>

      {/* Featured Templates Showcase */}
      <section className="px-4 sm:px-8 max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-studio-900">
              Featured Templates & Layouts
            </h2>
            <p className="text-xs sm:text-sm text-studio-500 mt-1">
              Manila broadsheets, boarding passes, wanted posters, postcards & studio cuts
            </p>
          </div>
          <button
            onClick={onNavigateToTemplates || (() => onSelectTemplate('strip_4'))}
            className="text-xs font-semibold text-studio-900 hover:text-studio-600 font-mono"
          >
            <span>View All Templates</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {featuredTemplates.map((item) => {
            const layout = LAYOUTS.find((l) => l.id === item.id) || LAYOUTS[0];
            const theme = THEMES.find((t) => t.id === item.themeId) || THEMES[0];

            return (
              <div
                key={item.id}
                onClick={() => onSelectTemplate(item.id, item.themeId)}
                className="group bg-white rounded-2xl p-2.5 sm:p-4 border border-studio-200 hover:border-studio-900 hover:shadow-md cursor-pointer transition-all flex flex-col justify-between text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded-full bg-studio-100 text-studio-700 tracking-wider">
                    {item.tag}
                  </span>
                </div>

                <div className="mb-3 transition-transform duration-200 group-hover:scale-[1.015]">
                  <TemplateMiniPreview layout={layout} theme={theme} />
                </div>

                <div>
                  <h4 className="font-serif font-semibold text-xs sm:text-sm text-studio-900 group-hover:text-studio-700 truncate">
                    {item.name}
                  </h4>
                  <p className="text-[11px] text-studio-400 mt-0.5 truncate">
                    {item.theme}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Creative Presets & Filters Showcase */}
      <section className="px-4 sm:px-8 max-w-6xl mx-auto space-y-6">
        <div>
          <h2 className="font-serif font-bold text-2xl sm:text-3xl text-studio-900">
            Aesthetic Presets & Analog Grain
          </h2>
          <p className="text-xs sm:text-sm text-studio-500 mt-1">
            Carefully curated filter palettes for instant studio-grade mood
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {featuredPresets.map((preset) => {
            const thumbUrl = presetThumbs[preset.id];
            return (
              <div
                key={preset.id}
                onClick={onOpenStudio}
                className="bg-white rounded-2xl p-2.5 sm:p-3 border border-studio-200 text-center cursor-pointer hover:border-studio-400 hover:shadow-sm transition-all group"
              >
                <div className="relative w-full aspect-square rounded-xl bg-gradient-to-tr from-latte via-rosewood to-sage flex items-center justify-center mb-2 overflow-hidden group-hover:scale-105 transition-transform">
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={preset.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      style={{ filter: preset.filter }}
                      className="w-full h-full bg-gradient-to-tr from-latte via-rosewood to-sage flex items-center justify-center"
                    >
                      <Sparkles className="w-5 h-5 text-white/80" />
                    </div>
                  )}
                </div>
                <p className="text-xs font-semibold text-studio-900 truncate">
                  {preset.name}
                </p>
                <p className="text-[10px] text-studio-400 truncate">
                  {preset.subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works (Simple 4-Step Process) */}
      <section className="px-4 sm:px-8 max-w-6xl mx-auto space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="font-serif font-bold text-2xl sm:text-3xl text-studio-900">
            How POSE. Works
          </h2>
          <p className="text-xs sm:text-sm text-studio-500 mt-1">
            CAPTURE • CUSTOMIZE • CREATE • PRINT
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {workflowSteps.map((step) => (
            <div
              key={step.num}
              className="bg-white rounded-2xl p-5 border border-studio-200/80 shadow-2xs space-y-2 text-left"
            >
              <span className="font-mono font-bold text-xs text-rosewood">
                {step.num}
              </span>
              <h4 className="font-serif font-bold text-base text-studio-900">
                {step.title}
              </h4>
              <p className="text-xs text-studio-600 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="px-4 max-w-4xl mx-auto">
        <div className="bg-studio-900 rounded-3xl p-8 sm:p-12 text-center text-white space-y-4 shadow-xl">
          <h2 className="font-serif font-bold text-2xl sm:text-4xl">
            Ready to capture your moment?
          </h2>
          <p className="text-xs sm:text-sm text-studio-300 max-w-md mx-auto">
            No sign-up required. Your photos never leave your device.
          </p>
          <div className="pt-2 flex flex-col xs:flex-row items-center justify-center gap-3">
            <button
              onClick={onStartWithCamera}
              className="py-3 px-6 rounded-full bg-white text-studio-900 hover:bg-studio-100 font-semibold text-xs flex items-center justify-center active:scale-95 transition-all"
            >
              <span>Open Photo Booth</span>
            </button>
            <button
              onClick={onStartWithUpload}
              className="py-3 px-6 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center border border-white/20 active:scale-95 transition-all"
            >
              <span>Upload from Device</span>
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
