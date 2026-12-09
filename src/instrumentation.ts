export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && (
    process.env.FIREBASE_ADMIN_ENABLED === 'true' ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON
  )) {
    const { getFirebaseAdmin } = await import('./lib/firebase/admin');
    getFirebaseAdmin();
  }
}
