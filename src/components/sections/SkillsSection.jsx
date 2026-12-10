import { useState } from 'react';
import { SITE_CONFIG } from '../../config/siteConfig';

/**
 * Technical Arsenal section rendering all four skill groups from Chintan's portfolio
 * alongside an interactive orbital focus dial matching the emerald WebGL aesthetic.
 */
export function SkillsSection() {
  const { skillsSummary, skills } = SITE_CONFIG;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const dialRotation = skills.length ? -(selectedIdx * (360 / skills.length)) : 0;

  return (
    <section className="skills-section" id="skills" aria-labelledby="skills-heading">
      <div className="skills-header">
        <div>
          <div className="about-label">
            <span className="about-label-line" aria-hidden="true" />
            <span>{skillsSummary.eyebrow}</span>
          </div>
          <h2 id="skills-heading" className="skills-heading">
            {skillsSummary.headingPrefix} <em>{skillsSummary.headingAccent}</em>
          </h2>
          <p className="skills-subtext">{skillsSummary.description}</p>
        </div>

        <div className="skills-dial-card" role="group" aria-label="Skill discipline selector">
          <div className="skills-dial-ring-wrap">
            <svg
              viewBox="0 0 100 100"
              className="skills-dial-svg"
              style={{ transform: `rotate(${dialRotation}deg)` }}
              aria-hidden="true"
            >
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="rgba(0, 224, 101, 0.25)"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <circle cx="50" cy="8" r="5" fill="var(--accent)" />
            </svg>
            <span className="skills-dial-index">0{selectedIdx + 1}</span>
          </div>

          <div className="skills-dial-pills">
            {skills.map((group, idx) => {
              const active = idx === selectedIdx;
              return (
                <button
                  key={group.category}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  aria-pressed={active}
                  className={`skills-dial-btn${active ? ' active' : ''}`}
                >
                  {group.category.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="skills-grid">
        {skills.map((group, idx) => {
          const focused = idx === selectedIdx;
          return (
            <button
              key={group.category}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`skill-card${focused ? ' focused' : ''}`}
              aria-pressed={focused}
            >
              <div className="skill-card-head">
                <h3>{group.category}</h3>
                <span>0{idx + 1}</span>
              </div>
              <div className="skill-pill-list">
                {group.items.map((item) => (
                  <span key={item} className="skill-chip">
                    {item}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
