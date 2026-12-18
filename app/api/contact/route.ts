import { NextResponse } from "next/server";
import { checkRateLimit, getClientAddress } from "./rate-limit";

export const runtime = "nodejs";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Long enough for a slow Resend response, short enough that a visitor isn't
// left waiting on "Sending…".
const RESEND_TIMEOUT_MS = 10_000;

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit a valid message." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Please submit a valid message." }, { status: 400 });
  }

  const { name, email, message, referral_code: trap } = body as Record<string, unknown>;

  if (
    typeof name !== "string" ||
    name.trim().length === 0 ||
    name.trim().length > 100 ||
    typeof email !== "string" ||
    email.length > 254 ||
    !emailPattern.test(email.trim()) ||
    typeof message !== "string" ||
    message.trim().length === 0 ||
    message.length > 5000
  ) {
    return NextResponse.json(
      { error: "Add your name, a valid email address, and a message under 5,000 characters." },
      { status: 400 },
    );
  }

  // People never see this field, so only a bot fills it in. Report success so
  // the bot learns nothing, and log it in case a real message is ever caught.
  if (trap) {
    console.warn("Contact submission dropped: the hidden field was filled in");
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const to = process.env.CONTACT_EMAIL;

  if (!apiKey || !from || !to) {
    return NextResponse.json(
      { error: "The contact form is not configured yet. Please email clyon@zerodriftcloud.com directly." },
      { status: 503 },
    );
  }

  const retryAfter = checkRateLimit(getClientAddress(request));

  if (retryAfter !== null) {
    console.warn("Contact submission rejected: rate limit reached");
    return NextResponse.json(
      { error: "Too many messages have been sent. Please try again later, or email clyon@zerodriftcloud.com directly." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  let emailResponse: Response;

  try {
    emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email.trim(),
        subject: `Consulting inquiry from ${name.trim()}`,
        text: `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      console.error(`Contact email delivery failed: Resend did not respond within ${RESEND_TIMEOUT_MS / 1000} seconds`);
      return deliveryFailed(504);
    }

    console.error("Contact email delivery failed: could not reach Resend", error);
    return deliveryFailed(502);
  }

  if (!emailResponse.ok) {
    console.error("Contact email delivery failed with status", emailResponse.status);
    return deliveryFailed(502);
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}

function deliveryFailed(status: number) {
  return NextResponse.json(
    { error: "Your message couldn’t be delivered. Please email clyon@zerodriftcloud.com directly." },
    { status },
  );
}
