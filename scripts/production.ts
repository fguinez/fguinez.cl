/**
 * Weekly check of the live site: pnpm check:production [host]
 * Asserts what only production shows: the MDN HTTP Observatory grade, the
 * security.txt expiry, the post-quantum TLS key exchange, the zone redirects,
 * the absence of cookies and Network Error Logging headers, the CAA record and
 * the DNSSEC DS record. Unit and e2e tests cover the build itself.
 */
import { connect, createSecureContext } from 'node:tls';

export interface Outcome {
  status: 'pass' | 'skip' | 'warn' | 'fail';
  detail: string;
}

export interface ObservatoryScan {
  grade?: string | null;
  error?: string | null;
  tests_passed?: number;
  tests_quantity?: number;
}

const DAY_MS = 86_400_000;
const PQ_GROUP = 'X25519MLKEM768';
const CAA_ISSUER = 'pki.goog';
const REPORTING_HEADERS = ['nel', 'report-to'] as const;
/** The DS record is published at the parent zone (verified 2026-12-25), so a missing one fails the run. */
const DS_REQUIRED = true;
const DOH = 'https://cloudflare-dns.com/dns-query';
const DNS_TYPE = { DS: 43, CAA: 257 } as const;

export interface DnsAnswer {
  type: number;
  data: string;
}

export function observatoryOutcome(scan: ObservatoryScan): Outcome {
  if (scan.error) return { status: 'fail', detail: `scan error: ${scan.error}` };
  const detail = `grade ${scan.grade ?? 'none'}, ${scan.tests_passed ?? '?'}/${scan.tests_quantity ?? '?'} tests passed`;
  return { status: scan.grade === 'A+' ? 'pass' : 'fail', detail };
}

/** The `Expires` field of an RFC 9116 security.txt, or undefined when it is missing or unparsable. */
export function securityTxtExpires(text: string): Date | undefined {
  const value = /^expires:\s*(\S+)\s*$/im.exec(text)?.[1];
  if (value === undefined) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function expiresOutcome(expires: Date | undefined, now: Date, minDays: number): Outcome {
  if (expires === undefined) return { status: 'fail', detail: 'no valid Expires field' };
  const days = Math.floor((expires.getTime() - now.getTime()) / DAY_MS);
  const detail = `Expires ${expires.toISOString()} (${days} days left, need more than ${minDays})`;
  return { status: days > minDays ? 'pass' : 'fail', detail };
}

export function redirectOutcome(status: number, location: string | null, expected: string): Outcome {
  const detail = `${status} → ${location ?? '(no Location)'}`;
  return { status: status === 301 && location === expected ? 'pass' : 'fail', detail };
}

export function cookieOutcome(cookiesByUrl: Readonly<Record<string, readonly string[]>>): Outcome {
  const offenders = Object.entries(cookiesByUrl).filter(([, cookies]) => cookies.length > 0);
  if (offenders.length === 0) {
    return { status: 'pass', detail: `${Object.keys(cookiesByUrl).length} responses without Set-Cookie` };
  }
  return { status: 'fail', detail: `Set-Cookie on ${offenders.map(([url]) => url).join(', ')}` };
}

/** Fails when any response carries a Network Error Logging header (zone setting, off since 2026-12-05). */
export function reportingOutcome(headersByUrl: Readonly<Record<string, Headers>>): Outcome {
  if (Object.keys(headersByUrl).length === 0) return { status: 'fail', detail: 'no responses collected' };
  const offenders = Object.entries(headersByUrl).flatMap(([url, headers]) =>
    REPORTING_HEADERS.filter((name) => headers.has(name)).map((name) => `${name} on ${url}`),
  );
  if (offenders.length === 0) {
    return {
      status: 'pass',
      detail: `${Object.keys(headersByUrl).length} responses without NEL or Report-To`,
    };
  }
  return { status: 'fail', detail: offenders.join(', ') };
}

/** Passes when a CAA `issue` record names the issuer, ignoring parameters after `;`. */
export function caaOutcome(answers: readonly DnsAnswer[], issuer: string): Outcome {
  const records = answers.filter((answer) => answer.type === DNS_TYPE.CAA).map((answer) => answer.data);
  const allowed = records.some((data) => {
    const match = /^\d+\s+issue\s+"([^";]*)/i.exec(data);
    return match?.[1]?.trim().toLowerCase() === issuer;
  });
  const detail = `${records.length} CAA records, issue ${issuer} ${allowed ? 'present' : 'missing'}`;
  return { status: allowed ? 'pass' : 'fail', detail };
}

/** Passes when the parent zone publishes a DS record; warns or fails without one, as `required` says. */
export function dsOutcome(answers: readonly DnsAnswer[], required: boolean): Outcome {
  const records = answers.filter((answer) => answer.type === DNS_TYPE.DS).map((answer) => answer.data);
  if (records.length > 0) return { status: 'pass', detail: records.join('; ') };
  return { status: required ? 'fail' : 'warn', detail: 'no DS record at the parent zone' };
}

/** Escapes a workflow-command message so outside text cannot end the line or inject another command. */
export function escapeAnnotation(message: string): string {
  return message.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
}

async function fetchManual(url: string, init: RequestInit = {}): Promise<Response> {
  return fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(30_000), ...init });
}

