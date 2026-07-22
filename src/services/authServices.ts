// src/services/firebaseAuth.ts
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User,
  type Unsubscribe,
} from 'firebase/auth';

import { auth } from '../dbConfig/firebase';

// ---------- Types ----------
export type AuthResult =
  | { ok: true; user: User }
  | { ok: false; code: string; message: string };

// ---------- Small helper to normalize errors ----------
const toAuthResultError = (err: unknown): AuthResult => {
  const anyErr = err as { code?: string; message?: string };
  const code = anyErr?.code ?? 'auth/unknown';
  const message = anyErr?.message ?? 'Something went wrong. Please try again.';
  return { ok: false, code, message };
};

// Maps Firebase auth error codes to messages we can safely show a user.
// The raw Firebase `message` ("Firebase: Error (auth/invalid-credential).")
// leaks internals and isn't friendly, so screens should use this instead.
export const authErrorMessage = (code: string): string => {
  switch (code) {
    case 'auth/invalid-email':
      return 'That email address doesn’t look right.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    default:
      return 'Something went wrong. Please try again.';
  }
};

// ---------- Sign In ----------
export const handleSignIn = async (
  email: string,
  password: string,
): Promise<AuthResult> => {
  try {
    const res = await signInWithEmailAndPassword(auth, email.trim(), password);
    return { ok: true, user: res.user };
  } catch (err) {
    return toAuthResultError(err);
  }
};

// ---------- Sign Up (optional displayName) ----------
export const handleSignUp = async (
  email: string,
  password: string,
  userName?: string,
): Promise<AuthResult> => {
  try {
    const res = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    );

    // Optional: set user's display name
    if (userName?.trim()) {
      await updateProfile(res.user, { displayName: userName.trim() });
    }

    return { ok: true, user: res.user };
  } catch (err) {
    console.log(err);

    return toAuthResultError(err);
  }
};

// ---------- Sign Out ----------
export const handleSignOut = async (): Promise<{ ok: true } | AuthResult> => {
  try {
    await signOut(auth);
    return { ok: true };
  } catch (err) {
    return toAuthResultError(err);
  }
};

// ---------- Current user ----------
export const getCurrentUser = (): User | null => auth.currentUser;

// ---------- Listener (use in Splash or app bootstrap) ----------
export const listenAuthState = (
  cb: (user: User | null) => void,
): Unsubscribe => {
  return onAuthStateChanged(auth, cb);
};
