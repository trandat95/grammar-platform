import { supabase } from "../lib/supabase/client";
import { toInternalAuthEmail, validateUsername } from "../lib/auth/zero-pii-auth";

export const AuthService = {
  async getActiveSession() {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();
      if (error) throw error;
      return session;
    } catch (e) {
      console.warn("Could not get active session:", e.message);
      return null;
    }
  },

  async signIn(usernameOrIdentifier, password) {
    const internalEmail = toInternalAuthEmail(usernameOrIdentifier);
    if (!internalEmail) {
      throw new Error("Vui lòng nhập Biệt danh (Username) và mật khẩu.");
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: internalEmail,
      password,
    });
    if (error) throw error;
    return { ...data, success: true };
  },

  async signUp(username, password) {
    const check = validateUsername(username);
    if (!check.valid) {
      throw new Error(check.error);
    }

    const trialAlreadyClaimedOnDevice =
      typeof window !== "undefined" && localStorage.getItem("gp_device_trial_claimed") === "1";

    const resp = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: check.username,
        password,
        trialAlreadyClaimedOnDevice,
      }),
    });
    const json = await resp.json().catch(() => ({}));

    if (!resp.ok || !json?.success) {
      throw new Error(json?.error || "Không thể đăng ký tài khoản lúc này.");
    }

    if (typeof window !== "undefined") {
      localStorage.setItem("gp_device_trial_claimed", "1");
    }

    const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
      email: toInternalAuthEmail(check.username),
      password,
    });
    if (signInErr) throw signInErr;

    return {
      ...signInData,
      success: true,
      username: json.username || check.username,
      recoveryCode: json.recoveryCode || null,
    };
  },

  async resetPasswordWithRecoveryCode(username, recoveryCode, newPassword) {
    const resp = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, recoveryCode, newPassword }),
    });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok || !json?.success) {
      throw new Error(json?.error || "Không thể đặt lại mật khẩu.");
    }
    return json;
  },

  async deleteMyAccount(authToken, confirmText) {
    const resp = await fetch("/api/auth/delete-account", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({ confirmText }),
    });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok || !json?.success) {
      throw new Error(json?.error || "Không thể xóa tài khoản lúc này.");
    }
    await supabase.auth.signOut().catch(() => {});
    return json;
  },

  async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return true;
    } catch (e) {
      console.warn("Sign out warning:", e.message);
      return false;
    }
  },

  async resetPasswordForEmail() {
    throw new Error("Hệ thống sử dụng Mã khôi phục (Recovery Code) thay vì email.");
  },

  async resendConfirmationEmail() {
    return true;
  },

  async updatePassword(newPassword) {
    const { data, error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    return data;
  },

  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback);
  },
};
