import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <span className="text-2xl">🔑</span>
          <div>
            <h1 className="text-lg font-semibold text-white">Biometric Login</h1>
            <p className="text-xs text-slate-400">Powered by WebAuthn + SimpleWebAuthn</p>
          </div>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">{children}</div>
      </main>
      <footer className="border-t border-slate-800 px-6 py-3 text-center text-xs text-slate-500">
        WebAuthn showcase — passkeys, fingerprints, Face ID &amp; Windows Hello
      </footer>
    </div>
  );
}
