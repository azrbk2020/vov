import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-40 flex items-center gap-2 rounded-lg border border-[#B48A3E] bg-[#14213D] px-3.5 py-2 text-xs font-medium text-[#F7F5F0] shadow-md"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#D4AF63] shrink-0" />
      <span>Автономный режим — данные сохраняются локально</span>
    </div>
  );
};
