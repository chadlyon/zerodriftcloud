import ContactForm from "@/app/components/contact-form";

const capabilities = [
  {
    number: "01",
    title: "Platform engineering",
    description:
      "Design cloud-native foundations that make the right way to build and deploy the easiest way.",
    tools: "AWS · Kubernetes · Terraform · Helm",
  },
  {
    number: "02",
    title: "CI/CD & GitOps",
    description:
      "Replace slow, fragile releases with automated pipelines and repeatable, multi-environment delivery.",
    tools: "Flux · Argo Rollouts · Jenkins · Ansible",
  },
  {
    number: "03",
    title: "Release confidence",
    description:
      "Make every change safer with canary analysis, progressive delivery, and automated verification.",
    tools: "Canary · Blue-green · Smoke & regression tests",
  },
  {
    number: "04",
    title: "Observability & reliability",
    description:
      "Give teams the shared telemetry and operational practices to find issues early and recover faster.",
    tools: "Prometheus · Thanos · ELK · Vector",
  },
];

const impact = [
  {
    metric: "83%",
    title: "shorter delivery cycles",
    description:
      "Moved an Agile organization from three-month delivery cycles to two weeks with Kanban and continuous delivery automation.",
    tag: "DELIVERY TRANSFORMATION",
  },
  {
    metric: "38",
    title: "services modernized",
    description:
      "Replaced Splunk across 38 services in three months with a shared ELK logging framework adopted across roughly 150 services.",
    tag: "OBSERVABILITY AT SCALE",
  },
  {
    metric: "70%+",
    title: "less CDN edge storage",
    description:
      "Redesigned a high-scale image delivery pipeline to reduce edge storage across hundreds of millions of assets.",
    tag: "CLOUD & PERFORMANCE",
  },
];

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="arrow-icon"
      viewBox="0 0 20 20"
      fill="none"
    >
      <path
        d="M4.167 10h11.666m0 0-5-5m5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BrandMark() {
  return (
    <a className="brand" href="#top" aria-label="Zero Drift Cloud Consulting home">
      <span className="brand-mark">Z</span>
      <span className="brand-name">
        Zero Drift Cloud LLC{" "}<span>Consulting</span>
      </span>
    </a>
  );
}

