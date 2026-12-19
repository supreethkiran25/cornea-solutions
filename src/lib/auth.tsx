import React, { createContext, useContext, useState } from 'react';

export type AuthStatus =
  | 'initializing'
  | 'owner_setup_required'
  | 'unauthenticated'
  | 'password_change_required'
  | 'authenticated'
  | 'suspended'
  | 'session_expired';

export interface AuthSession {
  accountId: string;
  displayName: string;
  roleId: string;
  roleName: string;
  isDemo: boolean;
}

interface AuthContextValue {
  status: AuthStatus;
  session: AuthSession | null;
  setStatus: (status: AuthStatus) => void;
  signInLocalDemo: (session: AuthSession) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Default to authenticated owner session in single-user Local Mode
  // so existing local workflows remain usable until Supabase Auth is configured.
  const [status, setStatus] = useState<AuthStatus>('authenticated');
  const [session, setSession] = useState<AuthSession | null>({
    accountId: 'owner_ravichandra',
    displayName: 'Ravichandra',
    roleId: 'role_super_admin',
    roleName: 'Super Admin',
    isDemo: false,
  });

  const signInLocalDemo = (nextSession: AuthSession) => {
    setSession(nextSession);
    setStatus('authenticated');
  };

  const signOut = () => {
    setSession(null);
    setStatus('unauthenticated');
  };

  return (
    <AuthContext.Provider value={{ status, session, setStatus, signInLocalDemo, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
