import React from 'react';
import type { AuthStep } from '../types/auth.js';

interface FlowDiagramProps {
  step: AuthStep;
  mode: 'register' | 'login';
}

interface FlowStep {
  id: string;
  label: string;
  activeOn: AuthStep[];
}

const REGISTER_STEPS: FlowStep[] = [
  { id: '1', label: '1. Client requests options', activeOn: ['requesting'] },
  { id: '2', label: '2. Server sends challenge', activeOn: ['requesting'] },
  { id: '3', label: '3. Browser prompts biometric', activeOn: ['authenticating'] },
  { id: '4', label: '4. Client sends attestation', activeOn: ['verifying'] },
  { id: '5', label: '5. Server verifies & stores key', activeOn: ['verifying', 'success'] },
];

const LOGIN_STEPS: FlowStep[] = [
  { id: '1', label: '1. Client requests challenge', activeOn: ['requesting'] },
  { id: '2', label: '2. Server sends challenge', activeOn: ['requesting'] },
  { id: '3', label: '3. Browser prompts biometric', activeOn: ['authenticating'] },
  { id: '4', label: '4. Client sends assertion', activeOn: ['verifying'] },
  { id: '5', label: '5. Server verifies signature', activeOn: ['verifying', 'success'] },
];

export function FlowDiagram({ step, mode }: FlowDiagramProps) {
  const steps = mode === 'register' ? REGISTER_STEPS : LOGIN_STEPS;

  if (step === 'idle' || step === 'error') return null;

  return (
    <div className="mt-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
      <p className="text-xs font-medium text-slate-400 mb-3 uppercase tracking-wide">
        WebAuthn Flow
      </p>
      <ol className="space-y-2">
        {steps.map((s) => {
          const isActive = s.activeOn.includes(step);
          const activeSteps: AuthStep[] = ['requesting', 'authenticating', 'verifying'];
          const isDone =
            step === 'success' ||
            (activeSteps.includes(step) &&
              steps.findIndex((x) => x.id === s.id) <
                steps.findIndex((x) => x.activeOn.includes(step)));

          return (
            <li
              key={s.id}
              className={`text-xs flex items-center gap-2 transition-colors duration-300 ${
                isActive
                  ? 'text-blue-300 font-medium'
                  : isDone
                  ? 'text-green-400'
                  : 'text-slate-500'
              }`}
            >
              <span>{isDone ? '✓' : isActive ? '▶' : '○'}</span>
              {s.label}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