export default function Home() {
  return (
    <main id="top">
      <header className="site-header">
        <div className="container header-inner">
          <BrandMark />
          <nav className="main-nav" aria-label="Main navigation">
            <a href="#services">What I do</a>
            <a href="#impact">Selected work</a>
            <a href="#about">About</a>
          </nav>
          <a className="header-cta" href="#contact">
            Let&apos;s talk <ArrowIcon />
          </a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow">
              <span className="eyebrow-line" />
              INDEPENDENT SOFTWARE ENGINEERING CONSULTING
            </div>
            <h1>
              Make your next
              <br />
              release your <span>best one.</span>
            </h1>
            <p className="hero-description">
              I help engineering teams move from deployment bottlenecks to
              dependable, automated software delivery—without compromising
              reliability.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#contact">
                Discuss your project <ArrowIcon />
              </a>
              <a className="text-link" href="#impact">
                Explore selected work
              </a>
            </div>
            <div className="hero-proof">
              <span className="proof-dot" />
              <p>
                <strong>20+ years</strong> building and leading software teams
              </p>
            </div>
          </div>

          <div
            className="delivery-card"
            aria-label="Software delivery workflow: commit, automated verification, progressive release"
          >
            <div className="delivery-card-top">
              <div>
                <span className="card-kicker">DELIVERY, REIMAGINED</span>
                <h2>Small changes. Safe releases.</h2>
              </div>
              <span className="live-indicator">
                <span /> LIVE FLOW
              </span>
            </div>

            <div className="pipeline">
              <div className="pipeline-node">
                <span className="node-icon node-commit">01</span>
                <span className="node-copy">
                  <strong>Commit</strong>
                  <small>Code merged</small>
                </span>
                <span className="node-status">DONE</span>
              </div>
              <span className="pipeline-connector" />
              <div className="pipeline-node">
                <span className="node-icon node-verify">02</span>
                <span className="node-copy">
                  <strong>Verify</strong>
                  <small>Tests · checks · metrics</small>
                </span>
                <span className="node-status">PASS</span>
              </div>
              <span className="pipeline-connector" />
              <div className="pipeline-node">
                <span className="node-icon node-release">03</span>
                <span className="node-copy">
                  <strong>Progressive release</strong>
                  <small>Canary · health verified</small>
                </span>
                <span className="node-status node-status-live">SAFE</span>
              </div>
            </div>

            <div className="delivery-card-footer">
              <span>BUILT FOR REAL-WORLD SYSTEMS</span>
              <span className="footer-tools">AWS <i /> Kubernetes <i /> GitOps</span>
            </div>
          </div>
        </div>
        <div className="container hero-bottom">
          <span>ENGINEERING THAT MOVES AT THE SPEED OF YOUR BUSINESS</span>
          <a href="#services" aria-label="Scroll to services">
            <span className="scroll-line" />
            SCROLL TO EXPLORE
          </a>
        </div>
      </section>

      <section className="proof-strip" aria-label="Selected results">
        <div className="container proof-grid">
          <div className="proof-intro">
            <span className="eyebrow">THE OUTCOME</span>
            <p>Better systems. Measurable change.</p>
          </div>
          <div className="proof-stat">
            <strong>83%</strong>
            <span>faster delivery cycles</span>
          </div>
          <div className="proof-stat">
            <strong>38</strong>
            <span>services modernized in 3 months</span>
          </div>
          <div className="proof-stat">
            <strong>150<span>+</span></strong>
            <span>services enabled with shared logging</span>
          </div>
        </div>
      </section>

      <section className="section services-section" id="services">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow"><span className="section-index">01</span> HOW I HELP</span>
              <h2>
                From release friction
                <br />
                to <span>flow.</span>
              </h2>
            </div>
            <p className="section-intro">
              Practical engineering leadership and hands-on delivery, tailored
              to the systems, teams, and constraints you already have.
            </p>
          </div>

          <div className="capability-grid">
            {capabilities.map((capability) => (
              <article className="capability-card" key={capability.number}>
                <div className="capability-top">
                  <span>{capability.number}</span>
                  <ArrowIcon />
                </div>
                <h3>{capability.title}</h3>
                <p>{capability.description}</p>
                <div className="tool-list">{capability.tools}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="impact-section section" id="impact">
        <div className="container">
          <div className="section-heading impact-heading">
            <div>
              <span className="eyebrow"><span className="section-index">02</span> SELECTED IMPACT</span>
              <h2>
                Engineering with
                <br />
                <span>the numbers to prove it.</span>
              </h2>
            </div>
            <p className="section-intro">
              Outcomes from complex enterprise environments—where uptime,
              customer experience, and speed all matter.
            </p>
          </div>

          <div className="impact-grid">
            {impact.map((result) => (
              <article className="impact-card" key={result.tag}>
                <span className="impact-tag">{result.tag}</span>
                <strong className="impact-metric">{result.metric}</strong>
                <h3>{result.title}</h3>
                <p>{result.description}</p>
                <span className="impact-rule" />
              </article>
            ))}
          </div>
          <p className="experience-note">
            Experience across Comcast, Gestalt (now Accenture), SAIC, and
            public-sector engineering teams.
          </p>
        </div>
      </section>

      <section className="about-section section" id="about">
        <div className="container about-grid">
          <div className="about-mark" aria-hidden="true">
            <span>20</span>
            <span className="about-mark-plus">+</span>
            <span className="about-mark-caption">YEARS IN SOFTWARE</span>
            <span className="about-mark-decoration" />
          </div>
          <div className="about-copy">
            <span className="eyebrow"><span className="section-index">03</span> YOUR ENGINEERING PARTNER</span>
            <h2>
              Senior perspective.
              <br />
              <span>Hands-on execution.</span>
            </h2>
            <p>
              I&apos;m Chad Lyon—a principal software engineer and engineering
              leader who turns delivery challenges into systems teams can
              trust. I bring the architecture, tooling, and operating
              experience to help your people move forward with confidence.
            </p>
            <p>
              From GitOps migrations and Kubernetes platforms to observability,
              release verification, and team-wide delivery improvements, the
              work is grounded in your goals and built to last.
            </p>
            <div className="about-credentials">
              <span>COMPUTER SCIENCE & PHYSICS</span>
              <span>EMORY UNIVERSITY</span>
              <span>PHILADELPHIA, PA</span>
            </div>
          </div>
        </div>
      </section>

      <section className="contact-section section" id="contact">
        <div className="container contact-grid">
          <div className="contact-copy">
            <span className="eyebrow"><span className="section-index">04</span> START A CONVERSATION</span>
            <h2>
              Your next step
              <br />
              starts <span>here.</span>
            </h2>
            <p>
              Tell me what you&apos;re working through. I&apos;ll get back to you
              to explore how focused engineering support can help.
            </p>
            <a className="contact-email" href="mailto:clyon@zerodriftcloud.com">
              clyon@zerodriftcloud.com <ArrowIcon />
            </a>
          </div>
          <ContactForm />
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <BrandMark />
          <span>Independent software engineering consulting</span>
          <a href="#top">BACK TO TOP ↑</a>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Zero Drift Cloud LLC · Chad Lyon</span>
          <span>Built for better software delivery.</span>
        </div>
      </footer>
    </main>
  );
}
