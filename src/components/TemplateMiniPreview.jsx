import React, { memo } from 'react';
import { NEWSPAPER_COPY, WANTED_GRUNGE_SPECKS } from '../utils/templatesData';
import { NEWSPRINT_SPECKLES } from '../utils/newspaperArtwork';

function parseRatio(str) {
  if (!str || typeof str !== 'string') return 2 / 3;
  const parts = str.split('/').map((s) => parseFloat(s.trim()));
  if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) return parts[0] / parts[1];
  return 2 / 3;
}

function getPatternStyle(theme) {
  const pat = theme.pattern;
  if (!pat || pat === 'none' || pat === 'grain' || theme.bgType) return {};
  const col = theme.accentColor || 'rgba(0,0,0,0.16)';
  if (pat === 'grid') {
    return {
      backgroundImage: `linear-gradient(to right, ${col}22 1px, transparent 1px), linear-gradient(to bottom, ${col}22 1px, transparent 1px)`,
      backgroundSize: '6cqw 6cqw',
    };
  }
  if (pat === 'dots' || pat === 'confetti' || pat === 'stars' || pat === 'snow' || pat === 'hearts') {
    const c = pat === 'snow' ? '#FFFFFF66' : `${col}33`;
    return {
      backgroundImage: `radial-gradient(${c} 12%, transparent 14%)`,
      backgroundSize: '6cqw 6cqw',
    };
  }
  if (pat === 'checker') {
    return {
      backgroundImage: `conic-gradient(${col}1f 90deg, transparent 90deg 180deg, ${col}1f 180deg 270deg, transparent 270deg)`,
      backgroundSize: '8cqw 8cqw',
    };
  }
  if (pat === 'stripes') {
    return {
      backgroundImage: `repeating-linear-gradient(135deg, ${col}1a 0, ${col}1a 2cqw, transparent 2cqw, transparent 5cqw)`,
    };
  }
  return {};
}

