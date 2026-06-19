import { useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useGoogleSheet } from '@/hooks/useGoogleSheet';
import ResultCard, { type ScanResult } from './ResultCard';
import { extractCodeFromUrl, getProductInfo, isValidCouponCode, sanitizeCouponInput } from '@/lib/couponUtils';
import { Keyboard, Send } from 'lucide-react';
import { toast } from 'sonner';

interface ManualTabProps {
  onConnStatusChange: (status: 'connected' | 'error' | 'idle') => void;
}

export default function ManualTab({ onConnStatusChange }: ManualTabProps) {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [checking, setChecking] = useState(false);
  const { markCode } = useGoogleSheet();

  const processCoupon = useCallback(async (inputCode: string) => {
    const raw = sanitizeCouponInput(inputCode);
    if (!raw) {
      toast.warning('Enter a coupon code');
      return;
    }

    const processedCode = extractCodeFromUrl(raw);
    if (!isValidCouponCode(processedCode)) {
      toast.warning('Enter a valid coupon code');
      setResult({ type: 'error', code: processedCode, message: 'Coupon code must look like CPN-K60-00001.' });
      return;
    }

    setChecking(true);
    setResult({ type: 'checking', code: processedCode });

    try {
      const data = await markCode(processedCode);
      const info = getProductInfo(processedCode);

      if (data.success) {
        setResult({ type: 'valid', code: processedCode, points: info.points, product: info.product });
        navigator.vibrate?.([100, 50, 100]);
        onConnStatusChange('connected');
      } else if (data.reason === 'already_used') {
        setResult({ type: 'used', code: processedCode, points: info.points, product: info.product });
        navigator.vibrate?.([300, 100, 300]);
        toast.warning('Coupon ID already exists');
        onConnStatusChange('connected');
      } else if (data.reason === 'not_found') {
        setResult({ type: 'notfound', code: processedCode });
        navigator.vibrate?.([300, 100, 300]);
        onConnStatusChange('connected');
      } else {
        setResult({ type: 'error', code: processedCode, message: 'Unknown response' });
        onConnStatusChange('error');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Connection error';
      setResult({ type: 'error', code: processedCode, message });
      onConnStatusChange('error');
      toast.error('Connection error');
    } finally {
      setChecking(false);
    }
  }, [markCode, onConnStatusChange]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void processCoupon(code);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      void processCoupon(code);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="border-app-border bg-app-card">
        <CardContent className="p-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="mb-2 flex items-center gap-2">
              <Keyboard className="h-4 w-4 text-app-accent" />
              <h3 className="text-sm font-semibold text-app-text">Manual Coupon Entry</h3>
            </div>

            <Input
              type="text"
              inputMode="text"
              maxLength={32}
              pattern="CPN-(K40|K60|K80|K100)-[0-9]{5}"
              placeholder="Enter coupon code (e.g., CPN-K60-00001)"
              value={code}
              onChange={(e) => setCode(sanitizeCouponInput(e.target.value))}
              onKeyDown={handleKeyDown}
              className="border-app-border bg-app-bg font-mono uppercase text-app-text placeholder:text-app-muted/50"
              disabled={checking}
            />

            <Button type="submit" disabled={checking || !code.trim()} className="w-full bg-app-accent text-white hover:bg-app-accent/90">
              {checking ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Checking...
                </span>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Check & Mark Coupon
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && <ResultCard result={result} />}
    </div>
  );
}
