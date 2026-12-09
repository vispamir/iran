import 'server-only';
import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

/** Only call in the Node.js runtime. Credentials never enter the client bundle. */
export function getFirebaseAdmin() {
  const existing = getApps().find(app => app.name === 'iran-unfolded-server');
  if (existing) return existing;
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  return initializeApp({
    credential: serviceAccount ? cert(JSON.parse(serviceAccount)) : applicationDefault(),
    projectId: process.env.FIREBASE_PROJECT_ID || 'iran-unfolded',
  }, 'iran-unfolded-server');
}

export const getServerAuth = () => getAuth(getFirebaseAdmin());
export const getServerFirestore = () => getFirestore(getFirebaseAdmin());