async function resolve(name: string, type: keyof typeof DNS_TYPE): Promise<DnsAnswer[]> {
  // DNS over HTTPS: node:dns cannot query DS records.
  const url = `${DOH}?name=${encodeURIComponent(name)}&type=${type}`;
  const response = await fetch(url, {
    headers: { accept: 'application/dns-json' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`DNS over HTTPS: HTTP ${response.status}`);
  const body = (await response.json()) as { Status: number; Answer?: DnsAnswer[] };
  if (body.Status !== 0) throw new Error(`DNS over HTTPS: RCODE ${body.Status}`);
  return body.Answer ?? [];
}

async function observatory(host: string): Promise<Outcome> {
  const url = `https://observatory-api.mdn.mozilla.net/api/v2/scan?host=${encodeURIComponent(host)}`;
  let lastError = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(90_000) });
      if (response.ok) return observatoryOutcome((await response.json()) as ObservatoryScan);
      lastError = `HTTP ${response.status}`;
    } catch (error) {
      lastError = String(error);
    }
    if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 20_000));
  }
  return { status: 'fail', detail: `Observatory API unreachable after 3 attempts: ${lastError}` };
}

async function securityTxt(origin: string): Promise<Outcome> {
  const response = await fetchManual(`${origin}/.well-known/security.txt`);
  if (response.status === 404) return { status: 'skip', detail: 'not published yet (404)' };
  if (!response.ok) return { status: 'fail', detail: `HTTP ${response.status}` };
  return expiresOutcome(securityTxtExpires(await response.text()), new Date(), 30);
}

async function postQuantumTls(host: string): Promise<Outcome> {
  try {
    createSecureContext({ ecdhCurve: PQ_GROUP });
  } catch (error) {
    // Locally an older Node may lack the group; in CI that would hide drift, so it fails.
    const status = process.env.GITHUB_ACTIONS === 'true' ? 'fail' : 'skip';
    return { status, detail: `this Node's OpenSSL does not offer ${PQ_GROUP}: ${String(error)}` };
  }
  return new Promise((resolve) => {
    // Offering only the hybrid group: the handshake succeeds only if the server accepts it.
    const socket = connect({ host, port: 443, servername: host, ecdhCurve: PQ_GROUP, minVersion: 'TLSv1.3' });
    socket.setTimeout(15_000, () => socket.destroy(new Error('timeout')));
    socket.once('secureConnect', () => {
      const group = socket.getEphemeralKeyInfo();
      const name = group !== null && 'name' in group ? group.name : undefined;
      socket.end();
      resolve({
        status: name === PQ_GROUP ? 'pass' : 'fail',
        detail: `${socket.getProtocol()} with ${name}`,
      });
    });
    socket.once('error', (error) =>
      resolve({ status: 'fail', detail: `handshake failed: ${error.message}` }),
    );
  });
}

async function main(host = 'fguinez.cl'): Promise<void> {
  const origin = `https://${host}`;
  const cookies: Record<string, string[]> = {};
  const headers: Record<string, Headers> = {};
  const redirect = async (from: string, to: string): Promise<Outcome> => {
    const response = await fetchManual(from);
    cookies[from] = response.headers.getSetCookie();
    headers[from] = response.headers;
    return redirectOutcome(response.status, response.headers.get('location'), to);
  };
  const checks: [string, () => Promise<Outcome>][] = [
    ['HTTP Observatory grade A+', () => observatory(host)],
    ['security.txt expires in more than 30 days', () => securityTxt(origin)],
    [`TLS 1.3 negotiates ${PQ_GROUP}`, () => postQuantumTls(host)],
    ['HTTP → HTTPS with 301', () => redirect(`http://${host}/en/?q=1`, `${origin}/en/?q=1`)],
    ['www → apex with 301', () => redirect(`https://www.${host}/en/?q=1`, `${origin}/en/?q=1`)],
    [
      'no Set-Cookie',
      async () => {
        for (const path of ['/', '/en/', '/check-production-missing-page/']) {
          const response = await fetchManual(origin + path);
          cookies[origin + path] = response.headers.getSetCookie();
          headers[origin + path] = response.headers;
        }
        return cookieOutcome(cookies);
      },
    ],
    // Runs after the redirect and cookie checks, which collect the headers.
    ['no NEL or Report-To', async () => reportingOutcome(headers)],
    [`CAA allows ${CAA_ISSUER}`, async () => caaOutcome(await resolve(host, 'CAA'), CAA_ISSUER)],
    ['DNSSEC DS record published', async () => dsOutcome(await resolve(host, 'DS'), DS_REQUIRED)],
  ];
  const annotate = process.env.GITHUB_ACTIONS === 'true';
  let failures = 0;
  for (const [name, run] of checks) {
    const outcome = await run().catch(
      (error: unknown): Outcome => ({ status: 'fail', detail: String(error) }),
    );
    console.log(`${outcome.status.toUpperCase().padEnd(4)} ${name}: ${outcome.detail}`);
    if (outcome.status === 'fail') failures += 1;
    if (annotate && outcome.status !== 'pass') {
      const level = { fail: 'error', warn: 'warning', skip: 'notice' }[outcome.status];
      console.log(`::${level}::${escapeAnnotation(`${name}: ${outcome.detail}`)}`);
    }
  }
  if (failures > 0) process.exitCode = 1;
}

if (import.meta.main) await main(process.argv[2]);
