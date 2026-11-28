import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              type?: 'standard' | 'icon';
              text?: 'signin_with' | 'signup_with' | 'continue_with';
              shape?: 'rectangular' | 'pill' | 'circle';
              width?: number | string;
              logo_alignment?: 'left' | 'center';
            }
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    authModalMode,
    googleClientId,
    closeAuthModal,
    openAuthModal,
    loginWithGoogleCredential,
    loginWithGoogleDemo,
    loginWithEmail,
    signupWithEmail,
  } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfigHelp, setShowConfigHelp] = useState(false);

  const googleBtnContainerRef = useRef<HTMLDivElement>(null);

  // Initialize official Google Identity Services button if Client ID exists
  useEffect(() => {
    if (!isAuthModalOpen || !googleClientId) return;

    let isMounted = true;

    const tryInitGoogle = () => {
      if (!isMounted) return false;
      if (window.google?.accounts?.id && googleBtnContainerRef.current) {
        try {
          window.google.accounts.id.initialize({
            client_id: googleClientId,
            callback: async (response) => {
              if (response.credential) {
                const ok = await loginWithGoogleCredential(response.credential);
                if (!ok) {
                  setError('Google ilə giriş zamanı xəta baş verdi.');
                }
              }
            },
          });

          googleBtnContainerRef.current.innerHTML = '';
          window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
            theme: 'outline',
            size: 'large',
            text: authModalMode === 'signup' ? 'signup_with' : 'signin_with',
            shape: 'rectangular',
            width: 320,
          });
          return true;
        } catch (err) {
          console.warn('Google Identity button initialization error:', err);
        }
      }
      return false;
    };

    if (!tryInitGoogle()) {
      const interval = setInterval(() => {
        if (tryInitGoogle()) {
          clearInterval(interval);
        }
      }, 250);

      const timeout = setTimeout(() => {
        clearInterval(interval);
      }, 5000);

      return () => {
        isMounted = false;
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }

    return () => {
      isMounted = false;
    };
  }, [isAuthModalOpen, googleClientId, authModalMode, loginWithGoogleCredential]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isAuthModalOpen) {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (authModalMode === 'signup') {
        const res = await signupWithEmail(name, email, password);
        if (!res.success) {
          setError(res.error || 'Qeydiyyat zamanı xəta baş verdi.');
        }
      } else {
        const res = await loginWithEmail(email, password);
        if (!res.success) {
          setError(res.error || 'Daxil olarkən xəta baş verdi.');
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomGoogleClick = () => {
    if (googleClientId && window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      setShowConfigHelp(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="relative w-full max-w-md bg-[#FAF8F5] border border-stone-200 rounded-2xl shadow-2xl overflow-hidden text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with close button */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <div className="flex items-center gap-2">
            <span className="font-literary text-lg font-bold text-slate-900">
              Verba &amp; Verse
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100">
              Hesab
            </span>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Bağla"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-stone-200 px-6 gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => {
              setError(null);
              openAuthModal('signup');
            }}
            className={`pb-2.5 -mb-px transition-colors cursor-pointer ${
              authModalMode === 'signup'
                ? 'border-b-2 border-indigo-700 text-indigo-900 font-semibold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Qeydiyyatdan keç
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              openAuthModal('login');
            }}
            className={`pb-2.5 -mb-px transition-colors cursor-pointer ${
              authModalMode === 'login'
                ? 'border-b-2 border-indigo-700 text-indigo-900 font-semibold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Daxil ol
          </button>
        </div>

        <div className="p-6 pt-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Primary Action: Google Authentication */}
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Tək kliklə sürətli giriş
            </div>

            {googleClientId ? (
              <div className="flex flex-col items-center justify-center">
                <div ref={googleBtnContainerRef} className="min-h-[44px] flex justify-center w-full" />
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCustomGoogleClick}
                className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl shadow-sm font-semibold text-slate-700 hover:text-slate-900 text-sm transition-all cursor-pointer"
              >
                {/* Official Google G Logo */}
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12c0 2.03.45 3.84 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span>Google hesabı ilə {authModalMode === 'signup' ? 'qeydiyyat' : 'daxil ol'}</span>
              </button>
            )}

            {/* Google Config Info / Demo Helper */}
            {showConfigHelp && (
              <div className="mt-3 p-3.5 bg-amber-50/90 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-2.5">
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">Google Client ID əlavə edilməyib</span>
                    <span>
                      Canlı Google OAuth üçün <code>.env</code> faylına <code>VITE_GOOGLE_CLIENT_ID</code> əlavə edin.
                    </span>
                  </div>
                </div>

                <div className="pt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={loginWithGoogleDemo}
                    className="flex-1 py-1.5 px-3 bg-amber-700 hover:bg-amber-800 text-white rounded-lg font-medium text-xs transition-colors cursor-pointer text-center"
                  >
                    Demo Google Hesabı ilə Yoxla
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowConfigHelp(false)}
                    className="py-1.5 px-3 text-amber-800 hover:bg-amber-100 rounded-lg font-medium text-xs transition-colors cursor-pointer"
                  >
                    Bağla
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="h-px bg-stone-200 flex-1" />
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">və ya email ilə</span>
            <div className="h-px bg-stone-200 flex-1" />
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {authModalMode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Ad və Soyad
                </label>
                <input
                  type="text"
                  required
                  placeholder="Məs: Cavid Əliyev"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-all placeholder:text-slate-400"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email ünvanı
              </label>
              <input
                type="email"
                required
                placeholder="adiniz@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-all placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Şifrə
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-all placeholder:text-slate-400"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer shadow-sm"
            >
              {isSubmitting
                ? 'Gözləyin...'
                : authModalMode === 'signup'
                ? 'Hesab yarat'
                : 'Daxil ol'}
            </button>
          </form>

          {/* Quick Demo Login Option */}
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={loginWithGoogleDemo}
              className="text-xs text-indigo-700 hover:text-indigo-900 font-medium hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
              Sürətli sınaq üçün Google demo hesabı ilə daxil olun
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
