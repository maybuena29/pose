import React from 'react';
import { Type, Calendar, AlignLeft, AlignCenter, AlignRight, Barcode, Sparkles, Award } from 'lucide-react';
import { getLocalDateParts } from '../utils/templatesData';

export default function TextEditor({
  caption,
  onChangeCaption,
  captionSize = 13,
  onChangeCaptionSize,
  dateText,
  onChangeDateText,
  showDate,
  onToggleShowDate,
  showBarcode,
  onToggleShowBarcode,
  fontStyle,
  onChangeFontStyle,
  showLogo = true,
  onToggleShowLogo,
  logoPosition = 'bottom',
  onChangeLogoPosition,
  templateMeta = {},
  templateVariant = null,
  hasTemplateMeta = false,
  hideDefaultFooter = false,
  onChangeTemplateMeta,
}) {
  const fonts = [
    { id: 'sans', name: 'Sans', label: 'Inter Sans', fontClass: 'font-sans' },
    { id: 'serif', name: 'Serif', label: 'Playfair Serif', fontClass: 'font-serif' },
    { id: 'mono', name: 'Mono', label: 'Space Mono', fontClass: 'font-mono' },
    { id: 'handwriting', name: 'Cursive', label: 'Caveat Script', fontClass: 'font-handwriting text-base' },
    { id: 'script', name: 'Script', label: 'Great Vibes', fontClass: 'font-script text-base' },
    { id: 'display', name: 'Display', label: 'Syne Editorial', fontClass: 'font-display font-bold' },
    { id: 'korean', name: 'Korean', label: 'Seoul Minimal', fontClass: 'font-korean' },
  ];

  return (
    <div className="space-y-4">
      
      {/* Official POSE. Studio Logo Branding Toggle (hidden on bespoke templates that manage their own layout chrome) */}
      {!hideDefaultFooter && (
      <div className="bg-studio-100/80 p-3.5 rounded-2xl border border-studio-200/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-studio-900 text-white flex items-center justify-center font-serif font-bold text-xs">
              P.
            </div>
            <div>
              <p className="text-xs font-bold text-studio-900 leading-tight">
                Official POSE. Studio Logo
              </p>
              <p className="text-[10px] text-studio-500 font-mono">
                Official POSE. studio brand mark
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={showLogo}
            onChange={(e) => onToggleShowLogo && onToggleShowLogo(e.target.checked)}
            className="w-4 h-4 rounded text-studio-900 accent-studio-900 cursor-pointer"
          />
        </div>

        {showLogo && (
          <div className="flex items-center gap-2 pt-1 border-t border-studio-200/60">
            <span className="text-[10px] text-studio-500 font-mono">Position:</span>
            <div className="flex gap-1.5 flex-1">
              <button
                type="button"
                onClick={() => onChangeLogoPosition && onChangeLogoPosition('bottom')}
                className={`flex-1 py-1 px-2 rounded-lg text-xs font-medium transition-all ${
                  logoPosition === 'bottom'
                    ? 'bg-studio-900 text-white shadow-xs'
                    : 'bg-white border border-studio-200 text-studio-600'
                }`}
              >
                Bottom
              </button>
              <button
                type="button"
                onClick={() => onChangeLogoPosition && onChangeLogoPosition('top')}
                className={`flex-1 py-1 px-2 rounded-lg text-xs font-medium transition-all ${
                  logoPosition === 'top'
                    ? 'bg-studio-900 text-white shadow-xs'
                    : 'bg-white border border-studio-200 text-studio-600'
                }`}
              >
                Top
              </button>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Caption Text Input */}
      {!hideDefaultFooter && (
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-studio-700 block">
          Custom Caption / Subtitle
        </label>
        <input
          type="text"
          value={caption}
          onChange={(e) => onChangeCaption(e.target.value)}
          placeholder="e.g. SUMMER TRIP, FOREVER & ALWAYS..."
          maxLength={40}
          className="w-full px-3 py-2 rounded-xl border border-studio-200 bg-white text-xs text-studio-900 focus:outline-none focus:ring-2 focus:ring-studio-900/10 focus:border-studio-900 transition-all font-medium"
        />

        {/* Caption Font Size Adjustment */}
        {caption && (
          <div className="pt-1.5 space-y-1">
            <div className="flex items-center justify-between text-xs text-studio-600">
              <span className="text-[11px] font-mono">Caption Size:</span>
              <span className="text-[11px] font-mono font-bold text-studio-900">{captionSize}px</span>
            </div>
            <div className="flex items-center gap-1">
              {[
                { label: 'S', size: 11 },
                { label: 'M', size: 14 },
                { label: 'L', size: 18 },
                { label: 'XL', size: 24 },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onChangeCaptionSize && onChangeCaptionSize(s.size)}
                  className={`flex-1 py-1 rounded-lg text-xs font-mono font-medium transition-all ${
                    captionSize === s.size 
                      ? 'bg-studio-900 text-white font-bold' 
                      : 'bg-studio-100 hover:bg-studio-200 text-studio-700'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <input
              type="range"
              min="10"
              max="28"
              value={captionSize}
              onChange={(e) => onChangeCaptionSize && onChangeCaptionSize(Number(e.target.value))}
              className="w-full accent-studio-900 cursor-pointer h-1.5 bg-studio-200 rounded-lg appearance-none mt-1"
            />
          </div>
        )}
      </div>
      )}

      {/* Font Family Selection */}
      {!hideDefaultFooter && (
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-studio-700">Typography Style</label>
        <div className="grid grid-cols-2 gap-2">
          {fonts.map((f) => (
            <button
              key={f.id}
              onClick={() => onChangeFontStyle(f.id)}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                fontStyle === f.id
                  ? 'border-studio-900 bg-studio-900 text-white shadow-xs'
                  : 'border-studio-200 bg-white hover:border-studio-400 text-studio-800'
              }`}
            >
              <span className={`block text-xs font-medium ${f.fontClass}`}>
                {f.label}
              </span>
            </button>
          ))}
        </div>
      </div>
      )}

      {/* Date Stamp Toggle & Custom Date */}
      <div className="bg-studio-50 p-3 rounded-2xl border border-studio-200 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-studio-800">
            {hideDefaultFooter ? 'Edition / Issue Date' : 'Analog Date Stamp'}
          </span>
          <input
            type="checkbox"
            checked={showDate}
            onChange={(e) => onToggleShowDate(e.target.checked)}
            className="w-4 h-4 rounded text-studio-900 accent-studio-900 cursor-pointer"
          />
        </div>

        {showDate && (
            <input
              type="text"
              value={dateText}
              onChange={(e) => onChangeDateText(e.target.value)}
              placeholder={`e.g. ${getLocalDateParts().dotted} or '98 10 24`}
            className="w-full px-3 py-1.5 rounded-lg border border-studio-200 bg-white text-xs font-mono text-studio-800 focus:outline-none focus:border-studio-900"
          />
        )}
      </div>

      {/* Decorative Barcode Toggle */}
      {!hideDefaultFooter && (
      <div className="bg-studio-50 p-3 rounded-2xl border border-studio-200 flex items-center justify-between">
        <span className="text-xs font-medium text-studio-800">
          Studio Authenticity Barcode
        </span>
        <input
          type="checkbox"
          checked={showBarcode}
          onChange={(e) => onToggleShowBarcode(e.target.checked)}
          className="w-4 h-4 rounded text-studio-900 accent-studio-900 cursor-pointer"
        />
      </div>
      )}

      {/* Template-Specific Editable Text — Shown ONLY for variants that actually render editable metadata */}
      {hasTemplateMeta && onChangeTemplateMeta && (
        <div className="bg-studio-100/80 p-3.5 rounded-2xl border border-studio-200/80 space-y-2.5">
          <div className="text-xs font-bold text-studio-900">
            <span>Template Typography & Labels</span>
          </div>

          <div className="space-y-2">
            <div>
              <label className="text-[10px] font-mono text-studio-500 uppercase">
                {templateVariant === 'wanted' ? 'Poster Banner' : templateVariant === 'postcard' ? 'Postal Stamp / Air Mail' : 'Masthead / Main Title'}
              </label>
              <input
                type="text"
                value={templateMeta.masthead || ''}
                onChange={(e) => onChangeTemplateMeta('masthead', e.target.value)}
                maxLength={36}
                className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-studio-200 bg-white text-xs text-studio-900 focus:outline-none focus:border-studio-900"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono text-studio-500 uppercase">
                {templateVariant === 'wanted' ? 'Sub-Banner' : templateVariant === 'receipt' ? 'Receipt Footer Note' : 'Headline / Card Title'}
              </label>
              <input
                type="text"
                value={templateMeta.headline || ''}
                onChange={(e) => onChangeTemplateMeta('headline', e.target.value)}
                maxLength={44}
                className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-studio-200 bg-white text-xs text-studio-900 focus:outline-none focus:border-studio-900"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono text-studio-500 uppercase">
                {templateVariant === 'wanted' ? 'Reward Heading' : templateVariant === 'postcard' ? 'Destination / From' : 'Edition / Subhead'}
              </label>
              <input
                type="text"
                value={templateMeta.subheadline || ''}
                onChange={(e) => onChangeTemplateMeta('subheadline', e.target.value)}
                maxLength={54}
                className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-studio-200 bg-white text-xs text-studio-900 focus:outline-none focus:border-studio-900"
              />
            </div>
            {['newspaper', 'wanted', 'postcard', 'receipt_tracklist', 'gazette', 'ig_feed'].includes(templateVariant) && (
              <div>
                <label className="text-[10px] font-mono text-studio-500 uppercase">
                  {templateVariant === 'newspaper' || templateVariant === 'gazette'
                    ? 'Story Lead / Column Title'
                    : templateVariant === 'postcard'
                    ? 'Handwritten Message'
                    : templateVariant === 'receipt_tracklist'
                    ? 'Receipt Lines (use | to separate)'
                    : templateVariant === 'ig_feed'
                    ? 'Hashtags'
                    : 'Reward Amount'}
                </label>
                <input
                  type="text"
                  value={templateMeta.locationText || ''}
                  onChange={(e) => onChangeTemplateMeta('locationText', e.target.value)}
                  maxLength={80}
                  className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-studio-200 bg-white text-xs text-studio-900 focus:outline-none focus:border-studio-900"
                />
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
