import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Loader2, LogOut, Mail, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  formatAuthError,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '../lib/firebase';

interface AuthModalProps {
  open: boolean;
  reason: 'manual' | 'gate';
  user: User | null;
  isDemoUser: boolean;
  guestRunsUsed: number;
  guestRunLimit: number;
  savedCount: number;
  onClose: () => void;
  onContinueAsGuest: () => void;
  onContinueAsDemo: () => void;
  onOpenShelf: () => void;
  onLogout: () => Promise<void>;
}

export function AuthModal({
  open,
  reason,
  user,
  isDemoUser,
  guestRunsUsed,
  guestRunLimit,
  savedCount,
  onClose,
  onContinueAsGuest,
  onContinueAsDemo,
  onOpenShelf,
  onLogout,
}: AuthModalProps) {
  const prefersReduced = useReducedMotion() ?? false;
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'google' | 'email' | 'logout' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const remainingGuestRuns = Math.max(0, guestRunLimit - guestRunsUsed);

  useEffect(() => {
    if (!open) {
      setError(null);
      setBusy(null);
      setPassword('');
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handleGoogle = async () => {
    setError(null);
    setBusy('google');
    try {
      await signInWithGoogle();
      onClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(null);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    setError(null);
    setBusy('email');
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password);
      }
      onClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(null);
    }
  };

  const handleLogoutClick = async () => {
    setError(null);
    setBusy('logout');
    try {
      await onLogout();
      onClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(null);
    }
  };

  const isSignedIn = Boolean(user || isDemoUser);
  const displayName = user?.displayName || (isDemoUser ? 'Demo Learner' : 'D0XA Learner');
  const displayEmail = user?.email || (isDemoUser ? 'demo@d0xaai.in' : '');
  const userInitial = (displayName || displayEmail || 'D')
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isSignedIn ? 'Account settings' : 'Sign in to D0XA'}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden"
        >
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close sign in dialog"
            onClick={onClose}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 bg-[#0F1115]/35 backdrop-blur-[3px] cursor-pointer"
          />

          {/* Modal surface */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[400px] overflow-hidden rounded-[22px] border border-[#0F1115]/[0.09] bg-white p-6 shadow-[0_28px_72px_-24px_rgba(15,17,21,0.3)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#246BFD]">
                  {reason === 'gate' && !isSignedIn ? 'Guest limit reached' : 'D0XA Account'}
                </p>
                <h2 className="mt-1 font-display text-[20px] font-semibold tracking-[-0.02em] text-[#0F1115]">
                  {isSignedIn
                    ? 'Signed in'
                    : reason === 'gate'
                      ? 'Sign in to keep running'
                      : 'Log in to D0XA'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F1115] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isSignedIn ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-3 rounded-[14px] border border-[#0F1115]/[0.08] bg-[#F8FAFC] p-3.5">
                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#246BFD] font-display text-[15px] font-semibold text-white">
                      {userInitial}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-[#0F1115]">
                      {displayName}
                    </p>
                    <p className="truncate text-[12px] text-[#64748B]">{displayEmail}</p>
                  </div>
                </div>

                <p className="text-[12.5px] leading-[1.55] text-[#64748B]">
                  Your account unlocks unlimited workflow runs. Logging out returns to the 2-run guest counter while keeping all {savedCount} saved sheets safely in this browser.
                </p>

                {error && (
                  <p role="alert" className="rounded-[10px] border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-800">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenShelf();
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#0F1115]/[0.1] bg-white px-4 text-[13px] font-medium text-[#334155] hover:border-[#0F1115]/20 hover:text-[#0F1115] cursor-pointer whitespace-nowrap"
                  >
                    <Bookmark className="h-3.5 w-3.5 text-[#246BFD]" />
                    <span>Saved Sheets</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={handleLogoutClick}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#0F1115] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-rose-600 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    {busy === 'logout' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <LogOut className="h-3.5 w-3.5" />
                    )}
                    <span>Log out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-[13px] leading-[1.55] text-[#64748B]">
                  {reason === 'gate'
                    ? `You've used ${guestRunsUsed} of ${guestRunLimit} free guest runs. Sign in with Google or email to keep generating. Your ${savedCount} saved sheets stay safe in this browser.`
                    : `Sign in for unlimited study sheets and quizzes, or continue as a guest (${remainingGuestRuns} of ${guestRunLimit} free runs left).`}
                </p>

                {/* Google Sign-In */}
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={handleGoogle}
                  className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-[#0F1115]/[0.12] bg-white px-4 text-[13.5px] font-semibold text-[#0F1115] transition-colors hover:border-[#246BFD]/45 hover:bg-[#F8FAFF] disabled:opacity-55 cursor-pointer"
                >
                  {busy === 'google' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#246BFD]" />
                  ) : (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                  )}
                  <span>Continue with Google</span>
                </button>

                <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#94A3B8]">
                  <span className="h-px flex-1 bg-[#0F1115]/[0.08]" />
                  <span>or email</span>
                  <span className="h-px flex-1 bg-[#0F1115]/[0.08]" />
                </div>

                {/* Email / Password Form */}
                <form onSubmit={handleEmailSubmit} className="space-y-2.5">
                  <div>
                    <label htmlFor="doxa-auth-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="doxa-auth-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-10 w-full rounded-[12px] border border-[#0F1115]/[0.1] bg-[#F8FAFC] px-3.5 text-[13.5px] text-[#0F1115] placeholder:text-[#94A3B8] focus:border-[#246BFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#246BFD]/15"
                    />
                  </div>
                  <div>
                    <label htmlFor="doxa-auth-password" className="sr-only">
                      Password
                    </label>
                    <input
                      id="doxa-auth-password"
                      type="password"
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'signin' ? 'Password' : 'Create password (6+ chars)'}
                      className="h-10 w-full rounded-[12px] border border-[#0F1115]/[0.1] bg-[#F8FAFC] px-3.5 text-[13.5px] text-[#0F1115] placeholder:text-[#94A3B8] focus:border-[#246BFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#246BFD]/15"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-[10px] border border-rose-200 bg-rose-50/90 px-3 py-2 text-[12px] leading-[1.45] text-rose-800"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy !== null}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#246BFD] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1D5AE0] disabled:opacity-55 cursor-pointer"
                  >
                    {busy === 'email' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Mail className="h-3.5 w-3.5" />
                    )}
                    <span>{mode === 'signin' ? 'Sign in with Email' : 'Create account'}</span>
                  </button>
                </form>

                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => {
                    onContinueAsDemo();
                    onClose();
                  }}
                  className="flex h-10 w-full items-center justify-center rounded-full border border-[#0F1115]/[0.12] bg-[#F8FAFC] px-4 text-[13px] font-semibold text-[#0F1115] transition-colors hover:border-[#246BFD]/40 hover:bg-[#EFF6FF] hover:text-[#1E3A8A] disabled:opacity-55 cursor-pointer"
                >
                  Continue as demo user
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12px]">
                  <button
                    type="button"
                    onClick={() => {
                      setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                      setError(null);
                    }}
                    className="font-medium text-[#246BFD] underline-offset-4 hover:underline cursor-pointer"
                  >
                    {mode === 'signin' ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
                  </button>

                  {remainingGuestRuns > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        onContinueAsGuest();
                        onClose();
                      }}
                      className="font-medium text-[#475569] underline-offset-4 hover:text-[#0F1115] hover:underline cursor-pointer"
                    >
                      Continue as guest ({remainingGuestRuns} left)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenShelf();
                      }}
                      className="inline-flex items-center gap-1 font-medium text-[#475569] underline-offset-4 hover:text-[#0F1115] hover:underline cursor-pointer"
                    >
                      <Bookmark className="h-3 w-3 text-[#246BFD]" />
                      <span>View Saved Sheets</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
