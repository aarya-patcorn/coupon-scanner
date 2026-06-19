import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGoogleSheet } from '@/hooks/useGoogleSheet';
import { getProductInfo } from '@/lib/couponUtils';
import { RefreshCw, Database, CheckCircle2, XCircle } from 'lucide-react';

interface RecordsTabProps {
  onConnStatusChange: (status: 'connected' | 'error' | 'idle') => void;
}

export default function RecordsTab({ onConnStatusChange }: RecordsTabProps) {
  const { records, stats, loading, listAll } = useGoogleSheet();
  const [initialLoad, setInitialLoad] = useState(true);

  const handleRefresh = async () => {
    try {
      await listAll();
      onConnStatusChange('connected');
    } catch {
      onConnStatusChange('error');
    }
  };

  useEffect(() => {
    if (initialLoad) {
      setInitialLoad(false);
      void handleRefresh();
    }
  }, [initialLoad]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <Card className="border-app-border bg-app-card"><CardContent className="p-3 text-center"><Database className="mx-auto mb-1 h-5 w-5 text-app-accent" /><div className="text-xl font-bold text-app-text">{stats.total}</div><div className="text-[10px] font-medium uppercase text-app-muted">Total</div></CardContent></Card>
        <Card className="border-app-border bg-app-card"><CardContent className="p-3 text-center"><CheckCircle2 className="mx-auto mb-1 h-5 w-5 text-app-green" /><div className="text-xl font-bold text-app-green">{stats.unused}</div><div className="text-[10px] font-medium uppercase text-app-muted">Unused</div></CardContent></Card>
        <Card className="border-app-border bg-app-card"><CardContent className="p-3 text-center"><XCircle className="mx-auto mb-1 h-5 w-5 text-app-red" /><div className="text-xl font-bold text-app-red">{stats.used}</div><div className="text-[10px] font-medium uppercase text-app-muted">Used</div></CardContent></Card>
      </div>

      <Card className="border-app-border bg-app-card">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-bold text-app-text"><Database className="h-4 w-4 text-app-accent" />All Coupons from Sheet</CardTitle>
          <Button variant="outline" size="sm" onClick={() => void handleRefresh()} disabled={loading} className="h-8 border-app-border bg-app-surface text-xs text-app-text hover:bg-app-bg">
            {loading ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-app-muted/30 border-t-app-accent" /> : <RefreshCw className="h-3.5 w-3.5" />}
          </Button>
        </CardHeader>
        <CardContent className="pt-0">
          {records.length === 0 ? (
            <div className="flex items-center gap-2 py-8 text-app-muted"><Database className="h-4 w-4" /><p className="text-sm">No coupons found in sheet</p></div>
          ) : (
            <ScrollArea className="h-80">
              <div className="space-y-1.5 pr-3">
                {records.map((record, i) => {
                  const isUsed = record.Status === 'USED';
                  const productInfo = getProductInfo(record.Serial_No);
                  return (
                    <div key={`${record.Serial_No}-${i}`} className="flex items-center justify-between rounded-lg border border-app-border/50 bg-app-bg p-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-mono text-app-text">{record.Serial_No}</p>
                        <p className="mt-0.5 text-[10px] text-app-muted">{productInfo.product} · {productInfo.points} pts</p>
                      </div>
                      <Badge variant={isUsed ? 'destructive' : 'default'} className={isUsed ? 'border-app-red/30 bg-app-red/20 text-[10px] text-app-red' : 'border-app-green/30 bg-app-green/20 text-[10px] text-app-green'}>{record.Status}</Badge>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
