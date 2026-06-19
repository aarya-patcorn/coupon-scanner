import { useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCamera } from '@/hooks/useCamera';
import { useGoogleSheet } from '@/hooks/useGoogleSheet';
import CameraView from './CameraView';
import ResultCard, { type ScanResult } from './ResultCard';
import { extractCodeFromUrl, getProductInfo, isValidCouponCode } from '@/lib/couponUtils';
import { Camera, Square, RotateCcw, Keyboard, Shield, Settings, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface ScannerTabProps {
  onConnStatusChange: (status: 'connected' | 'error' | 'idle') => void;
  onSwitchToManual: () => void;
}

export default function ScannerTab({ onConnStatusChange, onSwitchToManual }: ScannerTabProps) {
  const [result, setResult] = useState<ScanResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const { markCode } = useGoogleSheet();

  const handleScan = useCallback(async (rawCode: string) => {
    if (processing) return;

    const code = extractCodeFromUrl(rawCode);
    if (!isValidCouponCode(code)) {
      setResult({ type: 'error', code, message: 'Scanned QR does not contain a valid coupon code.' });
      navigator.vibrate?.([300, 100, 300]);
      return;
    }

    setProcessing(true);
    setResult({ type: 'checking', code });

    try {
      const data = await markCode(code);
      const info = getProductInfo(code);

      if (data.success) {
        setResult({ type: 'valid', code, points: info.points, product: info.product });
        navigator.vibrate?.([100, 50, 100]);
        onConnStatusChange('connected');
      } else if (data.reason === 'already_used') {
        setResult({ type: 'used', code, points: info.points, product: info.product });
        navigator.vibrate?.([300, 100, 300]);
        onConnStatusChange('connected');
      } else if (data.reason === 'not_found') {
        setResult({ type: 'notfound', code });
        navigator.vibrate?.([300, 100, 300]);
        onConnStatusChange('connected');
      } else {
        setResult({ type: 'error', code, message: 'Unknown response from server.' });
        onConnStatusChange('error');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Connection error';
      setResult({ type: 'error', code, message });
      onConnStatusChange('error');
      toast.error('Connection error');
    } finally {
      setProcessing(false);
    }
  }, [markCode, onConnStatusChange, processing]);

  const { videoRef, canvasRef, scanning, error, startCamera, stopCamera } = useCamera(handleScan);

  const handleStartCamera = () => {
    setResult(null);
    void startCamera();
  };

  const handleScanNext = () => {
    setResult(null);
    void startCamera();
  };

  return (
    <div className="space-y-4">
      {scanning ? (
        <CameraView scanning={scanning} videoRef={videoRef} canvasRef={canvasRef} />
      ) : result ? (
        <ResultCard result={result} />
      ) : (
        <div className="flex aspect-square w-full flex-col items-center justify-center rounded-xl border border-app-border border-dashed bg-app-surface">
          <Camera className="mb-3 h-12 w-12 text-app-muted/50" />
          <p className="text-sm font-medium text-app-muted">Camera is off</p>
          <p className="mt-1 text-xs text-app-muted/60">Tap Start Camera to scan QR codes</p>
        </div>
      )}

      {error && (
        <Card className="border-app-red/30 bg-app-red/10">
          <CardContent className="flex items-start gap-2 p-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-app-red" />
            <p className="text-xs text-app-red">{error}</p>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2">
        {!scanning && !result && (
          <Button onClick={handleStartCamera} className="flex-1 bg-app-accent text-white hover:bg-app-accent/90">
            <Camera className="mr-2 h-4 w-4" />
            Start Camera
          </Button>
        )}
        {scanning && (
          <Button onClick={stopCamera} variant="destructive" className="flex-1 bg-app-red hover:bg-app-red/90">
            <Square className="mr-2 h-4 w-4" />
            Stop Camera
          </Button>
        )}
        {result && (
          <Button onClick={handleScanNext} className="flex-1 bg-app-accent text-white hover:bg-app-accent/90">
            <RotateCcw className="mr-2 h-4 w-4" />
            Scan Next Coupon
          </Button>
        )}
      </div>

      <Card className="border-app-border bg-app-card">
        <CardContent className="space-y-3 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-app-text">
            <Shield className="h-4 w-4 text-app-accent" />
            Camera Tips
          </h4>
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-muted" />
              <p className="text-xs text-app-muted">Camera access requires HTTPS. Open the app from a secure URL on mobile.</p>
            </div>
            <div className="flex items-start gap-2">
              <Settings className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-muted" />
              <p className="text-xs text-app-muted">Chrome: tap the lock icon, open Site settings, then allow Camera for this site.</p>
            </div>
            <div className="flex items-start gap-2">
              <Keyboard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-app-muted" />
              <p className="text-xs text-app-muted">
                If camera fails, use the{' '}
                <Badge variant="outline" className="cursor-pointer border-app-accent/50 text-app-accent hover:bg-app-accent/10" onClick={onSwitchToManual}>
                  Manual Entry
                </Badge>{' '}
                tab instead.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
