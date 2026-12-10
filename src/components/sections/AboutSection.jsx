import { SITE_CONFIG } from '../../config/siteConfig';
import portraitImg from '../../assets/wmremove-transformed.png';

/**
 * Personal positioning section introducing Chintan Nakum, rotating capability scroller,
 * experience stats, portrait frame, and resume download control.
 */
export function AboutSection() {
  const {
    eyebrow,
    headingPrefix,
    headingAccent,
    services,
    lead,
    paragraphs,
    badges,
    stats,
    portraitCaptionLocation,
  } = SITE_CONFIG.positioning;
  const { resumeUrl, resumeFilename, resumeLabel } = SITE_CONFIG.hero;

  return (
    <section className="about-section" id="about" data-testid="about" aria-labelledby="about-heading">
      <div className="about-inner">
        <div className="about-left">
          <div className="about-label">
            <span className="about-label-line" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>

          <h2 id="about-heading" className="about-heading" data-testid="about-text">
            {headingPrefix}
            <br />
            <em>{headingAccent}</em>
          </h2>

          <div className="about-accent-bar" aria-hidden="true" />

          <div className="about-services-scroller" aria-label="Core engineering capabilities">
            <div className="services-track">
              {services.map((service) => (
                <div key={service} className="service-item">
                  {service}
                </div>
              ))}
              {services.map((service) => (
                <div key={`dup-${service}`} className="service-item service-item--duplicate" aria-hidden="true">
                  {service}
                </div>
              ))}
            </div>
          </div>

          <p className="about-lead">{lead}</p>

          <div data-testid="about-description" className="about-paragraphs">
            {paragraphs.map((text, idx) => (
              <p key={idx} className="about-body">
                {text}
              </p>
            ))}
          </div>

          <div className="about-badges">
            {badges.map((badge) => (
              <span key={badge} className="work-tag">
                {badge}
              </span>
            ))}
          </div>

          <div className="about-stats">
            {stats.map((stat) => (
              <div key={stat.label} className="about-stat-item">
                <span className="about-stat-value">{stat.value}</span>
                <span className="about-stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="about-portrait-col">
          <div className="portrait-card">
            <div className="portrait-frame">
              <img
                src={portraitImg}
                alt={`Portrait of ${SITE_CONFIG.brand.name}`}
                loading="lazy"
                decoding="async"
                className="portrait-img"
              />
            </div>
            <div className="portrait-meta">
              <span className="portrait-name">{SITE_CONFIG.brand.name}</span>
              <span className="portrait-loc">{portraitCaptionLocation}</span>
            </div>
            <a
              href={resumeUrl}
              download={resumeFilename}
              target="_blank"
              rel="noopener noreferrer"
              className="portrait-resume-btn"
            >
              <span>{resumeLabel}</span>
              <svg
                className="download-cv-icon"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="about-orbs-layer" aria-hidden="true">
        <div className="about-orb about-orb--1" />
        <div className="about-orb about-orb--2" />
      </div>
    </section>
  );
}
