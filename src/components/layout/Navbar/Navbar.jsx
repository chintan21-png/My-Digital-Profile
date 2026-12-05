import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  FiHome,
  FiFolder,
  FiUser,
  FiBriefcase,
  FiCpu,
  FiMail,
  FiGithub,
  FiLinkedin,
  FiSend,
} from 'react-icons/fi';
import { RiCodeSSlashLine } from 'react-icons/ri';
import PillNav from './PillNav';
import { useScrollSpy } from '../../../hooks/useScrollSpy';
import { useScrollHeader } from '../../../hooks/useScrollHeader';
import { NAV_LINKS, NAV_BRAND, CTA_CONFIG, SOCIAL_LINKS } from '../../../data/navigation';
import { useLenis } from 'lenis/react';
import { subscribeDiscreteState } from '../../../utils/scrollProgressStore';

const NAV_PILL_STYLE_DARK = {
  '--pn-dot': '#38bdf8',
  '--pn-surface': 'rgba(7, 26, 33, 0.72)',
  '--pn-solid': '#071a21',
  '--pn-edge': 'rgba(186, 230, 253, 0.14)',
  fontFamily: "'Cabinet Grotesk', -apple-system, sans-serif",
};

const NAV_PILL_STYLE_WARM = {
  '--pn-dot': '#b45309',
  '--pn-surface': 'rgba(250, 243, 235, 0.84)',
  '--pn-solid': '#faf3eb',
  '--pn-edge': 'rgba(140, 107, 83, 0.18)',
  fontFamily: "'Cabinet Grotesk', -apple-system, sans-serif",
};

const NAV_PILL_STYLE_SCROLLED_DARK = {
  ...NAV_PILL_STYLE_DARK,
  '--pn-shadow': '0 22px 44px -18px rgba(0, 0, 0, 0.55), 0 8px 20px -8px rgba(0, 0, 0, 0.35)',
};

const NAV_PILL_STYLE_SCROLLED_WARM = {
  ...NAV_PILL_STYLE_WARM,
  '--pn-shadow': '0 22px 44px -18px rgba(68, 42, 24, 0.28), 0 8px 20px -8px rgba(68, 42, 24, 0.14)',
};

