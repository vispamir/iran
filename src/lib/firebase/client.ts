'use client';

import { getApp, getApps, initializeApp } from 'firebase/app';
import { initializeAnalytics, isSupported, logEvent } from 'firebase/analytics';

// Firebase web configuration identifies the public app; Admin credentials stay on the server.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: 'iran-unfolded.firebaseapp.com',
  projectId: 'iran-unfolded',
  storageBucket: 'iran-unfolded.firebasestorage.app',
  messagingSenderId: '157983018986',
  appId: '1:157983018986:web:8595b90c871abeae332c93',
  measurementId: 'G-KQ825MNM45',
};

let analyticsPromise: ReturnType<typeof loadAnalytics> | undefined;
async function loadAnalytics() {
  if (typeof window === 'undefined' || !(await isSupported())) return null;
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return initializeAnalytics(app, { config: { send_page_view: false } });
}

export function getBrowserAnalytics() {
  return analyticsPromise ??= loadAnalytics().catch(() => null);
}

export { logEvent };
