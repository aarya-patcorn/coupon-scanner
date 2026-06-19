import type { RefObject } from 'react';

interface CameraViewProps {
  scanning: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
}

export default function CameraView({ scanning, videoRef, canvasRef }: CameraViewProps) {
  return (
    <div className="relative w-full aspect-square overflow-hidden rounded-xl bg-black">
      <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 h-full w-full object-cover" />
      <canvas ref={canvasRef} className="hidden" />

      {scanning && (
        <>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="relative h-[70%] w-[70%] rounded-xl border-2 border-app-accent shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]">
              <div className="absolute inset-x-0 top-0 h-0.5 animate-scan-line bg-app-accent shadow-[0_0_8px_rgba(79,142,247,0.8)]" />
              <div className="absolute -left-0.5 -top-0.5 h-6 w-6 rounded-tl-md border-l-[3px] border-t-[3px] border-app-accent" />
              <div className="absolute -right-0.5 -top-0.5 h-6 w-6 rounded-tr-md border-r-[3px] border-t-[3px] border-app-accent" />
              <div className="absolute -bottom-0.5 -left-0.5 h-6 w-6 rounded-bl-md border-b-[3px] border-l-[3px] border-app-accent" />
              <div className="absolute -bottom-0.5 -right-0.5 h-6 w-6 rounded-br-md border-b-[3px] border-r-[3px] border-app-accent" />
            </div>
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
            <span className="rounded-full border border-app-accent/30 bg-app-accent/20 px-3 py-1 text-xs font-medium text-app-accent">Scanning...</span>
          </div>
        </>
      )}
    </div>
  );
}
