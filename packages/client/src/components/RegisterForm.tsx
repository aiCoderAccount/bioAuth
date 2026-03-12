import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { StatusIndicator } from './StatusIndicator.js';
import { FlowDiagram } from './FlowDiagram.js';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const { register, step, error, clearError } = useAuth();
  const [username, setUsername] = useState('');
  const [validationError, setValidationError] = useState('');

  const isLoading = step === 'requesting' || step === 'authenticating' || step === 'verifying';

  function validateUsername(value: string): string {
    if (value.length < 3) return 'Username must be at least 3 characters';
    if (value.length > 64) return 'Username must be at most 64 characters';
    if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Only letters, numbers, and underscores';
    return '';
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateUsername(username.trim());
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError('');
    clearError();
    await register(username.trim());
  }

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 shadow-2xl">
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">🔐</div>
        <h2 className="text-xl font-bold text-white">Create Account</h2>
        <p className="text-sm text-slate-400 mt-1">
          Register with a biometric passkey — no password needed
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reg-username" className="block text-sm font-medium text-slate-300 mb-1">
            Username
          </label>
          <input
            id="reg-username"
            type="text"
            autoComplete="username webauthn"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isLoading}
            placeholder="e.g. alice_demo"
            className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
          />
          {validationError && (
            <p className="mt-1 text-xs text-red-400">{validationError}</p>
          )}
        </div>

        {(error || step === 'error') && (
          <div className="p-3 bg-red-950/50 border border-red-800 rounded-lg">
            <p className="text-sm text-red-300">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || !username.trim()}
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <span className="animate-spin">⏳</span>
              Processing…
            </>
          ) : (
            <>
              <span>👆</span>
              Register with Biometric
            </>
          )}
        </button>

        {step !== 'idle' && (
          <div className="flex justify-center">
            <StatusIndicator step={step} />
          </div>
        )}

        <FlowDiagram step={step} mode="register" />
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{' '}
        <button
          onClick={onSwitchToLogin}
          className="text-blue-400 hover:text-blue-300 font-medium"
        >
          Sign in
        </button>
      </p>
    </div>
  );
}
