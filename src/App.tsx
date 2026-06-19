import { useState, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Header from './components/Header';
import ScannerTab from './components/ScannerTab';
import ManualTab from './components/ManualTab';
import GenerateTab from './components/GenerateTab';
import RecordsTab from './components/RecordsTab';
import { Camera, Keyboard, Zap, Database } from 'lucide-react';

type TabValue = 'scanner' | 'manual' | 'generate' | 'records';
type ConnStatus = 'connected' | 'error' | 'idle';

export default function App() {
  const [connStatus, setConnStatus] = useState<ConnStatus>('idle');
  const [activeTab, setActiveTab] = useState<TabValue>('scanner');

  const handleConnStatusChange = useCallback((status: ConnStatus) => {
    setConnStatus(status);
  }, []);

  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value as TabValue);
  }, []);

  return (
    <div className="min-h-screen bg-app-bg">
      <div className="mx-auto flex min-h-screen max-w-[480px] flex-col">
        <Header connStatus={connStatus} />

        <main className="flex-1 space-y-4 p-4 pb-24">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
            <TabsList className="grid h-auto w-full grid-cols-4 border border-app-border bg-app-surface p-1">
              <TabsTrigger value="scanner" className="flex flex-col items-center gap-0.5 rounded-md py-2 text-[10px] text-app-muted transition-colors data-[state=active]:bg-app-card data-[state=active]:text-app-accent data-[state=active]:shadow-none">
                <Camera className="h-4 w-4" />
                Scanner
              </TabsTrigger>
              <TabsTrigger value="manual" className="flex flex-col items-center gap-0.5 rounded-md py-2 text-[10px] text-app-muted transition-colors data-[state=active]:bg-app-card data-[state=active]:text-app-accent data-[state=active]:shadow-none">
                <Keyboard className="h-4 w-4" />
                Manual
              </TabsTrigger>
              <TabsTrigger value="generate" className="flex flex-col items-center gap-0.5 rounded-md py-2 text-[10px] text-app-muted transition-colors data-[state=active]:bg-app-card data-[state=active]:text-app-accent data-[state=active]:shadow-none">
                <Zap className="h-4 w-4" />
                Generate
              </TabsTrigger>
              <TabsTrigger value="records" className="flex flex-col items-center gap-0.5 rounded-md py-2 text-[10px] text-app-muted transition-colors data-[state=active]:bg-app-card data-[state=active]:text-app-accent data-[state=active]:shadow-none">
                <Database className="h-4 w-4" />
                Records
              </TabsTrigger>
            </TabsList>

            <TabsContent value="scanner" className="mt-0">
              <ScannerTab onConnStatusChange={handleConnStatusChange} onSwitchToManual={() => setActiveTab('manual')} />
            </TabsContent>
            <TabsContent value="manual" className="mt-0">
              <ManualTab onConnStatusChange={handleConnStatusChange} />
            </TabsContent>
            <TabsContent value="generate" className="mt-0">
              <GenerateTab onConnStatusChange={handleConnStatusChange} />
            </TabsContent>
            <TabsContent value="records" className="mt-0">
              <RecordsTab onConnStatusChange={handleConnStatusChange} />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
