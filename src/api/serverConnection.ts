import { API_BASE_URL } from '../config/api';

export interface WaitForServerOptions {
  timeoutMs?: number;
  retryDelayMs?: number;
  requestTimeoutMs?: number;
  signal?: AbortSignal;
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
  });

async function pingServer(requestTimeoutMs: number, signal?: AbortSignal): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), requestTimeoutMs);
  const abortFromCaller = () => controller.abort();
  signal?.addEventListener('abort', abortFromCaller, { once: true });
  try {
    // no-cors: any response means the server is reachable, even without CORS headers.
    await fetch(API_BASE_URL, { method: 'GET', mode: 'no-cors', signal: controller.signal });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abortFromCaller);
  }
}

/** Retries until the server responds. Resolves true when connected, false on timeout or abort. */
export async function waitForServer({
  timeoutMs = 15000,
  retryDelayMs = 1000,
  requestTimeoutMs = 3000,
  signal,
}: WaitForServerOptions = {}): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  let attempt = 0;

  while (!signal?.aborted && Date.now() < deadline) {
    attempt += 1;
    if (await pingServer(Math.min(requestTimeoutMs, Math.max(deadline - Date.now(), 1)), signal)) {
      console.log(`[waitForServer] connected after ${attempt} attempt(s).`);
      return true;
    }
    console.warn(`[waitForServer] attempt ${attempt} failed; retrying...`);
    await sleep(Math.min(retryDelayMs, Math.max(deadline - Date.now(), 0)), signal);
  }

  if (!signal?.aborted) {
    console.error(`[waitForServer] no connection to ${API_BASE_URL} within ${timeoutMs} ms.`);
  }
  return false;
}
