import React from 'react';
import type { CredentialInfo } from '../types/auth.js';

interface CredentialListProps {
  credentials: CredentialInfo[];
  onDelete: (id: string) => void;
}

const TRANSPORT_ICONS: Record<string, string> = {
  usb: '🔌',
  nfc: '📡',
  ble: '📶',
  internal: '💻',
  hybrid: '📱',
};

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function CredentialList({ credentials, onDelete }: CredentialListProps) {
  if (credentials.length === 0) {
    return (
      <p className="text-sm text-slate-500 text-center py-4">No credentials registered.</p>
    );
  }

  return (
    <ul className="space-y-3">
      {credentials.map((cred) => (
        <li
          key={cred.id}
          className="flex items-start justify-between p-3 bg-slate-800/60 rounded-lg border border-slate-700"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-mono text-slate-300 truncate max-w-[180px]">
                {cred.id.slice(0, 16)}…
              </span>
              {cred.backedUp && (
                <span className="text-xs bg-green-900/50 text-green-300 px-1.5 py-0.5 rounded">
                  synced
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{cred.deviceType}</span>
              {cred.transports.map((t) => (
                <span key={t} title={t}>
                  {TRANSPORT_ICONS[t] ?? t}
                </span>
              ))}
              <span>Added {formatDate(cred.createdAt)}</span>
            </div>
          </div>
          {credentials.length > 1 && (
            <button
              onClick={() => onDelete(cred.id)}
              className="ml-3 text-slate-500 hover:text-red-400 transition-colors text-sm shrink-0"
              title="Remove credential"
            >
              ✕
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
