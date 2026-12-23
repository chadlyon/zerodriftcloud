import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const title = "Privacy Policy | Zero Drift Cloud Consulting";
const description =
  "What information Zero Drift Cloud Consulting LLC collects through this website and by email, how it is used, and how to have it deleted.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { title, description, url: "/privacy", type: "website", images: ["/og-preview.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-preview.png"] },
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <header className="legal-header">
        <div className="container header-inner">
          <Link className="brand" href="/" aria-label="Zero Drift Cloud Consulting home">
            <Image
              className="brand-logo"
              src="/logo.svg"
              width={360}
              height={56}
              alt="Zero Drift Cloud Consulting LLC"
              unoptimized
            />
          </Link>
          <Link className="header-cta" href="/#contact">
            Let&apos;s talk
          </Link>
        </div>
      </header>

      <article className="container legal-content">
        <h1>Privacy Policy</h1>
        <p className="legal-date">Effective December 22, 2026</p>

        <p>
          Zero Drift Cloud Consulting LLC (&ldquo;we&rdquo;) is an independent
          software engineering consultancy in Berwyn, Pennsylvania. This policy
          covers zerodriftcloud.com and the email we exchange with you.
        </p>

        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Contact form:</strong> the name, email address and message
            you enter.
          </li>
          <li>
            <strong>Email:</strong> your address and whatever you include when
            you write to us.
          </li>
          <li>
            <strong>Technical data:</strong> our servers and network provider
            may log standard request details, such as IP address, browser type,
            page requested and time.
          </li>
        </ul>
        <p>
          We use Cloudflare Web Analytics to see which pages are visited and
          how quickly they load. It doesn&apos;t use cookies or track you across
          other sites. We don&apos;t use advertising trackers or advertising
          cookies. Our network provider may set a cookie when it is needed for
          security.
        </p>
        <p>
          Please don&apos;t send patient records, health information or
          passwords through the contact form.
        </p>

        <h2>How we use it</h2>
        <p>
          We use your details to respond to your inquiry, to carry out any
          work that follows from it, and to keep ordinary business records. We use technical data to
          run the site and protect it from abuse.
        </p>

        <h2>Email we send</h2>
        <p>
          We write individual messages to people who contact us or with whom we
          have, or are discussing, a business relationship. We don&apos;t send
          newsletters or bulk marketing, and we don&apos;t buy, rent or sell
          contact lists. If you don&apos;t want to hear from us again, reply
          and say so, and we will stop.
        </p>

        <h2>Who handles it for us</h2>
        <p>We don&apos;t sell your information. These providers process it for us:</p>
        <ul>
          <li><strong>Amazon Web Services</strong> hosts our servers.</li>
          <li><strong>Cloudflare</strong> delivers and protects this website, and measures visits to it.</li>
          <li><strong>Resend</strong> delivers contact form messages and outgoing email.</li>
        </ul>
        <p>
          We may also disclose information when the law requires it or to
          protect our legal rights.
        </p>

        <h2>How long we keep it</h2>
        <p>
          We keep messages for as long as we need them to respond, do the work
          and meet legal or accounting obligations. Deleted messages can remain
          in backups until those backups expire.
        </p>

        <h2>Your choices</h2>
        <p>
          You can ask what information we hold about you, or ask us to correct
          or delete it. Email{" "}
          <a href="mailto:clyon@zerodriftcloud.com">clyon@zerodriftcloud.com</a>.
          We may need to keep some records when the law requires it.
        </p>

        <h2>Changes</h2>
        <p>
          If this policy changes, we will post the new version here and update
          the date at the top.
        </p>
      </article>

      <footer className="site-footer">
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Zero Drift Cloud Consulting LLC · Chad Lyon</span>
          <Link href="/">Back to home</Link>
        </div>
      </footer>
    </main>
  );
}
