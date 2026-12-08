import { useState, useEffect, useCallback } from 'react';
import {
  supabase,
  signInWithSupabase,
  signUpWithSupabase,
  signOutSupabase,
  getProfile,
  getTracker,
} from '../lib/supabase/client';
import { formatPublicUsername } from '../lib/auth/zero-pii-auth';

const GUEST_USER = {
  id: 'guest',
  username: 'guest',
  name: 'Khách (Chưa đăng nhập)',
  role: 'FREE',
  status: 'ACTIVE',
  createdAt: '2026-12-08',
  isGuest: true,
};

const DEFAULT_TRACKER = {
  streak: 0,
  xp: 0,
  completedLessons: [],
  quizzesCompletedToday: 0,
};

/**
 * useGlobalAuth Hook (Zero-PII Edition)
 * Provides shared real-time user authentication, Supabase profile sync,
 * learning tracker (Streak, XP), and modal controls without exposing real or synthetic emails.
 */
export default function useGlobalAuth() {
  const [currentUser, setCurrentUser] = useState(GUEST_USER);
  const [activeAuthToken, setActiveAuthToken] = useState(null);
  const [userTracker, setUserTracker] = useState(DEFAULT_TRACKER);
  const [savedMistakesCount, setSavedMistakesCount] = useState(0);
  const [savedVocabCount, setSavedVocabCount] = useState(0);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        setActiveAuthToken(session.access_token || null);

        const profile = await getProfile(session.user.id).catch(() => null);
        const publicUsername = formatPublicUsername({
          username: profile?.username || session.user.user_metadata?.username,
          name: profile?.name,
          email: session.user.email,
        });

        const loadedUser = {
          id: session.user.id,
          username: publicUsername,
          name: publicUsername,
          role: profile?.role || 'FREE',
          status: profile?.status || 'ACTIVE',
          isVip: Boolean(profile?.is_vip || profile?.role === 'VIP' || profile?.role === 'ADMIN'),
          vipExpiresAt: profile?.vip_expires_at || null,
          createdAt: profile?.created_at || session.user.created_at || '2026-12-08',
          isGuest: false,
        };

        setCurrentUser(loadedUser);
        if (typeof window !== 'undefined') {
          localStorage.setItem('grammar_active_user_id', session.user.id);
          localStorage.setItem('ge_user_role', loadedUser.role);
        }

        const tracker = await getTracker(session.user.id).catch(() => null);
        if (tracker) {
          setUserTracker(tracker);
        } else if (typeof window !== 'undefined') {
          try {
            const localTrk = JSON.parse(localStorage.getItem(`grammar_tracker_${session.user.id}`) || 'null');
            if (localTrk) setUserTracker(localTrk);
          } catch (e) {}
        }
      } else {
        setCurrentUser(GUEST_USER);
        setActiveAuthToken(null);
        if (typeof window !== 'undefined') {
          const storedUserId = localStorage.getItem('grammar_active_user_id') || 'guest';
          try {
            const localTrk =
              JSON.parse(localStorage.getItem(`grammar_tracker_${storedUserId}`) || 'null') ||
              JSON.parse(localStorage.getItem('grammar_tracker_guest') || 'null');
            if (localTrk) setUserTracker(localTrk);
          } catch (e) {}
        }
      }
    } catch (err) {
      console.warn('[useGlobalAuth] Error resolving session:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'TOKEN_REFRESHED') {
        refreshUser();
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(GUEST_USER);
        setActiveAuthToken(null);
        setUserTracker(DEFAULT_TRACKER);
        if (typeof window !== 'undefined') {
          localStorage.setItem('grammar_active_user_id', 'guest');
          localStorage.setItem('ge_user_role', 'FREE');
        }
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, [refreshUser]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const uid = currentUser?.id || 'guest';
      const mistakes = JSON.parse(localStorage.getItem(`grammar_mistakes_${uid}`) || '[]');
      const vocab = JSON.parse(localStorage.getItem(`grammar_vocab_${uid}`) || '[]');
      setSavedMistakesCount(Array.isArray(mistakes) ? mistakes.length : 0);
      setSavedVocabCount(Array.isArray(vocab) ? vocab.length : 0);
    } catch (e) {}
  }, [currentUser?.id]);

  const openAuthModal = useCallback(() => setIsAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), []);

  const handleLogin = async (username, password) => {
    try {
      const res = await signInWithSupabase(username, password);
      if (res?.user || res?.session || res?.success) {
        await refreshUser();
        closeAuthModal();
        return { success: true };
      }
      return { success: false, error: 'Sai biệt danh hoặc mật khẩu.' };
    } catch (err) {
      return { success: false, error: err?.message || 'Đăng nhập không thành công.' };
    }
  };

  const handleSignUp = async (username, password) => {
    try {
      const res = await signUpWithSupabase(username, password);
      if (res?.user || res?.session || res?.success) {
        await refreshUser();
        // Keep modal open when recoveryCode is returned so user can save it once
        if (!res?.recoveryCode) {
          closeAuthModal();
        }
        return {
          success: true,
          username: res?.username || username,
          recoveryCode: res?.recoveryCode || null,
        };
      }
      return { success: false, error: 'Đăng ký không thành công.' };
    } catch (err) {
      return { success: false, error: err?.message || 'Đăng ký không thành công.' };
    }
  };

  const handleLogout = async () => {
    await signOutSupabase().catch(() => {});
    setCurrentUser(GUEST_USER);
    setActiveAuthToken(null);
    setUserTracker(DEFAULT_TRACKER);
    closeAuthModal();
  };

  return {
    currentUser,
    activeAuthToken,
    userTracker,
    savedMistakesCount,
    savedVocabCount,
    isAuthModalOpen,
    openAuthModal,
    closeAuthModal,
    handleLogin,
    handleSignUp,
    handleLogout,
    refreshUser,
    isLoading,
    syncState: { status: 'synced', pendingCount: 0 },
  };
}
