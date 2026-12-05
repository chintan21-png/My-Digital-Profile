import { useState } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolioData';
import { SCENE_HUD } from '../../data/sceneConfig';
import { setActiveSkillGroupIndex } from '../../utils/scrollProgressStore';
import { ScrollReveal } from '../common/ScrollReveal';

/**
 * Interactive Circular Orbital Wheel / Ring Control synced with the 3D Stone Portal Ring.
 * Replaces 4 heavy WebGL2 Iridescence canvases with one smooth CSS + 3D portal synergy.
 */
export const Skills = () => {
  const { skills = [] } = PORTFOLIO_DATA;
  const [selectedGroup, setSelectedGroup] = useState(0);

  const selectGroup = (idx) => {
    setSelectedGroup(idx);
    setActiveSkillGroupIndex(idx);
  };

  const dialRotation = skills.length ? -(selectedGroup * (360 / skills.length)) : 0;

  return (
    <section
      id="skills"
      className="relative py-20 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto [contain:layout_paint]"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-12">
        <ScrollReveal direction="up" distance="20px" duration={600}>
          <div className="flex flex-col items-start gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">
              Tooling & Stack
            </span>
            <h2 className="font-cabinet text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Technical Arsenal
            </h2>
            <p className="mt-1 max-w-lg font-sora text-sm sm:text-base text-cyan-100/70">
              Rotate the orbital ring to focus a stack discipline and spin the portal vortex.
            </p>
          </div>
        </ScrollReveal>

        {/* Interactive Circular Ring Control synced to 3D Stone Portal */}
        {skills.length > 0 && (
          <div
            className="flex items-center gap-4 self-start lg:self-auto rounded-3xl border border-teal-300/20 bg-[#05181f]/88 p-3.5 sm:p-4 shadow-xl"
            role="group"
            aria-label={SCENE_HUD.portalRingLabel}
          >
            <div className="relative flex size-20 sm:size-24 shrink-0 items-center justify-center">
              {/* Rotating Orbital Marker SVG */}
              <svg
                viewBox="0 0 100 100"
                className="size-full transition-transform duration-500 ease-out"
                style={{ transform: `rotate(${dialRotation}deg)` }}
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="rgba(94, 234, 212, 0.22)"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                />
                <circle cx="50" cy="8" r="5" fill="#2dd4bf" />
              </svg>
              <span className="absolute font-mono text-xs font-bold text-teal-200">
                0{selectedGroup + 1}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 max-w-[270px]">
              {skills.map((group, idx) => {
                const isSelected = idx === selectedGroup;
                return (
                  <button
                    key={group.category}
                    type="button"
                    onClick={() => selectGroup(idx)}
                    aria-pressed={isSelected}
                    className={`rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 ${isSelected
                      ? 'border-teal-300 bg-teal-300 text-slate-950 font-bold shadow-sm'
                      : 'border-white/15 bg-white/5 text-white/75 hover:border-teal-300/40 hover:text-white'
                      }`}
                  >
                    {group.category.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Skill Category Glass Cards (pure CSS radial shimmer — zero extra WebGL contexts) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {skills.map((group, idx) => {
          const isFocused = idx === selectedGroup;
          return (
            <ScrollReveal
              key={group.category}
              direction="up"
              distance="20px"
              duration={600}
              delay={idx * 70}
              className="h-full"
            >
              <div
                onClick={() => selectGroup(idx)}
                className={`group relative h-full cursor-pointer rounded-3xl border p-6 shadow-xl overflow-hidden transition-all duration-300 ${isFocused
                  ? 'border-teal-300/60 bg-[#082630]/92 ring-1 ring-teal-300/35 -translate-y-1'
                  : 'border-white/15 bg-[#05171e]/85 hover:border-teal-300/35 hover:bg-[#072028]/90'
                  }`}
              >
                <div
                  className={`pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-radial from-teal-400/25 via-cyan-400/10 to-transparent transition-opacity duration-500 ${isFocused ? 'opacity-100' : 'opacity-40 group-hover:opacity-75'
                    }`}
                  aria-hidden="true"
                />

                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2 mb-4 pb-2.5 border-b border-white/10">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-teal-200">
                      {group.category}
                    </h3>
                    <span className="font-mono text-[10px] text-white/45">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-xl border border-white/15 bg-white/[0.08] px-3 py-1.5 font-cabinet text-sm font-medium text-white/90 transition-colors duration-200 group-hover:border-teal-300/30 hover:bg-teal-300 hover:text-slate-950"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
};

export default Skills;
