/**
 * Editable portfolio configuration for Chintan Nakum inside the Casberry-inspired
 * dark-emerald 3D particle theme.
 */

export const SITE_CONFIG = {
  meta: {
    title: 'Chintan Nakum — Full-Stack Developer',
    description:
      'Full-Stack Developer passionate about building responsive, scalable web applications using React, TypeScript, Node.js, Express.js, MongoDB, and PostgreSQL.',
    favicon: '/assets/chintan-favicon.svg',
  },
  brand: {
    name: 'Chintan Nakum',
    monogram: 'CN',
    role: 'Full-Stack Developer',
    logoPath: '/assets/chintan-logo.svg',
    logoAlt: 'Chintan Nakum — Full-Stack Developer',
    defaultTheme: 'light',
    copyright: '© 2026 Chintan Nakum · Full-Stack Developer',
  },
  header: {
    navLinks: [
      { label: 'Work', href: '#work' },
      { label: 'About', href: '#about' },
      { label: 'Experience', href: '#experience' },
      { label: 'Skills', href: '#skills' },
    ],
    ctaLabel: "Let's Talk",
    ctaHref: '#contact',
    themeToggleLabel: 'Toggle dark and light theme',
  },
  hero: {
    statusText: 'Available for work · 2026',
    greeting: 'Hi, I am',
    headlineLines: ['Chintan Nakum', 'Full-Stack Developer'],
    subtitle:
      'Full-Stack Developer passionate about building responsive, scalable web applications using modern frontend and backend technologies.',
    primaryCtaLabel: 'See My Work',
    primaryCtaHref: '#work',
    resumeLabel: 'Download CV',
    resumeUrl: '/Chintan_Nakum_Resume.pdf',
    resumeFilename: 'Chintan_Nakum_Resume.pdf',
  },
  positioning: {
    eyebrow: 'About me',
    headingPrefix: 'I am',
    headingAccent: 'Chintan Nakum.',
    services: [
      'Full-Stack Development',
      'React & TypeScript',
      'Node.js & Express APIs',
      'TanStack Query Caching',
      'MongoDB & PostgreSQL',
      'Java & Spring Boot',
    ],
    lead: 'Building meaningful web experiences through clean code and thoughtful engineering.',
    paragraphs: [
      "I'm a Full-Stack Developer with 6+ months of practical development experience, focused on building modern, responsive, and scalable web applications. I work primarily with React, TypeScript, Node.js, Express.js, and MongoDB, turning ideas into functional products with intuitive user experiences.",
      "Through personal projects and professional experience, I've worked on e-commerce platforms, task management systems, RESTful APIs, and database-driven applications. I enjoy solving problems, writing maintainable code, and exploring better ways to build reliable software.",
    ],
    badges: ['Clean Code', 'Full-Stack Development', 'Problem Solving'],
    stats: [
      { value: '6+', label: 'Months experience' },
      { value: '5+', label: 'Projects Built' },
      { value: '100%', label: 'Code Quality' },
    ],
    portraitCaptionLocation: 'Ahmedabad, India',
  },
  experienceSummary: {
    eyebrow: 'Career',
    headingPrefix: "Where I've",
    headingAccent: 'been.',
    description:
      'Hands-on experience across internships, full-stack development, and modern web applications — always close to the metal of the interface.',
    range: '2025 → Today',
  },
  experience: [
    {
      id: 'exp-1',
      period: 'April 2026 — November 2026',
      role: 'Full-Stack Developer Intern',
      company: 'Softcoding Solution',
      description:
        'Developed a fully dynamic e-commerce storefront for Bizconnect using React, integrating APIs for products, categories, shopping cart, orders, and other store functionalities. Implemented TanStack Query for server-state management, intelligent caching, and query optimization, reducing redundant API requests and improving data loading and user experience.',
      highlights: [
        'dynamic e-commerce storefront for Bizconnect',
        'TanStack Query for server-state management, intelligent caching, and query optimization',
      ],
      technologies: ['React', 'TanStack Query', 'REST APIs', 'Caching'],
    },
    {
      id: 'exp-2',
      period: 'November 2025 — December 2025',
      role: 'MERN Stack Developer — Remote Workshop',
      company: 'Remote Workshop',
      description:
        'Completed a hands-on remote development workshop by building Taskfyer, a full-stack task management application using the MERN stack. Implemented JWT authentication, role-based access control, REST APIs, real-time task updates, and Excel-based admin reporting.',
      highlights: [
        'Taskfyer, a full-stack task management application',
        'JWT authentication, role-based access control, REST APIs',
      ],
      technologies: ['MERN Stack', 'JWT Auth', 'Node.js', 'REST APIs'],
    },
  ],
  skillsSummary: {
    eyebrow: 'Tooling & Stack',
    headingPrefix: 'Technical',
    headingAccent: 'Arsenal.',
    description:
      'Core languages, frameworks, databases, and engineering tools used to build and ship reliable full-stack software.',
  },
  skills: [
    {
      category: 'Programming Languages',
      items: ['JavaScript', 'TypeScript', 'Java', 'Python', 'SQL', 'HTML5', 'CSS3'],
    },
    {
      category: 'Frameworks & Libraries',
      items: ['React', 'Node.js', 'Express.js', 'TanStack Query', 'Tailwind CSS', 'Mongoose'],
    },
    {
      category: 'Databases',
      items: ['MongoDB', 'PostgreSQL'],
    },
    {
      category: 'Tools & Platforms',
      items: ['Git', 'GitHub', 'Postman', 'VS Code', 'Vite', 'Vercel', 'Render'],
    },
  ],
  narrative: {
    phrases: [
      { id: 'phrase-1', lines: ['Clean Code,', 'Thoughtful Craft'] },
      { id: 'phrase-2', lines: ['Scalable Web', 'Architecture'] },
      { id: 'phrase-3', lines: ['Built to', 'Perform'] },
    ],
    scrollDistanceFactor: 4,
  },
  contact: {
    headingPrefix: "Let's build something",
    headingAccent: 'extraordinary together.',
    availability: 'Available for freelance contracts & full-time roles.',
    email: 'chintannakum21@gmail.com',
    sendEmailLabel: 'Send an Email',
    resumeLabel: 'Download CV',
    resumeUrl: '/Chintan_Nakum_Resume.pdf',
    locationLabel: 'Location',
    city: 'Ahmedabad, Gujarat',
    region: 'India · Open to Remote, Hybrid & In-Office',
    socialsLabel: 'Socials',
    socials: [
      {
        id: 'github',
        label: 'GitHub',
        url: 'https://github.com/chintan21-png',
        external: true,
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/chintan-nakum-530374259/',
        external: true,
      },
      {
        id: 'email',
        label: 'Email',
        url: 'mailto:chintannakum21@gmail.com',
        external: false,
      },
    ],
  },
};