function TemplateMiniPreview({ layout, theme }) {
  if (!layout || !theme) return null;

  const layoutRatio = parseRatio(layout.aspectRatio);
  const sheetWidthPct = Math.min(100, (layoutRatio / (2 / 3)) * 100);
  const variant = theme.templateVariant;
  const tplMeta = theme.templateMeta || {};
  const inkColor = theme.textColor || '#141413';
  const mutedColor = theme.accentColor || '#6E6456';
  const paperTone = theme.bgColor || '#DFCCA4';
  const hideDefaultFooter = Boolean(variant || theme.hideDefaultFooter);

  return (
    <div
      style={{ contain: 'layout style paint' }}
      className="relative w-full aspect-[2/3] rounded-2xl bg-studio-100/80 p-2 flex items-center justify-center overflow-hidden border border-black/5"
    >
      {/* Proportion-accurate miniature composition sheet */}
      <div
        style={{
          width: `${sheetWidthPct.toFixed(2)}%`,
          aspectRatio: layout.aspectRatio || '2 / 3',
          containerType: 'inline-size',
          backgroundColor: theme.bgColor || '#FAF9F6',
          backgroundImage: theme.bgType === 'gradient' ? theme.bgValue : undefined,
          ...getPatternStyle(theme),
        }}
        className="relative shadow-xs overflow-hidden rounded-[2px] border border-black/15 select-none pointer-events-none"
      >
        {/* Film Sprockets */}
        {theme.hasSprockets && (
          <div className="absolute inset-y-0 left-[1.8%] right-[1.8%] flex justify-between opacity-80 z-20">
            {[0, 1].map((col) => (
              <div key={col} className="flex flex-col justify-around py-[2%]">
                {[...Array(7)].map((_, i) => (
                  <div
                    key={i}
                    style={{ width: '3cqw', height: '1.7cqh' }}
                    className="bg-black/85 rounded-[0.4cqw]"
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Photo Slots matching exact layout percentages */}
        {layout.slots.map((s, idx) => {
          const baseR = theme.borderRadius !== undefined ? Number(theme.borderRadius) : 6;
          const slotRadius = baseR === 0 ? '0px' : `${(baseR / 360) * 100}cqw`;
          return (
            <div
              key={idx}
              style={{
                left: `${s.x * 100}%`,
                top: `${s.y * 100}%`,
                width: `${s.w * 100}%`,
                height: `${s.h * 100}%`,
                transform: s.rotate ? `rotate(${s.rotate}deg)` : undefined,
                backgroundColor: theme.frameColor || '#FFFFFF',
                borderRadius: slotRadius,
                borderColor: theme.innerBorder ? (theme.innerBorderColor || 'rgba(0,0,0,0.1)') : 'transparent',
                borderWidth: theme.borderWidth ? `${Math.max(0.5, theme.borderWidth * 0.45)}px` : '0.6px',
              }}
              className="absolute border flex items-center justify-center overflow-hidden"
            >
              <span
                style={{ fontSize: '4.5cqw', color: inkColor }}
                className="font-mono font-semibold opacity-25"
              >
                #{idx + 1}
              </span>
            </div>
          );
        })}

        {/* Slot-anchored Mini Overlays (washi, bear ears, wax seal, pressed flowers, ribbons, etc.) */}
        {theme.overlayType && (
          <div className="absolute inset-0 z-20">
            {layout.slots.map((s, sIdx) => {
              const cx = s.x * 100;
              const cy = s.y * 100;
              const cw = s.w * 100;
              const ch = s.h * 100;
              if (theme.overlayType === 'washi_tape') {
                return (
                  <div
                    key={sIdx}
                    style={{
                      left: `${cx}%`,
                      top: `${cy}%`,
                      width: '12cqw',
                      height: '3cqw',
                      transform: 'translate(-25%, -40%) rotate(-22deg)',
                    }}
                    className="absolute bg-amber-100/90 border border-black/10"
                  />
                );
              }
              if (theme.overlayType === 'photo_corners') {
                return (
                  <div
                    key={sIdx}
                    style={{ left: `${cx}%`, top: `${cy}%`, width: `${cw}%`, height: `${ch}%` }}
                    className="absolute"
                  >
                    <div style={{ borderTop: '2.5cqw solid #1E1A16', borderRight: '2.5cqw solid transparent' }} className="absolute top-0 left-0 w-0 h-0" />
                    <div style={{ borderTop: '2.5cqw solid #1E1A16', borderLeft: '2.5cqw solid transparent' }} className="absolute top-0 right-0 w-0 h-0" />
                  </div>
                );
              }
              if (theme.overlayType === 'masking_tape') {
                return (
                  <div
                    key={sIdx}
                    style={{
                      left: `${cx + cw / 2}%`,
                      top: `${cy}%`,
                      width: '15cqw',
                      height: '4cqw',
                      transform: `translate(-50%, -50%) rotate(${sIdx % 2 === 0 ? -3 : 3}deg)`,
                      backgroundColor: 'rgba(235, 219, 185, 0.9)',
                    }}
                    className="absolute border-x border-black/15"
                  />
                );
              }
              if (theme.overlayType === 'torn_paper') {
                return (
                  <div
                    key={sIdx}
                    style={{
                      left: `${cx + cw * 0.72}%`,
                      top: `${cy}%`,
                      width: '11cqw',
                      height: '3.2cqw',
                      backgroundColor: sIdx % 2 === 0 ? 'rgba(244, 157, 184, 0.8)' : 'rgba(235, 219, 185, 0.9)',
                      transform: `translate(-30%, -50%) rotate(${sIdx % 2 === 0 ? 18 : -16}deg)`,
                    }}
                    className="absolute"
                  />
                );
              }
              if (theme.overlayType === 'pressed_flowers') {
                return (
                  <svg
                    key={sIdx}
                    style={{
                      left: sIdx % 2 === 0 ? `${cx}%` : `${cx + cw}%`,
                      top: `${cy + ch * 0.85}%`,
                      width: '8cqw',
                      height: '8cqw',
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute"
                    viewBox="0 0 80 80"
                  >
                    <g fill="#FFFDF7" stroke="#D6CFC2" strokeWidth="2">
                      <ellipse cx="40" cy="18" rx="8" ry="14" />
                      <ellipse cx="40" cy="62" rx="8" ry="14" />
                      <ellipse cx="18" cy="40" rx="14" ry="8" />
                      <ellipse cx="62" cy="40" rx="14" ry="8" />
                    </g>
                    <circle cx="40" cy="40" r="10" fill="#EAB308" />
                  </svg>
                );
              }
              if (theme.overlayType === 'lace_ribbon' && sIdx === 0) {
                return (
                  <svg
                    key={sIdx}
                    style={{
                      left: '50%',
                      top: `${Math.max(2, cy * 0.48)}%`,
                      width: '20cqw',
                      height: '12cqw',
                      transform: 'translate(-50%, -10%)',
                    }}
                    className="absolute"
                    viewBox="0 0 120 72"
                  >
                    <path d="M60 32 C30 8, 8 14, 16 36 C24 48, 46 38, 60 34 Z" fill="#F9A8D4" stroke="#DB2777" strokeWidth="2.5" />
                    <path d="M60 32 C90 8, 112 14, 104 36 C96 48, 74 38, 60 34 Z" fill="#F9A8D4" stroke="#DB2777" strokeWidth="2.5" />
                    <circle cx="60" cy="34" r="6" fill="#FFFDF9" stroke="#DB2777" strokeWidth="2.5" />
                  </svg>
                );
              }
              if (theme.overlayType === 'wax_seal') {
                return (
                  <div
                    key={sIdx}
                    style={{
                      left: `${cx + cw}%`,
                      top: `${cy + ch}%`,
                      width: '7cqw',
                      height: '7cqw',
                      transform: 'translate(-75%, -75%)',
                    }}
                    className="absolute rounded-full bg-red-900 border border-red-300/50 flex items-center justify-center"
                  >
                    <span style={{ fontSize: '3cqw' }} className="text-red-100 font-serif font-bold">P.</span>
                  </div>
                );
              }
              if (theme.overlayType === 'stamp_postmark') {
                return (
                  <div
                    key={sIdx}
                    style={{
                      left: `${cx + cw}%`,
                      top: `${cy}%`,
                      width: '10cqw',
                      height: '10cqw',
                      transform: 'translate(-65%, -35%) rotate(-12deg)',
                    }}
                    className="absolute rounded-full border border-[#7C2D12]/70 flex items-center justify-center"
                  >
                    <span style={{ fontSize: '2cqw' }} className="font-mono font-bold text-[#7C2D12]">AIR</span>
                  </div>
                );
              }
              if (theme.overlayType === 'sparkle_stars') {
                return (
                  <div key={sIdx} style={{ left: `${cx + cw}%`, top: `${cy}%`, fontSize: '5cqw', transform: 'translate(-50%,-50%)' }} className="absolute">
                    ✦
                  </div>
                );
              }
              if (theme.overlayType === 'bear_ears') {
                return (
                  <div key={sIdx} style={{ left: `${cx + cw / 2}%`, top: `${cy}%`, transform: 'translate(-50%, -65%)', gap: '4cqw' }} className="absolute flex">
                    <div style={{ width: '5cqw', height: '5cqw' }} className="rounded-full bg-[#EAD5B8] border border-pink-300" />
                    <div style={{ width: '5cqw', height: '5cqw' }} className="rounded-full bg-[#EAD5B8] border border-pink-300" />
                  </div>
                );
              }
              if (theme.overlayType === 'pushpins') {
                return (
                  <div key={sIdx} style={{ left: `${cx + cw / 2}%`, top: `${cy}%`, width: '3.2cqw', height: '3.2cqw', transform: 'translate(-50%,-50%)' }} className="absolute rounded-full bg-red-600 shadow-2xs" />
                );
              }
              return null;
            })}
          </div>
        )}

        {/* Airmail Stripes */}
        {theme.overlayType === 'airmail_border' && (
          <div className="absolute inset-0 z-25 flex flex-col justify-between">
            <div
              style={{
                height: '1.8%',
                backgroundImage: 'repeating-linear-gradient(125deg, #B83A3A 0px, #B83A3A 2.2cqw, transparent 2.2cqw, transparent 4cqw, #1E3A5F 4cqw, #1E3A5F 6.2cqw, transparent 6.2cqw, transparent 8cqw)',
              }}
            />
            <div
              style={{
                height: '1.8%',
                backgroundImage: 'repeating-linear-gradient(125deg, #B83A3A 0px, #B83A3A 2.2cqw, transparent 2.2cqw, transparent 4cqw, #1E3A5F 4cqw, #1E3A5F 6.2cqw, transparent 6.2cqw, transparent 8cqw)',
              }}
            />
          </div>
        )}

        {/* Fiesta Banderitas */}
        {theme.overlayType === 'banderitas' && (
          <div className="absolute inset-x-0 top-0 z-25 flex justify-between px-[1%]">
            {['#DC2626', '#2563EB', '#FACC15', '#16A34A', '#EC4899', '#DC2626', '#2563EB', '#FACC15', '#16A34A'].map((c, idx) => (
              <div
                key={idx}
                style={{
                  width: 0,
                  height: 0,
                  borderLeft: '4cqw solid transparent',
                  borderRight: '4cqw solid transparent',
                  borderTop: `6.5cqw solid ${c}`,
                }}
              />
            ))}
          </div>
        )}

        {/* VARIANT CHROME PREVIEWS */}
        {variant === 'newspaper' && (() => {
          const isClassic = layout.id === 'newspaper_classic';
          const isFront = layout.id === 'newspaper_front';
          return (
            <div style={{ color: inkColor }} className="absolute inset-0 z-15 overflow-hidden">
              <svg className="absolute inset-0 w-full h-full opacity-75" viewBox="0 0 100 150" preserveAspectRatio="none">
                {NEWSPRINT_SPECKLES.slice(0, 24).map((pt, idx) => (
                  <circle key={idx} cx={pt.x * 100} cy={pt.y * 150} r={pt.r * 100} fill={inkColor} opacity={pt.alpha} />
                ))}
              </svg>
              {layout.slots.map((s, idx) => (
                <div
                  key={`mnp-${idx}`}
                  style={{
                    left: `calc(${s.x * 100}% - 0.6cqw)`,
                    top: `calc(${s.y * 100}% - 0.6cqw)`,
                    width: `calc(${s.w * 100}% + 1.2cqw)`,
                    height: `calc(${s.h * 100}% + 1.2cqw)`,
                    borderColor: inkColor,
                    borderWidth: '0.35cqw',
                  }}
                  className="absolute border"
                />
              ))}
              {isClassic ? (
                <div style={{ height: '20.5%' }} className="absolute inset-x-0 top-0 px-[6%] pt-[2.8%] flex flex-col justify-end">
                  <div style={{ fontSize: '10.6cqw' }} className="font-blackletter text-center leading-none truncate pb-[2%]">
                    {tplMeta.masthead || 'Manila Old Press'}
                  </div>
                  <div style={{ borderColor: inkColor, fontSize: '2.1cqw' }} className="border-y flex justify-between font-serif font-bold uppercase py-[0.8%]">
                    <span className="truncate">{tplMeta.subheadline || 'POSE. STUDIO'}</span>
                    <span>{new Date().getFullYear()}</span>
                  </div>
                </div>
              ) : (
                <div style={{ height: '23.4%' }} className="absolute inset-x-0 top-0 px-[6%] pt-[2.6%] flex flex-col justify-between">
                  <div style={{ borderColor: inkColor, fontSize: '2cqw' }} className="border-y flex justify-between font-serif font-bold uppercase py-[0.8%]">
                    <span className="truncate">{tplMeta.subheadline || 'MANILA CHRONICLE'}</span>
                    <span>{new Date().getFullYear()}</span>
                  </div>
                  <div style={{ fontSize: '8.8cqw' }} className="font-blackletter text-center leading-none truncate">
                    {tplMeta.masthead || 'The Manila Chronicle'}
                  </div>
                  <div style={{ borderColor: inkColor, fontSize: '5.2cqw' }} className="border-y text-center font-woodcut uppercase leading-none py-[0.8%] truncate">
                    {tplMeta.headline || 'SEIZE THE MOMENT'}
                  </div>
                </div>
              )}

              {isFront && (
                <>
                  <div style={{ left: '6%', top: '54.3%', width: '56.2%', fontSize: '1.38cqw' }} className="absolute font-serif italic opacity-85 truncate text-left">
                    {NEWSPAPER_COPY.front.captionMain}
                  </div>
                  <div style={{ left: '6%', top: '76.4%', width: '56.2%', fontSize: '1.38cqw' }} className="absolute font-serif italic opacity-85 truncate text-left">
                    {NEWSPAPER_COPY.front.captionClippings}
                  </div>
                  <div style={{ left: '63.8%', top: '25%', height: '53.2%', borderColor: inkColor }} className="absolute border-l opacity-75" />

                  <div style={{ left: '65.2%', top: '25%', width: '28.8%', height: '53.2%' }} className="absolute flex flex-col justify-between overflow-hidden text-left">
                    <div style={{ backgroundColor: inkColor, borderColor: inkColor }} className="p-[2.6%] border-2 flex-shrink-0">
                      <div style={{ borderColor: paperTone, color: paperTone }} className="border p-[5%] text-center space-y-[2%]">
                        <div style={{ fontSize: '5cqw' }} className="font-script leading-none">{NEWSPAPER_COPY.front.boxScriptTitle}</div>
                        <p style={{ fontSize: '1.45cqw' }} className="font-serif leading-[1.24] text-left opacity-95">
                          {NEWSPAPER_COPY.front.boxBody}
                        </p>
                      </div>
                    </div>

                    <div className="flex-1 flex flex-col gap-[2%] pt-[2.5%] overflow-hidden">
                      <div style={{ fontSize: '1.95cqw', borderColor: inkColor }} className="font-woodcut uppercase tracking-tight leading-tight border-b pb-[1.5%]">
                        {tplMeta.locationText || 'OLD ROLL FILM'}
                      </div>
                      <p style={{ fontSize: '1.24cqw' }} className="font-serif italic leading-[1.15] opacity-85 pt-[1%]">
                        {NEWSPAPER_COPY.front.rollIntro}
                      </p>
                      <img
                        src="/assets/newspaper/rolleiflex-camera.png"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="w-[74%] max-h-[38%] mx-auto object-contain opacity-[0.9] flex-shrink-0 my-auto"
                      />
                      <div className="space-y-[1.5%]">
                        <div style={{ fontSize: '1.22cqw', borderColor: inkColor }} className="font-mono font-bold uppercase tracking-wider border-t pt-[1.5%] opacity-85 truncate">
                          {NEWSPAPER_COPY.front.filmBullet}
                        </div>
                        <p style={{ fontSize: '1.26cqw' }} className="font-serif leading-[1.16] text-justify opacity-92">
                          {NEWSPAPER_COPY.front.filmBody}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div style={{ left: '6%', top: '79.6%', width: '88%', height: '17%', borderColor: inkColor }} className="absolute border-2 p-[0.55%] overflow-hidden">
                    <div style={{ borderColor: inkColor }} className="w-full h-full border px-[2.2%] py-[1.4%] flex items-center justify-between gap-[2.2%]">
                      <div className="flex-1 flex flex-col gap-[2%] h-full overflow-hidden text-left">
                        <div style={{ fontSize: '2.8cqw', borderColor: inkColor }} className="font-woodcut uppercase tracking-wide leading-none truncate border-b pb-[1.2%]">
                          {NEWSPAPER_COPY.front.footerTitle}
                        </div>
                        <div style={{ fontSize: '1.18cqw' }} className="grid grid-cols-2 gap-[3%] font-serif leading-[1.14] opacity-92 pt-[0.5%]">
                          <p className="text-justify">{NEWSPAPER_COPY.front.footerCol1}</p>
                          <div className="text-left space-y-[1.5%]">
                            <div style={{ fontSize: '1.08cqw' }} className="font-mono font-bold uppercase tracking-wider">
                              {NEWSPAPER_COPY.front.footerCol2Title}
                            </div>
                            <p className="text-justify">{NEWSPAPER_COPY.front.footerCol2}</p>
                          </div>
                        </div>
                      </div>
                      <div className="w-[23%] h-full flex flex-col items-center justify-between flex-shrink-0 py-[0.5%]">
                        <img
                          src="/assets/newspaper/movie-camera.png"
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="w-full h-[84%] object-contain opacity-[0.9]"
                        />
                        <span style={{ fontSize: '1.08cqw' }} className="font-serif italic opacity-80 truncate max-w-full leading-none">
                          {NEWSPAPER_COPY.front.footerFigCaption}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {isClassic && (
                <>
                  <div style={{ left: '53%', top: '22%', height: '74%', borderColor: inkColor }} className="absolute border-l opacity-60" />

                  <div style={{ left: '6%', top: '22%', width: '45.5%', fontSize: '3.15cqw' }} className="absolute font-woodcut uppercase tracking-tight leading-none text-left truncate">
                    {tplMeta.headline || 'SEIZE THE MOMENT'}
                  </div>

                  <div style={{ left: '6%', top: '50.6%', width: '45.5%', fontSize: '1.32cqw' }} className="absolute font-serif italic opacity-85 truncate text-left">
                    {NEWSPAPER_COPY.classic.captionHero}
                  </div>

                  <div
                    style={{ left: '6%', top: '53%', width: '45.5%', height: '25.2%', fontSize: '1.14cqw' }}
                    className="absolute font-serif leading-[1.11] text-justify flex flex-col gap-[1.4%] overflow-hidden opacity-92"
                  >
                    <div className="space-y-[1.2%]">
                      <p>
                        <span style={{ fontSize: '2.85cqw' }} className="float-left font-black leading-[0.82] pr-[1.5%] pt-[0.4%]">
                          {NEWSPAPER_COPY.classic.storyP1.charAt(0)}
                        </span>
                        {NEWSPAPER_COPY.classic.storyP1.slice(1)}
                      </p>
                      <p>{NEWSPAPER_COPY.classic.storyP2}</p>
                      <p>{NEWSPAPER_COPY.classic.storyP3}</p>
                    </div>
                    <div style={{ borderColor: inkColor }} className="border-t pt-[1.2%] space-y-[1%]">
                      <div style={{ fontSize: '1.08cqw' }} className="font-mono font-bold uppercase tracking-wider opacity-85">
                        {NEWSPAPER_COPY.classic.storySubhead}
                      </div>
                      <p>{NEWSPAPER_COPY.classic.storyP4}</p>
                      <p>{NEWSPAPER_COPY.classic.storyP5}</p>
                      <p>{NEWSPAPER_COPY.classic.storyP6}</p>
                    </div>
                  </div>

                  <div style={{ left: '6%', top: '79.2%', width: '45.5%', height: '16.5%' }} className="absolute flex items-stretch gap-[3.5%] overflow-hidden text-left">
                    <div style={{ borderColor: inkColor }} className="w-[38%] h-full border-2 p-[1.8%] flex-shrink-0">
                      <div style={{ borderColor: inkColor }} className="w-full h-full border flex items-center justify-center p-[3%]">
                        <img
                          src="/assets/newspaper/rotary-phone.png"
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain opacity-[0.9]"
                        />
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col gap-[1.6%] overflow-hidden py-[0.3%]">
                      <div>
                        <div style={{ fontSize: '2.05cqw' }} className="font-woodcut uppercase leading-tight truncate">
                          {NEWSPAPER_COPY.classic.hotlineTitle}
                        </div>
                        <div style={{ fontSize: '1.75cqw' }} className="font-serif font-extrabold leading-tight">
                          {NEWSPAPER_COPY.classic.hotlineCode}
                        </div>
                        <div style={{ fontSize: '1.08cqw', borderColor: inkColor }} className="font-mono font-semibold opacity-80 border-b border-dashed pb-[1%]">
                          {NEWSPAPER_COPY.classic.hotlineSub}
                        </div>
                      </div>
                      <div style={{ fontSize: '1.1cqw' }} className="font-serif leading-[1.11] text-justify opacity-92 space-y-[2%]">
                        <p>{NEWSPAPER_COPY.classic.hotlineBody}</p>
                        <p>{NEWSPAPER_COPY.classic.hotlineBody2}</p>
                      </div>
                    </div>
                  </div>

                  <div style={{ left: '54.5%', top: '22.4%', width: '39.5%', height: '54.2%', borderColor: inkColor }} className="absolute border-2 p-[0.8%] overflow-hidden">
                    <div style={{ borderColor: inkColor }} className="w-full h-full border px-[5.5%] py-[4%] flex flex-col justify-between text-left">
                      <div className="space-y-[2.5%]">
                        <div style={{ fontSize: '3.5cqw' }} className="font-woodcut uppercase tracking-wide text-center leading-none truncate">
                          {tplMeta.locationText || 'CAMERAS...'}
                        </div>
                        <p style={{ fontSize: '1.32cqw' }} className="font-serif leading-[1.17] text-justify opacity-92">
                          {NEWSPAPER_COPY.classic.camerasBody}
                        </p>
                      </div>
                      <img
                        src="/assets/newspaper/cinema-tripod.png"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="w-[88%] max-h-[56%] mx-auto my-auto object-contain opacity-[0.9] flex-shrink-0"
                      />
                      <div style={{ borderColor: inkColor }} className="border-t pt-[2.5%] text-center space-y-[1%]">
                        <div style={{ fontSize: '1.22cqw' }} className="font-serif font-bold uppercase tracking-wider">
                          {NEWSPAPER_COPY.classic.camerasSubhead}
                        </div>
                        <div style={{ fontSize: '1.12cqw' }} className="font-mono uppercase tracking-wider opacity-80">
                          {NEWSPAPER_COPY.classic.camerasCaption}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{ left: '54.5%', top: '78%', width: '39.5%', height: '17.8%', fontSize: '1.1cqw' }}
                    className="absolute font-serif leading-[1.11] text-justify flex flex-col justify-between overflow-hidden opacity-92"
                  >
                    <div className="space-y-[1.1%]">
                      <div style={{ fontSize: '1.14cqw', borderColor: inkColor }} className="font-mono font-bold uppercase tracking-wider border-b pb-[0.7%]">
                        {NEWSPAPER_COPY.classic.rightFooterTitle}
                      </div>
                      <p>{NEWSPAPER_COPY.classic.rightFooterBody}</p>
                      <p>{NEWSPAPER_COPY.classic.rightFooterBody2}</p>
                      <p>{NEWSPAPER_COPY.classic.rightFooterBody3}</p>
                      <p>{NEWSPAPER_COPY.classic.rightFooterBody4}</p>
                    </div>
                    <div style={{ fontSize: '1.06cqw', borderColor: inkColor }} className="font-mono uppercase tracking-wider border-t pt-[0.9%] opacity-80 truncate mt-auto">
                      {NEWSPAPER_COPY.classic.bottomFolio}
                    </div>
                  </div>
                </>
              )}
            </div>
          );
        })()}

        {variant === 'wanted' && (() => {
          const headlineStr = tplMeta.headline || 'DEAD or ALIVE';
          const orMatch = headlineStr.match(/^(.*?)\s+(or)\s+(.*)$/i);
          return (
            <div style={{ color: inkColor }} className="absolute inset-0 z-15 overflow-hidden">
              <div
                className="absolute inset-0"
                style={{
                  background: 'radial-gradient(ellipse at 50% 48%, transparent 48%, rgba(74,48,26,0.28) 76%, rgba(28,16,8,0.82) 100%)',
                }}
              />
              {layout.slots.map((slot, sIdx) => (
                <svg
                  key={`mwg-${sIdx}`}
                  viewBox="0 0 200 200"
                  preserveAspectRatio="none"
                  style={{
                    left: `${slot.x * 100 - 2.6}%`,
                    top: `${slot.y * 100 - 2.2}%`,
                    width: `${slot.w * 100 + 5.2}%`,
                    height: `${slot.h * 100 + 4.4}%`,
                  }}
                  className="absolute overflow-visible"
                >
                  <rect x="8" y="8" width="184" height="184" fill="none" stroke={inkColor} strokeWidth="3.5" opacity="0.88" />
                  {WANTED_GRUNGE_SPECKS.slice(0, 28).map((sp, k) => {
                    const rx = sp.side === 'top' || sp.side === 'bottom' ? 6 + sp.t * 184 : sp.side === 'left' ? 6 + sp.off * 184 : 191 + sp.off * 184;
                    const ry = sp.side === 'left' || sp.side === 'right' ? 6 + sp.t * 184 : sp.side === 'top' ? 6 + sp.off * 184 : 191 + sp.off * 184;
                    const rw = sp.side === 'top' || sp.side === 'bottom' ? sp.len * 184 : sp.thick * 184;
                    const rh = sp.side === 'top' || sp.side === 'bottom' ? sp.thick * 184 : sp.len * 184;
                    return <rect key={k} x={rx} y={ry} width={rw} height={rh} fill={inkColor} opacity={sp.alpha} />;
                  })}
                </svg>
              ))}
              <div style={{ top: '4.2%' }} className="absolute inset-x-0 text-center leading-none">
                <div style={{ fontSize: '15.6cqw' }} className="font-woodcut uppercase tracking-[0.04em]">
                  {tplMeta.masthead || 'WANTED'}
                </div>
                <div style={{ fontSize: '8.8cqw', marginTop: '1.4cqw' }} className="font-woodcut">
                  {orMatch ? (
                    <>
                      <span className="uppercase">{orMatch[1]} </span>
                      <span style={{ fontSize: '0.74em' }} className="lowercase">{orMatch[2]}</span>
                      <span className="uppercase"> {orMatch[3]}</span>
                    </>
                  ) : headlineStr}
                </div>
              </div>
              <div style={{ bottom: '4.8%' }} className="absolute inset-x-0 text-center leading-none">
                <div style={{ fontSize: '8.4cqw' }} className="font-woodcut uppercase">{tplMeta.subheadline || 'REWARD'}</div>
                {tplMeta.locationText && (
                  <div style={{ fontSize: '9.5cqw', marginTop: '1.6cqw' }} className="font-woodcut uppercase truncate px-[3%]">{tplMeta.locationText}</div>
                )}
              </div>
            </div>
          );
        })()}

        {variant === 'receipt' && (
          <div style={{ color: inkColor }} className="absolute inset-0 z-15 flex flex-col justify-between overflow-hidden">
            <div className="px-[8%] pt-[4%] text-center leading-tight">
              <div style={{ fontSize: '5.6cqw' }} className="font-mono font-bold tracking-wide uppercase truncate">
                {tplMeta.masthead || 'RECEIPT PHOTOBOOTH'}
              </div>
              <div style={{ fontSize: '2.8cqw' }} className="font-mono opacity-75 truncate">
                {tplMeta.subheadline || 'POSE STUDIO'}
              </div>
              <div style={{ borderColor: inkColor }} className="border-b border-dashed opacity-45 mt-[2%]" />
            </div>
            <div className="px-[8%] pb-[4%] text-center leading-tight">
              <div style={{ borderColor: inkColor }} className="border-t border-dashed opacity-45 mb-[2%]" />
              <div style={{ fontSize: '3.6cqw' }} className="font-mono font-bold uppercase truncate">
                {tplMeta.headline || 'THANK YOU! HAVE A NICE DAY'}
              </div>
            </div>
          </div>
        )}

        {variant === 'postcard' && (
          <div style={{ color: inkColor }} className="absolute inset-0 z-15 overflow-hidden">
            {layout.aspectRatio === '3 / 2' ? (
              <div
                style={{ left: '56%', top: '10%', width: '39%', height: '80%', borderColor: inkColor }}
                className="absolute border-l border-dashed pl-[3.5%] flex flex-col justify-between py-[2%] text-left"
              >
                <div className="flex justify-between items-start gap-[2%] min-w-0">
                  <div className="flex-1 min-w-0 pr-[2%]">
                    <div style={{ fontSize: '2.2cqw', color: mutedColor }} className="font-mono font-bold uppercase leading-[1.2] break-words">
                      {tplMeta.masthead || 'PAR AVION'}
                    </div>
                    <div style={{ fontSize: '3.4cqw' }} className="font-serif font-bold leading-tight break-words mt-[1%]">
                      {tplMeta.headline || 'POST CARD'}
                    </div>
                  </div>
                  <div
                    style={{ width: '10.5cqw', height: '13cqw', borderColor: mutedColor }}
                    className="border border-dashed flex flex-col items-center justify-center bg-white/75 flex-shrink-0"
                  >
                    <span style={{ fontSize: '1.5cqw', color: mutedColor }} className="font-mono font-bold">AIR MAIL</span>
                    <span style={{ fontSize: '2.2cqw' }} className="font-serif font-black">50¢</span>
                  </div>
                </div>
                <div className="space-y-[6%]">
                  <div style={{ fontSize: '2.2cqw', color: mutedColor }} className="font-mono uppercase truncate">
                    {tplMeta.subheadline || 'MANILA, PH'}
                  </div>
                  <div style={{ fontSize: '3cqw' }} className="font-handwriting leading-snug truncate">
                    {tplMeta.locationText || 'Wish you were here!'}
                  </div>
                  {[0, 1, 2].map((l) => (
                    <div key={l} style={{ borderColor: inkColor }} className="border-b opacity-30 w-full" />
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-[7%] pt-[4.5%] flex justify-between items-center">
                <span style={{ fontSize: '3.4cqw', color: mutedColor }} className="font-mono font-bold uppercase truncate">
                  ✈ {tplMeta.masthead || 'POST CARD'}
                </span>
                <span style={{ fontSize: '2.6cqw' }} className="font-mono opacity-75 truncate">
                  {tplMeta.subheadline || 'EDITION'}
                </span>
              </div>
            )}
          </div>
        )}

        {variant === 'editorial_cover' && (
          <div style={{ color: inkColor }} className="absolute inset-x-0 top-0 z-15 px-[6%] pt-[2.2%] text-center leading-none overflow-hidden">
            <div style={{ fontSize: '16cqw' }} className="font-serif font-black tracking-tight uppercase leading-none truncate">
              {tplMeta.masthead || 'ATELIER'}
            </div>
            <div style={{ fontSize: '2.2cqw', color: mutedColor }} className="font-mono uppercase tracking-[0.2em] mt-[1%] truncate">
              {tplMeta.subheadline || 'SPECIAL EDITION'}
            </div>
          </div>
        )}

        {variant === 'digicam' && (
          <div style={{ color: inkColor }} className="absolute inset-0 z-15 flex flex-col justify-between p-[5%] overflow-hidden">
            <div className="flex items-center justify-between px-[4%] pt-[1%]">
              <span style={{ fontSize: '2.8cqw' }} className="font-mono font-bold flex items-center gap-[1cqw]">
                <span style={{ width: '2.2cqw', height: '2.2cqw' }} className="inline-block rounded-full bg-red-500" />
                {tplMeta.masthead || '4.0MP'}
              </span>
              <span style={{ fontSize: '2.6cqw' }} className="font-mono opacity-80">
                {tplMeta.subheadline || 'FLASH ON'}
              </span>
            </div>
            <div style={{ height: '32%' }} className="flex items-center justify-between px-[8%] pb-[4%]">
              <div style={{ width: '22cqw', height: '22cqw' }} className="rounded-full border border-slate-500/70 bg-gradient-to-br from-white/80 to-slate-400/70 flex items-center justify-center">
                <div className="w-[42%] h-[42%] rounded-full border border-slate-600/60 bg-slate-200/80" />
              </div>
              <div className="flex flex-col items-end gap-[2cqw]">
                <div className="flex gap-[2cqw]">
                  <div style={{ width: '7cqw', height: '7cqw' }} className="rounded-full bg-slate-200 border border-slate-500/60" />
                  <div style={{ width: '7cqw', height: '7cqw' }} className="rounded-full bg-slate-200 border border-slate-500/60" />
                </div>
                <span style={{ fontSize: '2.4cqw' }} className="font-mono font-bold">{tplMeta.headline || 'DCIM_0418.JPG'}</span>
              </div>
            </div>
          </div>
        )}

        {variant === 'ticket' && (
          layout.aspectRatio === '3 / 2' ? (
            <div style={{ color: inkColor }} className="absolute inset-0 z-15 overflow-hidden">
              <div style={{ left: '5.5%', top: '3.5%', width: '70%', height: '16.5%', borderColor: mutedColor }} className="absolute border-b border-dashed flex flex-col justify-center text-left">
                <div style={{ fontSize: '2.4cqw' }} className="font-mono font-black uppercase truncate">
                  ★ {tplMeta.masthead || 'BOARDING PASS • POSE AIRWAYS'}
                </div>
                <div style={{ fontSize: '1.55cqw', color: mutedColor }} className="font-mono uppercase truncate">
                  {tplMeta.subheadline || 'GATE B12 • FIRST CLASS'}
                </div>
              </div>
              <div style={{ left: '77.5%', top: '6%', width: '17.5%', height: '88%', borderColor: mutedColor }} className="absolute border-l border-dashed pl-[2%] flex flex-col justify-between py-[1%] text-left">
                <div>
                  <div style={{ fontSize: '1.4cqw', color: mutedColor }} className="font-mono font-bold uppercase">BOARDING</div>
                  <div style={{ fontSize: '2.2cqw' }} className="font-mono font-black leading-tight break-words">{tplMeta.headline || 'MNL ✈ TYO'}</div>
                </div>
                <div className="w-full h-[20%] flex gap-[2%] opacity-80">
                  {[3, 1, 2, 4, 1, 2, 1, 3, 2].map((w, idx) => (
                    <div key={idx} style={{ backgroundColor: inkColor, flexGrow: w }} className="h-full" />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ color: inkColor }} className="absolute inset-0 z-15 overflow-hidden">
              <div style={{ left: '6%', top: '2.2%', width: '88%', height: '10.4%', borderColor: mutedColor }} className="absolute border-b border-dashed flex flex-col items-center justify-center text-center">
                <div style={{ fontSize: '3.6cqw' }} className="font-mono font-black uppercase truncate max-w-full">
                  ★ {tplMeta.masthead || 'ADMIT ONE • CINEMA TICKET'} ★
                </div>
                <div style={{ fontSize: '1.9cqw', color: mutedColor }} className="font-mono uppercase truncate max-w-full">
                  {tplMeta.subheadline || 'ROW A • SEAT 04'}
                </div>
              </div>
              <div style={{ left: '6%', top: '83.8%', width: '88%', height: '12.5%', borderColor: mutedColor }} className="absolute border-t border-dashed flex flex-col items-center justify-center text-center">
                <div style={{ fontSize: '2.8cqw' }} className="font-mono font-bold uppercase truncate max-w-full">
                  ★ {tplMeta.headline || 'MIDNIGHT FEATURE'} ★
                </div>
              </div>
            </div>
          )
        )}

        {/* Generic Studio Footer ONLY on standard templates */}
        {!hideDefaultFooter && (
          <div
            style={{
              height: `${(layout.footerHeight || 0.065) * 100}%`,
              color: inkColor,
            }}
            className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center px-[6%] overflow-hidden"
          >
            <span style={{ fontSize: '3.4cqw' }} className="font-serif font-black tracking-widest uppercase leading-none">
              POSE.
            </span>
            {theme.defaultCaption && (
              <span style={{ fontSize: '2.4cqw' }} className="opacity-80 truncate max-w-full leading-tight mt-[0.5cqw]">
                {theme.defaultCaption}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(TemplateMiniPreview);
