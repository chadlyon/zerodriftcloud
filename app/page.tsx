import ContactForm from "@/app/components/contact-form";
import Image from "next/image";
import Link from "next/link";

const capabilities = [
  {
    number: "01",
    title: "Platform engineering",
    description:
      "Design cloud-native foundations that make the right way to build and deploy the easiest way.",
    tools: "AWS · Azure · Kubernetes · Terraform · Bicep · Helm",
  },
  {
    number: "02",
    title: "CI/CD & GitOps",
    description:
      "Replace slow, fragile releases with automated pipelines and repeatable, multi-environment delivery.",
    tools: "Flux · Argo Rollouts · Octopus Deploy · Jenkins · GitHub Actions · Azure DevOps · Ansible",
  },
  {
    number: "03",
    title: "Release confidence",
    description:
      "Make every change safer with gated analysis, progressive delivery, and automated verification.",
    tools: "Canary · Blue-green · Progressive Traffic Shaping · Smoke & regression tests",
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
  {
    metric: "Zero-Downtime",
    title: "legacy system cutovers",
    description:
      "Assimilated legacy access-control and healthcare/enterprise workloads into modern CI/CD pipelines with automated integration tests and traffic-shaping cutovers.",
    tag: "LEGACY MODERNIZATION",
  },
];

const dashboardEnvironments = ["Development", "Staging", "Production"];

const dashboardReleases = [
  {
    version: "0.5.0",
    deployments: [
      { date: "Nov 29, 11:49 AM", status: "success" },
      { date: "Nov 29, 11:49 AM", status: "success" },
      { date: "Nov 29, 11:49 AM", status: "success" },
    ],
  },
  {
    version: "0.4.0",
    deployments: [
      { date: "Nov 29, 11:11 AM", status: "success" },
      { date: "Nov 29, 11:11 AM", status: "success" },
      { date: "Nov 29, 11:14 AM", status: "failed" },
    ],
  },
  {
    version: "0.3.0",
    deployments: [
      { date: "Nov 29, 10:54 AM", status: "success" },
      { date: "Nov 29, 10:54 AM", status: "success" },
      { date: "Nov 29, 10:56 AM", status: "success" },
    ],
  },
];

const engagementModels = [
  {
    number: "01",
    title: "Rapid Delivery & Architecture Audit (2-3 Weeks)",
    description:
      "A focused diagnostic of your current CI/CD pipelines, cloud infrastructure, and testing gaps—delivering a parity QA environment and a prioritized 90-day execution roadmap.",
  },
  {
    number: "02",
    title: "Hands-On Delivery Acceleration",
    description:
      "Embedded principal-level execution to build automated CI/CD workflows, Infrastructure-as-Code, and gated Canary/Blue-Green release pipelines alongside your team.",
  },
  {
    number: "03",
    title: "Fractional Platform & DevOps Leadership",
    description:
      "Ongoing architectural guidance, vendor/tooling alignment, and team mentorship to scale engineering velocity safely without full-time executive overhead.",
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
      <Image
        className="brand-logo"
        src="/logo.svg"
        width={360}
        height={56}
        alt="Zero Drift Cloud Consulting LLC"
        unoptimized
      />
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
              Release with confidence.
              <br />
              Let developers build <span>features.</span>
            </h1>
            <p className="hero-description">
              Turn rapid, AI-assisted commits into dependable production
              deployments with automated verification gates and zero-drift
              infrastructure.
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

          <section className="delivery-dashboard" aria-labelledby="dashboard-title">
            <header className="dashboard-header">
              <h2 id="dashboard-title">Project Dashboard</h2>
              <div className="dashboard-header-actions">
                <span className="create-release">Create Release</span>
                <span className="dashboard-menu" aria-hidden="true">⋮</span>
              </div>
            </header>

            <div className="dashboard-toolbar">
              <span className="dashboard-filter">
                <svg aria-hidden="true" viewBox="0 0 18 18" fill="none">
                  <path d="M2 4h14M5 9h8m-6 5h4" />
                </svg>
                Show advanced filters
              </span>
              <span className="dashboard-pagination">
                <span>1–3 of 3 Releases</span><b>‹</b><i>1⌄</i><span>of 1 page</span><b>›</b>
              </span>
            </div>

            <h3 className="dashboard-section-title">Environments</h3>
            <div className="environment-grid">
              {dashboardEnvironments.map((environment) => (
                <article className="environment-card" key={environment}>
                  <div className="environment-heading">
                    <span className="environment-check" aria-hidden="true">✓</span>
                    <h4>{environment}</h4>
                    <span className="environment-history" aria-hidden="true">↶</span>
                  </div>
                  <p><strong>0.5.0</strong><span>·</span>Nov 29, 11:49 AM</p>
                  <small>No feature flags</small>
                </article>
              ))}
            </div>

            <h3 className="dashboard-section-title deployments-title">Deployments</h3>
            <div className="deployment-table-wrap">
              <table className="deployment-table">
                <thead>
                  <tr>
                    <th scope="col">Release</th>
                    {dashboardEnvironments.map((environment) => (
                      <th scope="col" key={environment}>
                        {environment}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dashboardReleases.map((release) => (
                    <tr key={release.version}>
                      <th scope="row">{release.version}</th>
                      {release.deployments.map((deployment, index) => (
                        <td key={dashboardEnvironments[index]}>
                          <div className="deployment-cell">
                            <span
                              className={`deployment-status deployment-status-${deployment.status}`}
                              aria-hidden="true"
                            >
                              {deployment.status === "failed" ? "×" : "!"}
                            </span>
                            <span className="deployment-details">
                              <strong>{release.version}</strong>
                              <small>{deployment.date}</small>
                            </span>
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <footer className="dashboard-footer">
              <span>BUILT FOR REAL-WORLD SYSTEMS</span>
              <span className="dashboard-footer-tools">
                AWS <i /> Azure <i /> Kubernetes <i /> GitOps
              </span>
            </footer>
          </section>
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
              I&apos;m Chad Lyon—a former Senior Principal Software Engineer at
              Comcast with 20+ years of experience building and leading
              high-scale engineering teams across enterprise media, defense
              (Accenture), and public health (CDC/SAIC).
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
              <a href="https://www.linkedin.com/in/chadlyon" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section engagement-section" id="engagement">
        <div className="container">
          <div className="section-heading engagement-heading">
            <div>
              <span className="eyebrow"><span className="section-index">04</span> ENGAGEMENT MODELS</span>
              <h2>Flexible ways to work together.</h2>
            </div>
          </div>

          <div className="engagement-grid">
            {engagementModels.map((model) => (
              <article className="engagement-card" key={model.number}>
                <span className="engagement-number">{model.number}</span>
                <h3>{model.title}</h3>
                <p>{model.description}</p>
              </article>
            ))}
          </div>

          <a className="button engagement-cta" href="#contact">
            Discuss the right engagement <ArrowIcon />
          </a>
        </div>
      </section>

      <section className="contact-section section" id="contact">
        <div className="container contact-grid">
          <div className="contact-copy">
            <span className="eyebrow"><span className="section-index">05</span> START A CONVERSATION</span>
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
          <div className="contact-form-column">
            <div className="contact-actions">
              <a
                className="button button-primary contact-booking"
                href="https://cal.com/clyon"
                target="_blank"
                rel="noopener noreferrer"
              >
                Book a 15-Minute Intro Call
              </a>
              <a
                className="contact-download"
                href="/Zero_Drift_Cloud_Consulting_Capability_Sheet.pdf"
                download
              >
                Download 1-Page Capability Sheet (PDF)
              </a>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <BrandMark />
          <span>Independent software engineering consulting</span>
          <a href="#top">BACK TO TOP ↑</a>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Zero Drift Cloud Consulting LLC · Chad Lyon</span>
          <Link href="/privacy">Privacy Policy</Link>
          <span>Built for better software delivery.</span>
        </div>
      </footer>
    </main>
  );
}
