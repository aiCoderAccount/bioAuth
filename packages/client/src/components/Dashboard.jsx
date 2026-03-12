import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { CredentialList } from './CredentialList.jsx';

export function Dashboard() {
  const { user, credentials, logout, removeCredential, error, clearError } = useAuth();

  if (!user) return null;

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 shadow-2xl">
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">🏠</div>
        <h2 className="text-xl font-bold text-white">Dashboard</h2>
        <p className="text-slate-400 mt-1">
          Welcome, <span className="text-blue-300 font-semibold">{user.username}</span>
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-950/50 border border-red-800 rounded-lg flex items-start justify-between">
          <p className="text-sm text-red-300">{error}</p>
          <button onClick={clearError} className="ml-2 text-red-400 hover:text-red-200 text-xs">
            ✕
          </button>
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
          <span>🔑</span>
          Registered Passkeys ({credentials.length})
        </h3>
        <CredentialList credentials={credentials} onDelete={removeCredential} />
      </div>

      <div className="pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
          <span>Account created: {new Date(user.createdAt).toLocaleDateString()}</span>
          <span>ID: {user.id.slice(0, 8)}…</span>
        </div>
        <button
          onClick={logout}
          className="w-full py-2.5 px-4 border border-slate-700 hover:border-red-700 hover:text-red-400 text-slate-300 font-medium rounded-lg transition-colors duration-200"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
