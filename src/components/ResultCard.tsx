import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Loader2,
  CheckCircle2,
  Ban,
  XCircle,
  AlertTriangle,
  Star,
} from 'lucide-react';

export interface ScanResult {
  type: 'valid' | 'used' | 'notfound' | 'checking' | 'error';
  code?: string;
  points?: number;
  product?: string;
  message?: string;
}

interface ResultCardProps {
  result: ScanResult;
}

export default function ResultCard({ result }: ResultCardProps) {
  const config = {
    checking: {
      icon: Loader2,
      iconClass: 'text-app-accent animate-spin',
      cardClass: 'border-app-accent/30 bg-app-accent/10',
      title: 'Checking...',
      titleClass: 'text-app-accent',
    },
    valid: {
      icon: CheckCircle2,
      iconClass: 'text-app-green',
      cardClass: 'border-app-green/30 bg-app-green/10',
      title: 'Marked Successfully',
      titleClass: 'text-app-green',
    },
    used: {
      icon: Ban,
      iconClass: 'text-app-red',
      cardClass: 'border-app-red/30 bg-app-red/10',
      title: 'Already Exists — Duplicate!',
      titleClass: 'text-app-red',
    },
    notfound: {
      icon: XCircle,
      iconClass: 'text-app-amber',
      cardClass: 'border-app-amber/30 bg-app-amber/10',
      title: 'No Match Found',
      titleClass: 'text-app-amber',
    },
    error: {
      icon: AlertTriangle,
      iconClass: 'text-app-red',
      cardClass: 'border-app-red/30 bg-app-red/10',
      title: 'Connection Error',
      titleClass: 'text-app-red',
    },
  };

  const c = config[result.type];
  const Icon = c.icon;

  return (
    <Card className={`animate-in border ${c.cardClass}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Icon className={`w-6 h-6 mt-0.5 shrink-0 ${c.iconClass}`} />
          <div className="flex-1 min-w-0">
            <h3 className={`text-sm font-bold ${c.titleClass}`}>{c.title}</h3>

            {result.code && (
              <p className="text-xs text-app-muted mt-1 font-mono">{result.code}</p>
            )}

            {result.type === 'valid' && result.points !== undefined && result.product && (
              <div className="mt-2">
                <Badge className="bg-app-accent/20 text-app-accent border-app-accent/30 font-semibold">
                  <Star className="w-3 h-3 mr-1" />
                  {result.points} Points — {result.product}
                </Badge>
                <p className="text-xs text-app-green/80 mt-1.5">
                  Coupon marked as USED successfully.
                </p>
              </div>
            )}

            {result.type === 'used' && (
              <p className="text-xs text-app-red/80 mt-1.5">
                This coupon has already been scanned and used before.
              </p>
            )}

            {result.type === 'notfound' && (
              <p className="text-xs text-app-amber/80 mt-1.5">
                This coupon code was not found in the database.
              </p>
            )}

            {result.type === 'error' && (
              <p className="text-xs text-app-red/80 mt-1.5">
                {result.message || 'Failed to connect to Google Sheet. Check your connection and script URL.'}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
