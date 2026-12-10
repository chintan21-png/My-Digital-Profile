import { SITE_CONFIG } from '../../config/siteConfig';

function renderHighlighted(text, highlights = []) {
  if (!text || !highlights?.length) return text;
  const escaped = highlights
    .filter(Boolean)
    .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return text;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  return text.split(regex).map((part, idx) => {
    const isHit = highlights.some((h) => h.toLowerCase() === part.toLowerCase());
    return isHit ? (
      <em key={idx} className="exp-highlight">
        {part}
      </em>
    ) : (
      part
    );
  });
}

/**
 * Career & experience timeline presenting Chintan Nakum's internships and workshops
 * in the dark-canvas and fluorescent leaf-green theme.
 */
export function ExperienceSection() {
  const { experienceSummary, experience } = SITE_CONFIG;

  return (
    <section className="experience-section" id="experience" aria-labelledby="experience-heading">
      <div className="experience-inner">
        <div className="experience-sidebar">
          <div className="about-label">
            <span className="about-label-line" aria-hidden="true" />
            <span>{experienceSummary.eyebrow}</span>
          </div>

          <h2 id="experience-heading" className="experience-heading">
            {experienceSummary.headingPrefix}{' '}
            <em>{experienceSummary.headingAccent}</em>
          </h2>

          <p className="experience-subtext">{experienceSummary.description}</p>
          <span className="experience-range">{experienceSummary.range}</span>
        </div>

        <div className="experience-list" data-testid="experience-timeline">
          <div className="experience-rail" aria-hidden="true" />
          {experience.map((item) => (
            <article key={item.id} className="experience-card">
              <span className="experience-node" aria-hidden="true" />
              <div className="experience-card-meta">
                <span className="experience-period">{item.period}</span>
                <span className="experience-company">{item.company}</span>
              </div>
              <h3 className="experience-role">{item.role}</h3>
              <p className="experience-desc">
                {renderHighlighted(item.description, item.highlights)}
              </p>
              <div className="work-tags">
                {item.technologies.map((tech) => (
                  <span key={tech} className="work-tag">
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
