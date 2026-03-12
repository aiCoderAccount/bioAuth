import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { StatusIndicator } from './StatusIndicator.js';
import { FlowDiagram } from './FlowDiagram.js';

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const { login, step, error, clearError } = useAuth();
  const [username, setUsername] = useState('');

  const isLoading = step === 'requesting' || step === 'authenticating' || step === 'verifying';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearError();
    await login(username.trim());
  }

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 shadow-2xl">
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">🔓</div>
        <h2 className="text-xl font-bold text-white">Welcome Back</h2>
        <p className="text-sm text-slate-400 mt-1">
          Sign in with your biometric passkey
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-username" className="block text-sm font-medium text-slate-300 mb-1">
            Username
          </label>
          <input
            id="login-username"
            type="text"
            autoComplete="username webauthn"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isLoading}
            placeholder="Enter your username"
            className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
          />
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
              <span>🔑</span>
              Login with Biometric
            </>
          )}
        </button>

        {step !== 'idle' && (
          <div className="flex justify-center">
            <StatusIndicator step={step} />
          </div>
        )}

        <FlowDiagram step={step} mode="login" />
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Don&apos;t have an account?{' '}
        <button
          onClick={onSwitchToRegister}
          className="text-blue-400 hover:text-blue-300 font-medium"
        >
          Register
        </button>
      </p>
    </div>
  );
}
