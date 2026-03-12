import React from 'react';
import type { AuthStep } from '../types/auth.js';

interface StatusIndicatorProps {
  step: AuthStep;
}

const STEP_CONFIG: Record<AuthStep, { icon: string; label: string; color: string }> = {
  idle: { icon: '🔑', label: 'Ready', color: 'text-slate-400' },
  requesting: { icon: '⏳', label: 'Requesting options…', color: 'text-blue-400' },
  authenticating: { icon: '👆', label: 'Waiting for biometric…', color: 'text-yellow-400' },
  verifying: { icon: '🔄', label: 'Verifying with server…', color: 'text-blue-400' },
  success: { icon: '✅', label: 'Success!', color: 'text-green-400' },
  error: { icon: '❌', label: 'Failed', color: 'text-red-400' },
};

export function StatusIndicator({ step }: StatusIndicatorProps) {
  const { icon, label, color } = STEP_CONFIG[step];
  const isAnimating = step === 'requesting' || step === 'verifying';

  return (
    <div className={`flex items-center gap-2 text-sm ${color}`}>
      <span
        className={`text-lg ${isAnimating ? 'animate-spin' : ''}`}
        style={isAnimating ? { display: 'inline-block' } : {}}
      >
        {icon}
      </span>
      <span>{label}</span>
    </div>
  );
}
