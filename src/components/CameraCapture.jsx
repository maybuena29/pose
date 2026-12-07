import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, SwitchCamera, Timer, X, Check, AlertCircle, UploadCloud, Sparkles, FlipHorizontal2 } from 'lucide-react';
import { createTrackedBlobUrl } from '../utils/privacyUtils';

export default function CameraCapture({ onPhotosCaptured, onClose, maxNeeded = 4, onSwitchToUpload }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const frontCameraInputRef = useRef(null);
  const rearCameraInputRef = useRef(null);
  const isMountedRef = useRef(true);
  const streamRequestIdRef = useRef(0);
  const countdownIntervalRef = useRef(null);
  const burstCancelledRef = useRef(false);

  const [facingMode, setFacingMode] = useState('user'); // 'user' | 'environment'
  const [availableDevices, setAvailableDevices] = useState([]);
  const [cameraError, setCameraError] = useState(null);
  const [errorDetail, setErrorDetail] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isPreviewMirrored, setIsPreviewMirrored] = useState(true);
  const [mirrorCaptured, setMirrorCaptured] = useState(false);

  // Check if current origin is secure context (required by mobile browsers for live WebRTC)
  const isSecureContext = typeof window !== 'undefined' && (
    window.isSecureContext ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );

  // Countdown & Burst
  const [countdownTimer, setCountdownTimer] = useState(3);
  const [countdownValue, setCountdownValue] = useState(null);
  const [isBurstMode, setIsBurstMode] = useState(false);
  const [burstCountTarget] = useState(4);
  const [burstCurrentIndex, setBurstCurrentIndex] = useState(0);

  // Flash effect state
  const [isFlashing, setIsFlashing] = useState(false);

  // Captured photos in this session
  const [capturedPhotos, setCapturedPhotos] = useState([]);

  // Stop any active media stream and detach from video element
  const stopActiveStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try { track.stop(); } catch (e) {}
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      } catch (e) {}
    }
  }, []);

  // Detect video devices if in secure context
  const detectVideoDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return [];
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter((d) => d.kind === 'videoinput');
      if (isMountedRef.current) {
        setAvailableDevices(videoInputs);
      }
      return videoInputs;
    } catch (e) {
      console.warn('Error enumerating devices:', e);
      return [];
    }
  }, []);

  // Multi-tier resilient camera streamer for iOS Safari & Android Chrome
  const startCamera = useCallback(async (facing) => {
    const requestId = ++streamRequestIdRef.current;

    // Mobile browsers require HTTPS (or localhost) for getUserMedia
    if (!isSecureContext) {
      if (isMountedRef.current) {
        setCameraError('INSECURE_ORIGIN');
        setErrorDetail('Live camera requires HTTPS on mobile browsers.');
        setIsStreaming(false);
      }
      return;
    }

    try {
      if (isMountedRef.current) {
        setCameraError(null);
        setErrorDetail('');
        setIsStreaming(false);
      }

      // Release previous stream & hardware decoder before requesting new facingMode (critical for iOS Safari)
      stopActiveStream();
      await new Promise((r) => setTimeout(r, 80));

      if (!isMountedRef.current || requestId !== streamRequestIdRef.current) return;

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw Object.assign(new Error('Camera API (getUserMedia) not supported in this browser.'), { name: 'NotSupportedError' });
      }

      let stream = null;
      let lastErr = null;

      // Tier 1: Exact facingMode with ideal HD resolution (best for front/rear switching on mobile)
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { exact: facing },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
      } catch (err1) {
        lastErr = err1;
        // If user explicitly denied permission, do not retry further tiers
        if (err1.name === 'NotAllowedError' || err1.name === 'PermissionDeniedError') {
          throw err1;
        }
      }

      // Tier 2: Ideal facingMode (handles devices with a single camera or flexible constraints)
      if (!stream) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: facing },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch (err2) {
          lastErr = err2;
          if (err2.name === 'NotAllowedError' || err2.name === 'PermissionDeniedError') {
            throw err2;
          }
        }
      }

      // Tier 3: Enumerated deviceId fallback
      if (!stream) {
        const detected = await detectVideoDevices();
        if (detected.length > 0) {
          let target = detected[0];
          if (facing === 'environment') {
            const backCam = detected.find((d) => /back|rear|environment/i.test(d.label));
            if (backCam) target = backCam;
            else if (detected.length > 1) target = detected[detected.length - 1];
          } else {
            const frontCam = detected.find((d) => /front|user|facetime/i.test(d.label));
            if (frontCam) target = frontCam;
          }

          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: { deviceId: { exact: target.deviceId } },
              audio: false,
            });
          } catch (err3) {
            lastErr = err3;
          }
        }
      }

      // Tier 4: Bare { video: true }
      if (!stream) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } catch (err4) {
          throw lastErr || err4;
        }
      }

      // If component unmounted or a newer request superseded this one, stop tracks immediately
      if (!isMountedRef.current || requestId !== streamRequestIdRef.current) {
        stream.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} });
        return;
      }

      streamRef.current = stream;

      const video = videoRef.current;
      if (video) {
        // Set DOM properties directly for iOS Safari / Android Chrome autoplay compliance
        video.muted = true;
        video.playsInline = true;
        video.setAttribute('playsinline', 'true');
        video.setAttribute('webkit-playsinline', 'true');
        video.srcObject = stream;

        const startPlayback = async () => {
          if (!isMountedRef.current || requestId !== streamRequestIdRef.current) return;
          try {
            await video.play();
          } catch (playErr) {
            console.warn('Video play warning:', playErr);
          }
          if (isMountedRef.current && requestId === streamRequestIdRef.current) {
            setIsStreaming(true);
            detectVideoDevices();
          }
        };

        if (video.readyState >= 1) {
          await startPlayback();
        } else {
          video.onloadedmetadata = startPlayback;
        }
      }
    } catch (err) {
      console.error('Final Camera Stream Error:', err);
      if (!isMountedRef.current || requestId !== streamRequestIdRef.current) return;

      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('PERMISSION_DENIED');
        setErrorDetail('Camera permission was denied. Enable Camera access in your browser/site settings, then tap Retry.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('NOT_FOUND');
        setErrorDetail('No camera hardware was detected on this device.');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setCameraError('IN_USE');
        setErrorDetail('Camera is currently in use by another app or tab. Close it and tap Retry.');
      } else {
        setCameraError('GENERIC');
        setErrorDetail(`Unable to start camera (${err.name || 'Error'}). You can retry or use your phone camera below.`);
      }
      setIsStreaming(false);
    }
  }, [detectVideoDevices, isSecureContext, stopActiveStream]);

  // Initialize camera & cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    startCamera(facingMode);
    return () => {
      isMountedRef.current = false;
      burstCancelledRef.current = true;
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      stopActiveStream();
    };
  }, [facingMode, startCamera, stopActiveStream]);

  // Handle switching between Front & Rear cameras cleanly
  const toggleCamera = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    setIsPreviewMirrored(nextMode === 'user');
  };

  // Native mobile camera capture handler (works on 100% of mobile browsers, even over HTTP!)
  const handleNativeCapture = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const url = createTrackedBlobUrl(file);
      const newPhoto = {
        id: `cam_native_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        url,
        file,
        adjustments: { panX: 0, panY: 0, zoom: 1 }
      };

      setCapturedPhotos((prev) => [...prev, newPhoto]);
      e.target.value = ''; // Reset for consecutive shots
    }
  };

  const triggerNativeCamera = () => {
    if (facingMode === 'user' && frontCameraInputRef.current) {
      frontCameraInputRef.current.click();
    } else if (rearCameraInputRef.current) {
      rearCameraInputRef.current.click();
    } else {
      frontCameraInputRef.current?.click();
    }
  };

  // Capture single frame from live video element (HTTPS / Localhost)
  const takeSnapshot = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
      return Promise.resolve(null);
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');

    setIsFlashing(true);
    setTimeout(() => {
      if (isMountedRef.current) setIsFlashing(false);
    }, 200);

    // Independent capture orientation: only mirror saved image if user toggled mirrorCaptured
    if (mirrorCaptured) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        // Release temporary canvas memory immediately on mobile
        canvas.width = 0;
        canvas.height = 0;
        if (!blob || !isMountedRef.current) {
          resolve(null);
          return;
        }
        const url = createTrackedBlobUrl(blob);
        const newPhoto = {
          id: `cam_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          url,
          blob,
          adjustments: { panX: 0, panY: 0, zoom: 1 }
        };
        setCapturedPhotos((prev) => [...prev, newPhoto]);
        resolve(newPhoto);
      }, 'image/jpeg', 0.92);
    });
  }, [mirrorCaptured]);

  // Main capture trigger
  const triggerCapture = async () => {
    if (!isSecureContext || !isStreaming) {
      // In insecure context or when live stream unavailable, launch native phone camera
      triggerNativeCamera();
      return;
    }

    if (countdownValue !== null) return;
    burstCancelledRef.current = false;

    const runCountdown = (seconds) => {
      return new Promise((resolve) => {
        let remaining = seconds;
        setCountdownValue(remaining);
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
        }
        countdownIntervalRef.current = setInterval(() => {
          if (!isMountedRef.current || burstCancelledRef.current) {
            clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
            resolve(false);
            return;
          }
          remaining -= 1;
          if (remaining <= 0) {
            clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
            setCountdownValue(null);
            resolve(true);
          } else {
            setCountdownValue(remaining);
          }
        }, 1000);
      });
    };

    if (isBurstMode) {
      for (let i = 0; i < burstCountTarget; i++) {
        if (!isMountedRef.current || burstCancelledRef.current) break;
        setBurstCurrentIndex(i + 1);
        const ok = await runCountdown(countdownTimer > 0 ? countdownTimer : 3);
        if (!ok || !isMountedRef.current || burstCancelledRef.current) break;
        await takeSnapshot();
        if (i < burstCountTarget - 1) {
          await new Promise((r) => setTimeout(r, 600));
        }
      }
      if (isMountedRef.current) setBurstCurrentIndex(0);
    } else {
      if (countdownTimer > 0) {
        const ok = await runCountdown(countdownTimer);
        if (!ok || !isMountedRef.current) return;
      }
      await takeSnapshot();
    }
  };

  const deletePhoto = (id) => {
    setCapturedPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleConfirm = () => {
    if (capturedPhotos.length > 0) {
      onPhotosCaptured(capturedPhotos);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between overflow-hidden text-white select-none">
      
      {/* Hidden Native Device Camera Inputs (Works 100% on iOS Safari & Android over HTTP & HTTPS) */}
      <input
        ref={frontCameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleNativeCapture}
        className="hidden"
      />
      <input
        ref={rearCameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleNativeCapture}
        className="hidden"
      />

      {/* White Flash Effect Overlay */}
      <div 
        className={`fixed inset-0 bg-white pointer-events-none transition-opacity duration-150 z-50 ${
          isFlashing ? 'opacity-90' : 'opacity-0'
        }`} 
      />

      {/* Top Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/80 to-transparent z-20">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white"
          title="Close Camera"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-xs font-mono tracking-wider uppercase">
            {isStreaming ? (isBurstMode ? `Booth Burst (${burstCurrentIndex}/${burstCountTarget})` : 'Live Camera') : 'Device Camera'}
          </span>
        </div>

        {/* Top Controls: Timer, Mirror & Camera Switch */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Countdown timer toggle */}
          {isStreaming && (
            <button
              onClick={() => {
                const sequence = [0, 3, 5, 10];
                const nextIndex = (sequence.indexOf(countdownTimer) + 1) % sequence.length;
                setCountdownTimer(sequence[nextIndex]);
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono transition-all ${
                countdownTimer > 0 
                  ? 'bg-amber-500/80 text-black font-bold' 
                  : 'bg-white/10 text-white/80'
              }`}
              title="Countdown Timer"
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{countdownTimer > 0 ? `${countdownTimer}s` : 'Off'}</span>
            </button>
          )}

          {/* Mirror Preview Toggle (independent of saved photo orientation) */}
          {isStreaming && (
            <button
              onClick={() => setIsPreviewMirrored((prev) => !prev)}
              className={`p-2 rounded-full transition-all active:scale-95 ${
                isPreviewMirrored
                  ? 'bg-white text-black'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
              title={isPreviewMirrored ? 'Preview Mirrored (Tap to unmirror)' : 'Preview Natural (Tap to mirror)'}
            >
              <FlipHorizontal2 className="w-4 h-4" />
            </button>
          )}

          {/* Front / Back Switch */}
          <button
            onClick={toggleCamera}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all active:scale-95"
            title={`Switch Camera (Currently: ${facingMode === 'user' ? 'Front' : 'Rear'})`}
          >
            <SwitchCamera className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Viewfinder / Camera Feed */}
      <div className="relative flex-1 flex items-center justify-center bg-black overflow-hidden px-4">
        {cameraError ? (
          <div className="max-w-sm mx-auto p-6 text-center text-white/90 space-y-4 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center">
              {cameraError === 'PERMISSION_DENIED' ? (
                <AlertCircle className="w-7 h-7 text-red-400" />
              ) : (
                <Camera className="w-7 h-7" />
              )}
            </div>

            <div className="space-y-1.5">
              <h4 className="font-serif font-bold text-lg text-white">
                {cameraError === 'PERMISSION_DENIED'
                  ? 'Camera Permission Needed'
                  : cameraError === 'INSECURE_ORIGIN'
                  ? 'HTTPS Required for Live Camera'
                  : 'Snap Photos with Phone Camera'}
              </h4>
              <p className="text-xs text-white/70 leading-relaxed">
                {cameraError === 'INSECURE_ORIGIN' ? (
                  <>
                    Mobile browsers require <strong>HTTPS</strong> for live continuous video over local Wi-Fi.
                    You can snap photos right now using your <strong>native phone camera</strong> or switch to HTTPS.
                  </>
                ) : (
                  errorDetail || 'Live camera stream is unavailable. You can capture photos with your native camera or upload from gallery.'
                )}
              </p>
            </div>

            {/* Primary Action: Direct Mobile Camera Shutter */}
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                onClick={triggerNativeCamera}
                className="w-full py-3.5 px-4 bg-white text-black text-sm font-bold rounded-2xl hover:bg-white/90 active:scale-95 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <Camera className="w-5 h-5 text-black" />
                <span>Open Phone Camera (Snap)</span>
              </button>

              {cameraError === 'INSECURE_ORIGIN' && window.location.protocol === 'http:' && (
                <a
                  href={`https://${window.location.hostname}:5173`}
                  className="w-full py-2.5 px-4 bg-amber-500/20 border border-amber-500/40 text-amber-200 text-xs font-semibold rounded-xl hover:bg-amber-500/30 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Switch to HTTPS (Live Video)</span>
                </a>
              )}

              <button
                onClick={() => {
                  onClose();
                  if (onSwitchToUpload) onSwitchToUpload();
                }}
                className="w-full py-2.5 px-4 bg-white/10 text-white text-xs font-medium rounded-xl hover:bg-white/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                <UploadCloud className="w-4 h-4 text-white/70" />
                <span>Upload from Gallery Instead</span>
              </button>

              {isSecureContext && (
                <button
                  onClick={() => startCamera(facingMode)}
                  className="text-xs text-white/60 hover:text-white underline py-1"
                >
                  Retry Live Camera
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              playsInline
              webkit-playsinline="true"
              muted
              autoPlay
              className={`w-full h-full object-cover sm:object-contain transition-transform duration-200 ${
                isPreviewMirrored ? '-scale-x-100' : ''
              }`}
            />

            {/* Independent Save Orientation Pill */}
            {isStreaming && facingMode === 'user' && (
              <button
                onClick={() => setMirrorCaptured((prev) => !prev)}
                className="absolute bottom-3 right-3 z-20 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[10px] font-mono text-white/80 hover:text-white transition-all"
                title="Toggle whether captured photo is mirrored"
              >
                Save: {mirrorCaptured ? 'Mirrored' : 'Natural'}
              </button>
            )}

            {/* Countdown Overlay Display */}
            {countdownValue !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-xs z-30 pointer-events-none">
                <div className="relative flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full border-4 border-white/20 animate-ping absolute" />
                  <div className="w-28 h-28 rounded-full bg-white/20 backdrop-blur-md border-2 border-white/80 flex items-center justify-center shadow-2xl">
                    <span className="font-serif font-bold text-6xl text-white animate-bounce">
                      {countdownValue}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Viewfinder Rule-of-Thirds Grid */}
            <div className="absolute inset-0 pointer-events-none border border-white/10 opacity-30 grid grid-cols-3 grid-rows-3">
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div />
            </div>
          </>
        )}
      </div>

      {/* Bottom Bar: Shutter & Captured Reel */}
      <div className="bg-gradient-to-t from-black via-black/90 to-transparent p-4 pb-[max(1rem,env(safe-area-inset-bottom))] z-20 space-y-3">
        
        {/* Mode Selector (When live streaming on HTTPS) */}
        {isStreaming && (
          <div className="flex justify-center items-center gap-3 text-xs font-mono">
            <button
              onClick={() => setIsBurstMode(false)}
              className={`px-3 py-1 rounded-full transition-all ${
                !isBurstMode ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white'
              }`}
            >
              Single Shot
            </button>
            <button
              onClick={() => setIsBurstMode(true)}
              className={`px-3 py-1 rounded-full transition-all flex items-center gap-1 ${
                isBurstMode ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white'
              }`}
            >
              <span>4-Cut Burst</span>
              <span className="text-[10px] bg-rosewood px-1.5 py-0.2 rounded text-white font-sans">Booth</span>
            </button>
          </div>
        )}

        {/* Shutter Button & Reel Bar */}
        <div className="flex items-center justify-between max-w-md mx-auto">
          {/* Left: Last Captured Photo Preview */}
          <div className="w-16 flex items-center justify-center">
            {capturedPhotos.length > 0 ? (
              <div className="relative group">
                <img
                  src={capturedPhotos[capturedPhotos.length - 1].url}
                  alt="Recent capture"
                  className="w-12 h-12 rounded-xl object-cover border-2 border-white/80 shadow-md"
                />
                <span className="absolute -top-1 -right-1 bg-studio-900 text-[10px] font-bold text-white px-1.5 py-0.2 rounded-full border border-white/30">
                  {capturedPhotos.length}
                </span>
              </div>
            ) : (
              <div className="w-12 h-12 rounded-xl border border-dashed border-white/20 flex items-center justify-center text-[10px] text-white/40">
                0 / {maxNeeded}
              </div>
            )}
          </div>

          {/* Center: Big Touch Shutter Button */}
          <div className="flex items-center justify-center">
            <button
              onClick={triggerCapture}
              className="relative w-20 h-20 rounded-full border-4 border-white flex items-center justify-center p-1 active:scale-90 transition-all hover:scale-105 shadow-2xl"
              title={isStreaming ? "Take Photo" : "Open Phone Camera to Snap"}
            >
              <div className={`w-full h-full rounded-full flex items-center justify-center transition-colors ${
                isBurstMode ? 'bg-rosewood' : 'bg-white'
              }`}>
                {!isStreaming && (
                  <Camera className="w-8 h-8 text-black animate-pulse" />
                )}
              </div>
            </button>
          </div>

          {/* Right: Confirm Button */}
          <div className="w-16 flex items-center justify-center">
            {capturedPhotos.length > 0 && (
              <button
                onClick={handleConfirm}
                className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg active:scale-95 transition-transform"
                title="Use these photos"
              >
                <Check className="w-6 h-6 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>

        {/* Captured Photos Reel */}
        {capturedPhotos.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 border-t border-white/10">
            {capturedPhotos.map((photo, idx) => (
              <div key={photo.id} className="relative flex-shrink-0 group">
                <img
                  src={photo.url}
                  alt={`Capture ${idx + 1}`}
                  className="w-14 h-18 rounded-lg object-cover border border-white/30"
                />
                <span className="absolute bottom-1 left-1 bg-black/60 text-[9px] font-mono px-1 rounded text-white/90">
                  #{idx + 1}
                </span>
                <button
                  onClick={() => deletePhoto(photo.id)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-transform"
                  title="Delete this photo"
                >
                  <X className="w-3 h-3 stroke-[3]" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
