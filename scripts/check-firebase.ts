import { existsSync } from 'node:fs';
import { getFirebaseAdmin } from '../src/lib/firebase/admin';

async function main() {
  if (existsSync('.env.local')) process.loadEnvFile('.env.local');
  const app = getFirebaseAdmin();
  const token = await app.options.credential!.getAccessToken();
  const response = await fetch(`https://firebase.googleapis.com/v1beta1/projects/${app.options.projectId}/webApps`, {
    headers: { Authorization: `Bearer ${token.access_token}` },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Firebase Management API returned ${response.status}`);
  const result = await response.json();
  console.log(`Firebase server connection verified: ${app.options.projectId}; ${result.apps?.length ?? 0} web app(s).`);
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : 'Firebase connection failed');
  process.exitCode = 1;
});