export const Navbar = () => {
  const { isScrolled } = useScrollHeader(25);
  const [navTheme, setNavTheme] = useState('dark');
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px)').matches
      : false
  );
  const lenis = useLenis();

  useEffect(() => {
    return subscribeDiscreteState((s) => {
      setNavTheme((prev) => (prev === s.navbarTheme ? prev : s.navbarTheme));
    });
  }, []);

  // Responsive breakpoint detector for mobile navigation view
  useEffect(() => {
    const mql = window.matchMedia('(max-width: 767px)');
    const updateMobile = (e) => setIsMobile(e.matches);
    mql.addEventListener('change', updateMobile);
    return () => mql.removeEventListener('change', updateMobile);
  }, []);

  // Section IDs for active scroll spy tracking
  const sectionIds = useMemo(() => ['top', ...NAV_LINKS.map((link) => link.id)], []);
  const activeSection = useScrollSpy(sectionIds, 150);
  const activeHref = activeSection ? `#${activeSection}` : '#top';

  // Smooth scroll handler with offset for floating navbar integrated with Lenis
  const handleScrollTo = useCallback((e, targetHref) => {
    if (e && e.preventDefault) e.preventDefault();

    const navOffset = isMobile ? 85 : 95;

    if (!targetHref || targetHref === '#top' || targetHref === '/') {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.2 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const targetElement = document.querySelector(targetHref);
    if (targetElement) {
      if (lenis) {
        lenis.scrollTo(targetElement, {
          offset: -navOffset,
          duration: 1.2,
        });
      } else {
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - navOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth',
        });
      }
    }
  }, [isMobile, lenis]);

  // Custom link renderer to integrate smooth scrolling & test IDs
  const CustomNavLink = useCallback(
    ({ href, children, onClick, ...rest }) => (
      <a
        href={href}
        onClick={(e) => {
          handleScrollTo(e, href);
          if (onClick) onClick(e);
        }}
        {...rest}
      >
        {children}
      </a>
    ),
    [handleScrollTo]
  );

  // Navigation items with semantic icons and accessible labels
  const isDarkNav = navTheme === 'dark';
  const navItems = useMemo(
    () => [
      {
        id: 'top',
        label: 'Home',
        href: '#top',
        icon: (
          <FiHome
            className={`h-4 w-4 transition-colors duration-200 ${isDarkNav
              ? 'text-cyan-300 md:text-current'
              : 'text-[#9a4f25] md:text-current'
              }`}
          />
        ),
        ariaLabel: 'Scroll to Home',
      },
      ...NAV_LINKS.map((link) => {
        let Icon = FiFolder;
        if (link.id === 'about') Icon = FiUser;
        else if (link.id === 'experience') Icon = FiBriefcase;
        else if (link.id === 'skills') Icon = FiCpu;
        else if (link.id === 'contact') Icon = FiMail;

        return {
          id: link.id,
          label: link.label,
          href: link.href,
          icon: (
            <Icon
              className={`h-4 w-4 transition-colors duration-200 ${isDarkNav
                ? 'text-cyan-300 md:text-current'
                : 'text-[#9a4f25] md:text-current'
                }`}
            />
          ),
          ariaLabel: `Navigate to ${link.label} section`,
        };
      }),
    ],
    [isDarkNav]
  );

  // Interactive spinning Brand Logo with live availability indicator
  const brandLogo = useMemo(
    () => (
      <div className="relative flex h-full w-full items-center justify-center">
        <RiCodeSSlashLine
          className={`h-5 w-5 transition-colors duration-300 ${isDarkNav
            ? 'text-cyan-300 md:text-white md:group-hover/logo:text-cyan-300'
            : 'text-[#9a4f25] md:text-[#1a130e] md:group-hover/logo:text-[#9a4f25]'
            }`}
        />
        {NAV_BRAND.statusActive && (
          <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span
              className={`relative inline-flex h-2.5 w-2.5 rounded-full border bg-emerald-500 ${isDarkNav ? 'border-[#071a21]' : 'border-white'
                }`}
            />
          </span>
        )}
      </div>
    ),
    [isDarkNav]
  );

  // Rich footer content for mobile dropdown panel
  const renderPanelFooter = useCallback(
    ({ close }) => (
      <div className="flex flex-col gap-3 font-cabinet px-1 pt-1 pb-1">
        {/* Availability Status */}
        <div className="flex items-center justify-between px-2 py-1 text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span
              className={`font-semibold uppercase tracking-[0.14em] text-[11px] ${isDarkNav ? 'text-white/75' : 'text-[#555]'
                }`}
            >
              {NAV_BRAND.status}
            </span>
          </div>
          <span
            className={`text-[11px] font-medium ${isDarkNav ? 'text-white/60' : 'text-[#777]'
              }`}
          >
            {NAV_BRAND.name}
          </span>
        </div>

        {/* Action CTA Button */}
        <a
          href={CTA_CONFIG.href}
          data-testid="nav-cta"
          onClick={(e) => {
            handleScrollTo(e, CTA_CONFIG.href);
            close?.();
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-cyan-400 py-3 px-4 font-cabinet text-xs font-bold uppercase tracking-[0.16em] text-slate-950 shadow-md transition-all duration-300 hover:bg-white"
        >
          <span>{CTA_CONFIG.label}</span>
          <FiSend className="h-3.5 w-3.5" />
        </a>

        {/* Social Links Row */}
        <div className="flex items-center justify-center gap-3 pt-1">
          {SOCIAL_LINKS.map((social) => {
            const Icon = social.icon === 'github' ? FiGithub : FiLinkedin;
            return (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.ariaLabel}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all hover:scale-105 ${isDarkNav
                  ? 'border-white/15 bg-white/5 text-cyan-300 hover:border-cyan-300/40 hover:bg-cyan-400/15'
                  : 'border-black/[0.08] bg-black/[0.02] text-[#9a4f25] hover:border-[#9a4f25]/30 hover:bg-[#9a4f25]/10'
                  }`}
              >
                <Icon className="h-4 w-4" />
              </a>
            );
          })}
        </div>
      </div>
    ),
    [handleScrollTo, isDarkNav]
  );

  const handleNavItemClick = useCallback(
    (item, _index, e) => {
      handleScrollTo(e, item.href);
    },
    [handleScrollTo]
  );

  return (
    <header
      aria-label="Primary"
      data-testid="navbar"
      className="fixed inset-x-0 top-0 z-[100] flex justify-center px-4 pt-3.5 pointer-events-none sm:px-6 sm:pt-4"
    >
      <PillNav
        logo={brandLogo}
        logoAlt={`${NAV_BRAND.name} — Back to top`}
        logoHref="#top"
        items={navItems}
        activeHref={activeHref}
        itemStyle="pill"
        hoverEffect="fill"
        indicator="dot"
        theme={navTheme}
        layout="split"
        surface="glass"
        size={isMobile ? 'md' : 'lg'}
        bounce={0.3}
        stretch={0.5}
        intro={true}
        collapse={isMobile ? 'always' : 'auto'}
        onItemClick={handleNavItemClick}
        linkComponent={CustomNavLink}
        panelFooter={renderPanelFooter}
        className="pointer-events-auto max-w-md w-full sm:max-w-none sm:w-auto"
        style={
          navTheme === 'light'
            ? isScrolled
              ? NAV_PILL_STYLE_SCROLLED_WARM
              : NAV_PILL_STYLE_WARM
            : isScrolled
              ? NAV_PILL_STYLE_SCROLLED_DARK
              : NAV_PILL_STYLE_DARK
        }
      />
    </header>
  );
};

export default Navbar;
