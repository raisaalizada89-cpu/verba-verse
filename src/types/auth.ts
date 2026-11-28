export interface User {
  id: string;
  name: string;
  email: string;
  picture?: string;
  provider: 'google' | 'email' | 'guest';
  createdAt: string;
}

export type AuthModalMode = 'login' | 'signup';

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  authModalMode: AuthModalMode;
  googleClientId: string;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  loginWithGoogleCredential: (credential: string) => Promise<boolean>;
  loginWithGoogleDemo: () => void;
  loginWithEmail: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  signupWithEmail: (name: string, email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}
