import React from 'react';
import { XCircle, CheckCircle, AlertTriangle, Info } from 'lucide-react';

export function Alert({ type = 'info', message, onClose }) {
  const styles = {
    error: 'bg-red-50 border-red-200 text-red-800',
    success: 'bg-green-50 border-green-200 text-green-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  };
  
  const icons = {
    error: XCircle,
    success: CheckCircle,
    warning: AlertTriangle,
    info: Info
  };
  
  const Icon = icons[type];
  
  return (
    <div className={`rounded-lg border p-4 ${styles[type]} flex items-start gap-3`}>
      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
      <div className="flex-1">{message}</div>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 hover:opacity-70"
        >
          <XCircle className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
