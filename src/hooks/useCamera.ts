import { useRef, useState, useCallback, useEffect } from 'react';
import jsQR from 'jsqr';

export interface CameraState {
  stream: MediaStream | null;
  scanning: boolean;
  error: string | null;
}

export function useCamera(onScan: (code: string) => void) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const cooldownRef = useRef(false);

  const [state, setState] = useState<CameraState>({
    stream: null,
    scanning: false,
    error: null,
  });

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
    cooldownRef.current = false;
    setState({ stream: null, scanning: false, error: null });
  }, []);

  const scanFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || cooldownRef.current) {
      rafRef.current = requestAnimationFrame(scanFrame);
      return;
    }

    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth || !video.videoHeight) {
      rafRef.current = requestAnimationFrame(scanFrame);
      return;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      rafRef.current = requestAnimationFrame(scanFrame);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      });

      if (code?.data) {
        cooldownRef.current = true;
        stopCamera();
        onScan(code.data);
        window.setTimeout(() => {
          cooldownRef.current = false;
        }, 1200);
        return;
      }
    } catch {
      // Ignore transient decode failures and continue scanning.
    }

    rafRef.current = requestAnimationFrame(scanFrame);
  }, [onScan, stopCamera]);

  const startCamera = useCallback(async () => {
    const isTrustedHost = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
    const isLocalFile = window.location.protocol === 'file:';

    if (isLocalFile || (!window.isSecureContext && !isTrustedHost)) {
      setState({
        stream: null,
        scanning: false,
        error: 'Camera access requires HTTPS. Open this app from a secure URL in Chrome or Safari.',
      });
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setState({
        stream: null,
        scanning: false,
        error: 'This browser does not support camera access. Use Chrome or Safari.',
      });
      return;
    }

    stopCamera();
    setState({ stream: null, scanning: true, error: null });

    const constraints: MediaStreamConstraints[] = [
      { video: { facingMode: { exact: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } },
      { video: { facingMode: 'environment' } },
      { video: { facingMode: 'user' } },
      { video: true },
    ];

    let lastError: DOMException | Error | null = null;

    for (const constraint of constraints) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraint);
        streamRef.current = stream;

        const video = videoRef.current;
        if (!video) throw new Error('Camera preview element is missing.');

        video.setAttribute('playsinline', 'true');
        video.muted = true;
        video.srcObject = stream;

        if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
          await new Promise<void>((resolve, reject) => {
            let done = false;
            const cleanup = () => {
              video.removeEventListener('loadedmetadata', onReady);
              video.removeEventListener('canplay', onReady);
            };
            const onReady = () => {
              if (done) return;
              done = true;
              cleanup();
              resolve();
            };
            video.addEventListener('loadedmetadata', onReady, { once: true });
            video.addEventListener('canplay', onReady, { once: true });
            window.setTimeout(() => {
              if (done) return;
              done = true;
              cleanup();
              reject(new Error('Timed out waiting for camera preview.'));
            }, 4000);
          });
        }

        await video.play();
        setState({ stream, scanning: true, error: null });
        rafRef.current = requestAnimationFrame(scanFrame);
        return;
      } catch (err) {
        lastError = err as DOMException | Error;
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      }
    }

    let message = 'Failed to start camera.';
    if (lastError && 'name' in lastError && lastError.name === 'NotAllowedError') {
      message = 'Camera permission denied. Check browser settings and allow camera access for this site.';
    } else if (lastError && 'name' in lastError && lastError.name === 'NotFoundError') {
      message = 'No camera found on this device.';
    } else if (lastError && 'name' in lastError && lastError.name === 'NotReadableError') {
      message = 'Camera is busy in another app. Close that app and try again.';
    } else if (lastError && 'name' in lastError && lastError.name === 'OverconstrainedError') {
      message = 'Camera constraint error. Refresh the page and try again.';
    } else if (lastError?.message) {
      message = lastError.message;
    }

    setState({ stream: null, scanning: false, error: message });
  }, [scanFrame, stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  return {
    ...state,
    videoRef,
    canvasRef,
    startCamera,
    stopCamera,
  };
}
