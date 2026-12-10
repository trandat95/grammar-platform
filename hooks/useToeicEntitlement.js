import { useState, useEffect, useCallback } from 'react';
import {
  hasVipPrivilege,
  getMilestoneAccess,
  checkToeicEntitlement,
  TOEIC_FEATURE_KEYS,
  FREE_TIER_LIMITS
} from '../lib/toeic/subscription/toeic-entitlement';
import { supabase } from '../lib/supabase/client';

export function useToeicEntitlement() {
  const [role, setRole] = useState('FREE');
  const [hasVipAccess, setHasVipAccess] = useState(false);
  const [userId, setUserId] = useState('guest_user');
  const [isLoading, setIsLoading] = useState(true);
  const [paywallState, setPaywallState] = useState({
    isOpen: false,
    triggerId: null,
    context: null
  });

  // Resolve authoritative user entitlement from server (/api/monetization/overview) — zero trust on localStorage
  useEffect(() => {
    let isMounted = true;

    async function syncFromSession(session) {
      if (!session?.user) {
        if (isMounted) {
          setUserId('guest_user');
          setRole('FREE');
          setHasVipAccess(false);
        }
        return;
      }

      if (isMounted) setUserId(session.user.id);

      try {
        if (session.access_token) {
          const res = await fetch(
            `/api/monetization/overview?user_id=${encodeURIComponent(session.user.id)}`,
            { headers: { Authorization: `Bearer ${session.access_token}` } }
          );
          if (res.ok) {
            const json = await res.json().catch(() => null);
            const ent = json?.entitlement;
            if (ent && isMounted) {
              const effRole = ent.effectiveRole || 'FREE';
              setRole(effRole);
              setHasVipAccess(Boolean(ent.hasVipAccess || hasVipPrivilege(effRole)));
              return;
            }
          }
        }

        // Fallback to Supabase profile table if overview endpoint unavailable
        const { data: profile } = await supabase
          .from('profiles')
          .select('role, status')
          .eq('id', session.user.id)
          .maybeSingle();

        if (isMounted) {
          const profRole = profile?.status === 'ACTIVE' ? (profile.role || 'FREE') : 'FREE';
          setRole(profRole);
          setHasVipAccess(hasVipPrivilege(profRole));
        }
      } catch (err) {
        console.warn('[useToeicEntitlement] Error syncing entitlement:', err);
      }
    }

    async function loadRole() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        await syncFromSession(session);
      } catch (err) {
        console.warn('[useToeicEntitlement] Error loading session:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadRole();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      await syncFromSession(session);
    });

    const handleTrialRefresh = () => {
      loadRole();
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('gp:entitlement-refresh', handleTrialRefresh);
    }

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
      if (typeof window !== 'undefined') {
        window.removeEventListener('gp:entitlement-refresh', handleTrialRefresh);
      }
    };
  }, []);

  const isVip = Boolean(hasVipAccess || hasVipPrivilege(role));
  const effectiveGateRole = isVip ? 'VIP' : role;

  const canAccessMilestone = useCallback((milestoneId) => {
    return getMilestoneAccess(milestoneId, effectiveGateRole);
  }, [effectiveGateRole]);

  const checkFeature = useCallback((featureKey, usageCount = 0) => {
    return checkToeicEntitlement(featureKey, { role: effectiveGateRole, usageCount });
  }, [effectiveGateRole]);

  const openPaywall = useCallback((triggerId = 'MANUAL_UPGRADE', context = {}) => {
    setPaywallState({
      isOpen: true,
      triggerId,
      context
    });
  }, []);

  const closePaywall = useCallback(() => {
    setPaywallState({
      isOpen: false,
      triggerId: null,
      context: null
    });
  }, []);

  return {
    role,
    userId,
    isVip,
    hasVipAccess: isVip,
    isLoading,
    canAccessMilestone,
    checkFeature,
    openPaywall,
    closePaywall,
    paywallState,
    isPaywallOpen: paywallState.isOpen,
    activeTriggerId: paywallState.triggerId,
    paywallTrigger: paywallState.triggerId,
    paywallContext: paywallState.context,
    FREE_TIER_LIMITS,
    TOEIC_FEATURE_KEYS
  };
}

export default useToeicEntitlement;
