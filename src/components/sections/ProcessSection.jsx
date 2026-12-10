import workflowNodes from '../../config/workflow-nodes.json';
import { TechIcon } from './TechIcons';

function NodeIcon({ kind }) {
  switch (kind) {
    case 'cube':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 12 22.08" />
          <line x1="12" y1="12.01" x2="20.73" y2="6.96" />
        </svg>
      );
    case 'filter':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          <circle cx="12" cy="2" r="1.5" fill="var(--accent)" stroke="none" />
        </svg>
      );
    case 'layout':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <line x1="3" y1="9" x2="21" y2="9" />
          <line x1="9" y1="21" x2="9" y2="9" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M8 12h8" stroke="var(--accent)" />
          <circle cx="12" cy="12" r="1.5" fill="var(--accent)" stroke="none" />
        </svg>
      );
    case 'rocket':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 2L11 13" />
          <path d="M22 2l-7 20-4-9-9-4 20-7z" />
          <path d="M11 13l-4 4" stroke="var(--accent)" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" />
          <path d="M5 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z" />
          <path d="M19 18l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z" />
        </svg>
      );
  }
}

/**
 * Working-method diagram and verified technology-pill marquee configured via `workflow-nodes.json`.
 */
export function ProcessSection({ reducedMotion }) {
  const { eyebrow, heading, subtext, inputs, hub, outputs, connectors, techStack } = workflowNodes;
  const allPaths = [...connectors.inPaths, ...connectors.outPaths];

  return (
    <section className="process-section" id="how-i-work" aria-labelledby="process-heading">
      <div className="process-header">
        <div className="section-label-centered">
          <span className="section-label-line" aria-hidden="true" />
          <span>{eyebrow}</span>
          <span className="section-label-line" aria-hidden="true" />
        </div>
        <h2 id="process-heading" className="process-heading">
          {heading}
        </h2>
        <p className="process-subtext">{subtext}</p>
      </div>

      <div className="workflow-diagram" role="region" aria-label="AI-accelerated workflow architecture">
        <div className="workflow-col workflow-left">
          {inputs.map((node) => (
            <div key={node.id} className="workflow-node">
              <div className="node-icon" aria-hidden="true">
                <NodeIcon kind={node.icon} />
              </div>
              <div className="node-content">
                <h3>{node.title}</h3>
                <p>{node.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="workflow-col workflow-center">
          <div className="ai-core-wrap">
            <div className="ai-core-ring ai-ring-1" aria-hidden="true" />
            <div className="ai-core-ring ai-ring-2" aria-hidden="true" />
            <div className="ai-core-ring ai-ring-3" aria-hidden="true" />
            <div className="ai-core-pulse" aria-hidden="true" />
            <div className="ai-core">
              <NodeIcon kind={hub.icon} />
              <span>{hub.label}</span>
            </div>
          </div>
        </div>

        <div className="workflow-col workflow-right">
          {outputs.map((node) => (
            <div key={node.id} className="workflow-node node-output">
              <div className="node-icon" aria-hidden="true">
                <NodeIcon kind={node.icon} />
              </div>
              <div className="node-content">
                <h3>{node.title}</h3>
                <p>{node.description}</p>
              </div>
            </div>
          ))}
        </div>

        <svg
          className="workflow-lines"
          preserveAspectRatio="none"
          viewBox={connectors.viewBox}
          aria-hidden="true"
        >
          {allPaths.map((p) => (
            <g key={p.id}>
              <path id={`wf-curve-${p.id}`} className="flow-path" d={p.d} />
              {!reducedMotion && (
                <circle className="flow-particle" r="3">
                  <animateMotion dur={p.duration} begin={p.delay} repeatCount="indefinite">
                    <mpath href={`#wf-curve-${p.id}`} />
                  </animateMotion>
                </circle>
              )}
            </g>
          ))}
        </svg>
      </div>

      <div className="tech-scroller-wrap" aria-label="Core technologies">
        <div className="tech-scroller-track">
          {techStack.map((tech) => (
            <div key={tech.id} className="tech-item">
              <TechIcon id={tech.id} />
              <span>{tech.label}</span>
            </div>
          ))}
          {techStack.map((tech) => (
            <div key={`dup-${tech.id}`} className="tech-item tech-item--duplicate" aria-hidden="true">
              <TechIcon id={tech.id} />
              <span>{tech.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
