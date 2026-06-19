import { Package, Wifi, WifiOff, CircleDot } from 'lucide-react';

interface HeaderProps {
  connStatus: 'connected' | 'error' | 'idle';
}

export default function Header({ connStatus }: HeaderProps) {
  const statusConfig = {
    connected: {
      icon: Wifi,
      color: 'text-app-green',
      bg: 'bg-app-green',
      glow: 'shadow-glow-green',
      label: 'Connected',
    },
    error: {
      icon: WifiOff,
      color: 'text-app-red',
      bg: 'bg-app-red',
      glow: '',
      label: 'Error',
    },
    idle: {
      icon: CircleDot,
      color: 'text-app-muted',
      bg: 'bg-app-muted',
      glow: '',
      label: 'Not Connected',
    },
  };

  const status = statusConfig[connStatus];
  const Icon = status.icon;

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-app-surface border-b border-app-border">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-app-accent to-app-accent2 flex items-center justify-center">
          <Package className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-app-text leading-tight">Coupon Scanner</h1>
          <p className="text-xs text-app-muted">Tile Adhesive Loyalty System</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-app-card">
          <div
            className={`w-2 h-2 rounded-full ${status.bg} ${status.glow} ${
              connStatus === 'connected' ? 'animate-pulse' : ''
            }`}
          />
          <Icon className={`w-3.5 h-3.5 ${status.color}`} />
          <span className={`text-xs font-medium ${status.color}`}>{status.label}</span>
        </div>
      </div>
    </header>
  );
}
