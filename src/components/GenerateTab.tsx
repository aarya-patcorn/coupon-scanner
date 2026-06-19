import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useGoogleSheet } from '@/hooks/useGoogleSheet';
import { generateCodes } from '@/lib/couponUtils';
import { Zap, Hash, TrendingUp, CheckCircle2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

const PRODUCTS = [
  { value: 'K60', label: 'K60 Tile Adhesive', points: 60 },
  { value: 'K40', label: 'K40 Adhesive', points: 40 },
  { value: 'K80', label: 'K80 Premium', points: 80 },
  { value: 'K100', label: 'K100 Pro', points: 100 },
];

interface DuplicateCoupon {
  code: string;
  row: number;
  status: string;
}

interface GenerateTabProps {
  onConnStatusChange: (status: 'connected' | 'error' | 'idle') => void;
}

export default function GenerateTab({ onConnStatusChange }: GenerateTabProps) {
  const [product, setProduct] = useState('K60');
  const [startNum, setStartNum] = useState(1);
  const [count, setCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState<{ codes: string[]; count: number; range: string } | null>(null);
  const [duplicateCodes, setDuplicateCodes] = useState<DuplicateCoupon[]>([]);

  const { addCoupons } = useGoogleSheet();
  const selectedProduct = PRODUCTS.find((p) => p.value === product)!;

  const handleGenerate = async () => {
    const start = Math.max(1, Math.min(99999, startNum));
    const cnt = Math.max(1, Math.min(200, count));

    if (!Number.isInteger(start) || !Number.isInteger(cnt)) {
      toast.warning('Enter valid numeric values');
      return;
    }

    const codes = generateCodes(product, start, cnt);
    setDuplicateCodes([]);

    setLoading(true);
    try {
      const res = await addCoupons(codes);
      const added = Number(res?.added ?? 0);
      const duplicates = Number(res?.duplicates ?? 0);
      const duplicateList = Array.isArray(res?.duplicateCodes) ? res.duplicateCodes : [];

      setDuplicateCodes(duplicateList);

      const endNum = start + cnt - 1;
      setGenerated({ codes, count: added, range: `${start} - ${endNum}` });
      onConnStatusChange('connected');

      toast.success(`${added} coupons pushed to Google Sheet`);
      if (duplicates > 0) {
        toast.error(`${duplicates} duplicate coupon(s) found`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to push coupons';
      toast.error(message);
      onConnStatusChange('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="border-app-border bg-app-card">
        <CardContent className="space-y-4 p-4">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-app-accent" />
            <h3 className="text-sm font-semibold text-app-text">Generate Coupons</h3>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-app-muted">Product</label>
            <Select value={product} onValueChange={setProduct}>
              <SelectTrigger className="border-app-border bg-app-bg text-app-text">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-app-border bg-app-surface">
                {PRODUCTS.map((p) => (
                  <SelectItem key={p.value} value={p.value} className="text-app-text focus:bg-app-accent/20 focus:text-app-text">
                    {p.label} ({p.points} pts)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1 text-xs font-medium text-app-muted">
              <Hash className="h-3 w-3" />
              Start Number
            </label>
            <Input type="number" min={1} max={99999} step={1} value={startNum} onChange={(e) => setStartNum(Math.max(1, Math.min(99999, Number.parseInt(e.target.value || '1', 10) || 1)))} className="border-app-border bg-app-bg text-app-text" />
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1 text-xs font-medium text-app-muted">
              <TrendingUp className="h-3 w-3" />
              Count (max 200)
            </label>
            <Input type="number" min={1} max={200} step={1} value={count} onChange={(e) => setCount(Math.max(1, Math.min(200, Number.parseInt(e.target.value || '1', 10) || 1)))} className="border-app-border bg-app-bg text-app-text" />
          </div>

          <Button onClick={handleGenerate} disabled={loading} className="w-full bg-app-accent text-white hover:bg-app-accent/90">
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Pushing to Sheet...
              </span>
            ) : (
              <>
                <Zap className="mr-2 h-4 w-4" />
                Generate & Push to Google Sheet
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {generated && (
        <Card className="border-app-green/30 bg-app-green/10">
          <CardContent className="p-4">
            <div className="mb-3 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-app-green" />
              <div>
                <h4 className="text-sm font-bold text-app-green">{generated.count} Coupons Generated</h4>
                <p className="text-xs text-app-green/80">Range: {generated.range} | Product: {selectedProduct.label}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {generated.codes.slice(0, 6).map((code) => (
                <div key={code} className="flex flex-col items-center rounded-lg bg-white p-2">
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(code)}&size=120x120&margin=4`} alt={`QR for ${code}`} className="h-16 w-16" loading="lazy" />
                  <span className="mt-1 max-w-full truncate text-[10px] font-mono text-gray-800">{code}</span>
                </div>
              ))}
            </div>
            {generated.codes.length > 6 && <p className="mt-2 text-center text-xs text-app-muted">+{generated.codes.length - 6} more generated codes in this batch</p>}
          </CardContent>
        </Card>
      )}

      {duplicateCodes.length > 0 && (
        <Card className="border-app-red/30 bg-app-red/10">
          <CardContent className="p-4">
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-app-red" />
              <div>
                <h4 className="text-sm font-bold text-app-red">Duplicate Coupons Found</h4>
                <p className="text-xs text-app-red/80">These coupons already exist in the Google Sheet and were skipped.</p>
              </div>
            </div>

            <div className="space-y-2">
              {duplicateCodes.map((item) => (
                <div key={`${item.code}-${item.row}`} className="flex items-center justify-between rounded-lg border border-app-red/20 bg-app-bg/60 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-xs text-app-text">{item.code}</p>
                    <p className="mt-1 text-[10px] text-app-muted">Row {item.row} · Status {item.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
