import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { startRegistration, startAuthentication } from '@simplewebauthn/browser';
import type { User, CredentialInfo, AuthStep } from '../types/auth.js';
import * as api from '../api/webauthn.js';

interface AuthContextValue {
  user: User | null;
  credentials: CredentialInfo[];
  loading: boolean;
  step: AuthStep;
  error: string | null;
  register: (username: string) => Promise<void>;
  login: (username: string) => Promise<void>;
  logout: () => Promise<void>;
  removeCredential: (id: string) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [credentials, setCredentials] = useState<CredentialInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<AuthStep>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getMe().then((result) => {
      if (result.ok) {
        setUser(result.data.user);
        setCredentials(result.data.credentials);
      }
      setLoading(false);
    });
  }, []);

  const register = useCallback(async (username: string) => {
    setStep('requesting');
    setError(null);

    try {
      const optionsResult = await api.getRegistrationOptions(username);
      if (!optionsResult.ok) {
        throw new Error(optionsResult.error);
      }

      setStep('authenticating');

      const attResp = await startRegistration({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        optionsJSON: optionsResult.data as any,
      });

      setStep('verifying');

      const verifyResult = await api.verifyRegistration(attResp);
      if (!verifyResult.ok) {
        throw new Error(verifyResult.error);
      }

      if (!verifyResult.data.verified) {
        throw new Error('Registration failed. Please try again.');
      }

      // Refresh user state
      const meResult = await api.getMe();
      if (meResult.ok) {
        setUser(meResult.data.user);
        setCredentials(meResult.data.credentials);
      }

      setStep('success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      setError(message);
      setStep('error');
    }
  }, []);

  const login = useCallback(async (username: string) => {
    setStep('requesting');
    setError(null);

    try {
      const optionsResult = await api.getAuthenticationOptions(username);
      if (!optionsResult.ok) {
        throw new Error(optionsResult.error);
      }

      setStep('authenticating');

      const assertResp = await startAuthentication({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        optionsJSON: optionsResult.data as any,
      });

      setStep('verifying');

      const verifyResult = await api.verifyAuthentication(assertResp);
      if (!verifyResult.ok) {
        throw new Error(verifyResult.error);
      }

      if (!verifyResult.data.verified) {
        throw new Error('Authentication failed. Please try again.');
      }

      // Refresh user state
      const meResult = await api.getMe();
      if (meResult.ok) {
        setUser(meResult.data.user);
        setCredentials(meResult.data.credentials);
      }

      setStep('success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
      setStep('error');
    }
  }, []);

  const logoutUser = useCallback(async () => {
    await api.logout();
    setUser(null);
    setCredentials([]);
    setStep('idle');
    setError(null);
  }, []);

  const removeCredential = useCallback(async (id: string) => {
    const result = await api.deleteCredential(id);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCredentials((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    setStep('idle');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        credentials,
        loading,
        step,
        error,
        register,
        login,
        logout: logoutUser,
        removeCredential,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
