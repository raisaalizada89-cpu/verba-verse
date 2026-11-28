import React, { createContext, useContext, useEffect, useState } from 'react';
import { AuthContextType, AuthModalMode, User } from '../types/auth';
import { decodeJwt, GoogleJwtPayload } from '../utils/jwt';

const AUTH_STORAGE_KEY = 'vv_auth_current_user';
const USERS_DB_STORAGE_KEY = 'vv_registered_users_db';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('signup');

  // Load Google Client ID from environment variable if configured
  const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Could not persist auth state:', e);
    }
  }, [user]);

  const openAuthModal = (mode: AuthModalMode = 'signup') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const loginWithGoogleCredential = async (credential: string): Promise<boolean> => {
    try {
      const payload = decodeJwt<GoogleJwtPayload>(credential);
      if (!payload || !payload.email) {
        console.error('Invalid Google JWT token');
        return false;
      }

      const googleUser: User = {
        id: `google_${payload.sub}`,
        name: payload.name || payload.email.split('@')[0],
        email: payload.email,
        picture: payload.picture,
        provider: 'google',
        createdAt: new Date().toISOString(),
      };

      setUser(googleUser);
      closeAuthModal();
      return true;
    } catch (err) {
      console.error('Error handling Google login:', err);
      return false;
    }
  };

  const loginWithGoogleDemo = () => {
    const demoUser: User = {
      id: `google_demo_${Date.now()}`,
      name: 'Google İstifadəçisi (Demo)',
      email: 'istifadeci@gmail.com',
      picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
      provider: 'google',
      createdAt: new Date().toISOString(),
    };
    setUser(demoUser);
    closeAuthModal();
  };

  const signupWithEmail = async (
    name: string,
    email: string,
    _password?: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!email || !email.includes('@')) {
      return { success: false, error: 'Düzgün email ünvanı daxil edin.' };
    }
    if (!name.trim()) {
      return { success: false, error: 'Zəhmət olmasa adınızı qeyd edin.' };
    }

    try {
      const existingRaw = localStorage.getItem(USERS_DB_STORAGE_KEY);
      const registeredUsers: User[] = existingRaw ? JSON.parse(existingRaw) : [];

      if (registeredUsers.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, error: 'Bu email artıq qeydiyyatdan keçib. Daxil olun.' };
      }

      const newUser: User = {
        id: `user_${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        provider: 'email',
        createdAt: new Date().toISOString(),
      };

      registeredUsers.push(newUser);
      localStorage.setItem(USERS_DB_STORAGE_KEY, JSON.stringify(registeredUsers));

      setUser(newUser);
      closeAuthModal();
      return { success: true };
    } catch (err) {
      return { success: false, error: 'Xəta baş verdi: ' + String(err) };
    }
  };

  const loginWithEmail = async (
    email: string,
    _password?: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!email || !email.includes('@')) {
      return { success: false, error: 'Düzgün email ünvanı daxil edin.' };
    }

    try {
      const existingRaw = localStorage.getItem(USERS_DB_STORAGE_KEY);
      const registeredUsers: User[] = existingRaw ? JSON.parse(existingRaw) : [];

      const matched = registeredUsers.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );

      if (matched) {
        setUser(matched);
        closeAuthModal();
        return { success: true };
      }

      // If not previously saved in local dummy DB, auto-create account for seamless UX
      const autoUser: User = {
        id: `user_${Date.now()}`,
        name: email.split('@')[0],
        email: email.trim().toLowerCase(),
        provider: 'email',
        createdAt: new Date().toISOString(),
      };
      registeredUsers.push(autoUser);
      localStorage.setItem(USERS_DB_STORAGE_KEY, JSON.stringify(registeredUsers));

      setUser(autoUser);
      closeAuthModal();
      return { success: true };
    } catch (err) {
      return { success: false, error: 'Daxil olarkən xəta: ' + String(err) };
    }
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAuthModalOpen,
        authModalMode,
        googleClientId,
        openAuthModal,
        closeAuthModal,
        loginWithGoogleCredential,
        loginWithGoogleDemo,
        loginWithEmail,
        signupWithEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
