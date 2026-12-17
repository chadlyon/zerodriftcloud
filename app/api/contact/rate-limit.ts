import { isIPv6 } from "node:net";

// In-memory limits for the contact form. Each environment runs one container,
// so process memory is enough; counts reset when a deploy replaces it.

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_CLIENT = 5;

// Backstop for when client addresses can't be trusted: a script that reaches
// the origin directly can forge CF-Connecting-IP. It also caps how many
// entries are kept in memory.
const MAX_TOTAL = 50;

type Submission = { client: string; at: number };

let submissions: Submission[] = [];

/** Records a submission, or returns the seconds to wait if it is over a limit. */
export function checkRateLimit(client: string, now = Date.now()): number | null {
  submissions = submissions.filter(({ at }) => now - at < WINDOW_MS);

  const fromClient = submissions.filter((submission) => submission.client === client);
  const limiting =
    fromClient.length >= MAX_PER_CLIENT
      ? fromClient
      : submissions.length >= MAX_TOTAL
        ? submissions
        : null;

  if (limiting) {
    return Math.max(1, Math.ceil((limiting[0].at + WINDOW_MS - now) / 1000));
  }

  submissions.push({ client, at: now });
  return null;
}

/**
 * Cloudflare sets CF-Connecting-IP and overwrites any value the visitor sends.
 * Requests without it, such as local ones, share a single allowance.
 */
export function getClientAddress(request: Request): string {
  const address = request.headers.get("cf-connecting-ip")?.trim().slice(0, 64);
  if (!address) return "unknown";

  // An IPv4 address can arrive in IPv6 form; count it as the IPv4 address.
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address);
  if (mapped) return mapped[1];

  return isIPv6(address) ? ipv6Network(address) : address;
}

// One IPv6 connection usually gets a whole /64, so count that, not the address.
function ipv6Network(address: string): string {
  const [head, tail] = address.split("::");
  const groups = head ? head.split(":") : [];

  if (tail !== undefined) {
    const after = tail ? tail.split(":") : [];
    const missing = Math.max(0, 8 - groups.length - after.length);
    groups.push(...Array<string>(missing).fill("0"), ...after);
  }

  return `${groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16)).join(":")}::/64`;
}
