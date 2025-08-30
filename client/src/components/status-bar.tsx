import { Signal, Wifi, Battery } from "lucide-react";

export function StatusBar() {
  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: false
  });

  return (
    <div className="bg-primary text-primary-foreground px-4 py-2 flex justify-between items-center text-sm font-medium" data-testid="status-bar">
      <span data-testid="text-current-time">{currentTime}</span>
      <div className="flex items-center space-x-2">
        <Signal className="w-3 h-3" data-testid="icon-signal" />
        <Wifi className="w-3 h-3" data-testid="icon-wifi" />
        <span className="text-xs" data-testid="text-battery-level">89%</span>
        <Battery className="w-3 h-3" data-testid="icon-battery" />
      </div>
    </div>
  );
}
