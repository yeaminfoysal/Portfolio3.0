// Edit this module to personalize the site and its local assistant.
// Leave unknown links empty. Only configured destinations are shown.
export const profile = {
  name: 'YF',
  role: 'Design & Development Portfolio',
  intro: 'I build interactive websites with code, motion, and real-time 3D graphics.',
  about:
    'I like the space between design and code. I sketch interfaces, build them in the browser, and refine the small interactions that make a page feel natural.',
  interests: 'Exploring light, glass, and motion on the web.',
  location: '', // e.g. 'Dhaka, Bangladesh'
  timezone: '', // e.g. 'Asia/Dhaka'
  availability: '',
  portrait: '/yf-portrait.webp',
  resume: '',
  site: process.env.NEXT_PUBLIC_SITE_URL || '',
  email: '',
  socials: [] as { name: string; href: string }[],
  tools: [
    'React',
    'TypeScript',
    'Next.js',
    'Tailwind CSS',
    'Node.js',
    'JavaScript',
    'Git',
    'Figma',
    'Three.js',
    'GSAP',
    'HTML5',
    'CSS',
    'WebGL',
    'Framer Motion',
  ],
}

export type Project = {
  name: string
  category: string
  tags: string[]
  cover: string
  mobileCover?: string
  alt: string
  concept: boolean
  challenge: string
  approach: string
  outcome: string
  website?: string
  source?: string
}

export const projects: Project[] = [
  {
    name: 'Forma Studio',
    category: 'Architecture portfolio',
    tags: ['Figma', 'Next.js', 'GSAP'],
    mobileCover: '/forma-small.webp',
    cover: '/forma.webp',
    alt: 'Sunlight across the stone façade of a courtyard house',
    concept: true,
    challenge: 'How can an architecture archive feel as spacious as the buildings it shows?',
    approach:
      'Let a single photograph set the scale. Pair each image with a short caption and keep the project index one click away.',
    outcome:
      'A gallery concept that moves from a wide architectural view to close material studies, with room for the photography to breathe.',
  },
  {
    name: 'Echo Audio',
    category: 'Product experience',
    tags: ['React', 'Three.js'],
    mobileCover: '/echo-small.webp',
    cover: '/echo.webp',
    alt: 'Graphite studio headphones on a lavender background',
    concept: true,
    challenge: 'Show how a pair of headphones feels before a listener tries them on.',
    approach:
      'Bring the ear cushions and brushed metal into close focus, then introduce fit, weight, and listening controls alongside each detail.',
    outcome:
      'An immersive product page concept with an interactive product view and a compact comparison panel.',
  },
  {
    name: 'Orbit',
    category: 'Analytics dashboard',
    tags: ['TypeScript', 'Tailwind CSS'],
    cover: '/orbit.svg',
    alt: 'Dark analytics dashboard with a blue traffic chart',
    concept: true,
    challenge: 'Make a week of traffic data easy to read at a glance.',
    approach:
      'Give the trend line the most space. Keep totals and the comparison period visible while the visitor inspects each day.',
    outcome:
      'A compact dashboard prototype with selectable date ranges and a single view of daily activity.',
  },
]

export const services = [
  {
    name: 'Interface design',
    text: 'User flows, responsive layouts, and reusable components that work together across screens.',
  },
  {
    name: 'Web development',
    text: 'Fast, accessible websites built with React and TypeScript, from the first layout to launch.',
  },
  {
    name: 'Motion & 3D',
    text: 'Interactive objects, scroll sequences, and small transitions that guide attention.',
  },
]

// Starter content. Set sample to false when you've replaced each example.
export const statistics = {
  sample: true,
  clients: 24,
  projects: 38,
  hours: 4800,
}

type Milestone = {
  date: string
  title: string
  place: string
  text: string
  tags: string[]
  sample: boolean
}

export const experience: Milestone[] = [
  {
    date: '2024 — Present',
    title: 'Software Engineer',
    place: 'Northline Software',
    text: 'Built a shared component library and redesigned the analytics workspace so teams could compare reports side by side.',
    tags: ['React', 'TypeScript', 'Next.js'],
    sample: true,
  },
  {
    date: '2022 — 2024',
    title: 'Frontend Developer',
    place: 'Pixelwave Systems',
    text: 'Worked with designers and backend engineers to turn checkout prototypes into accessible, responsive storefronts.',
    tags: ['JavaScript', 'Tailwind CSS', 'GSAP'],
    sample: true,
  },
]

export const education: Milestone = {
  date: '2018 — 2022',
  title: 'B.Sc. in Computer Science and Engineering',
  place: 'Westbridge University',
  text: 'Studied algorithms, databases, and computer graphics. For my final project, I built a browser tool that visualizes how pathfinding algorithms work.',
  tags: ['Data structures', 'Graphics', 'Algorithms'],
  sample: true,
}

export const recommendations = [
  {
    name: 'Mira Shah',
    role: 'Product Lead, Northline Software',
    quote:
      'YF noticed our customers were switching tabs just to compare two reports. A week later, we had a working split view. It’s the first thing I show in every demo.',
    sample: true,
  },
  {
    name: 'Julian Park',
    role: 'Design Director, Forma Studio',
    quote:
      'We wanted the photography to lead. YF gave the images room to breathe and made the transition from a floor plan to a finished room feel effortless.',
    sample: true,
  },
  {
    name: 'Nadia Rahman',
    role: 'Engineering Manager, Pixelwave Systems',
    quote:
      'YF brought a keyboard to our checkout review and walked us through the entire flow without a mouse. That changed how our team tests every release.',
    sample: true,
  },
]

export const sections = [
  { id: 'home', label: 'Home' },
  { id: 'stats', label: 'Statistics' },
  { id: 'projects', label: 'Projects' },
  { id: 'lab', label: 'Code Lab' },
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Tech stack' },
  { id: 'services', label: 'Services' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  ...(recommendations.length ? [{ id: 'feedback', label: 'Recommendations' }] : []),
  { id: 'assistant', label: 'Ask YF' },
  { id: 'contact', label: 'Contact' },
]

export const questions = [
  {
    prompt: 'What do you do?',
    keywords: 'who about bio yourself name introduction do role designer developer background',
    answer: profile.about,
    section: 'about',
  },
  {
    prompt: 'Show me your projects',
    keywords: 'project projects work portfolio example examples case study show design built',
    answer:
      'Take a look at ' +
      projects.map((p) => p.name + ' (' + p.category.toLowerCase() + ')').join(', ') +
      '.',
    section: 'projects',
  },
  {
    prompt: 'What tools do you use?',
    keywords:
      'stack tools skill skills tech technology technologies framework frameworks language languages code use',
    answer: 'My toolkit includes ' + profile.tools.join(', ') + '.',
    section: 'stack',
  },
  {
    prompt: 'How can I contact you?',
    keywords:
      'email contact hire reach connect available availability touch work together collaborate freelance rates pricing quote social github linkedin',
    answer: [
      profile.availability,
      profile.email
        ? 'You can reach me at ' + profile.email + '.'
        : profile.socials.length
          ? 'Use the links in Contact to reach me.'
          : 'My contact details are still to come.',
    ]
      .filter(Boolean)
      .join(' '),
    section: 'contact',
  },
  {
    prompt: 'How does the Code Lab work?',
    keywords:
      'lab animation animations javascript canvas generative code sketches sketch math helix wave bloom',
    answer:
      'Code Lab draws curves with JavaScript. Switch between Wave, Helix and Bloom, change the frequency, or pause the preview and copy the function.',
    section: 'lab',
  },
  {
    prompt: 'What services do you offer?',
    keywords: 'offer services service capabilities expertise help',
    answer: services.map((s) => s.name).join(', ') + '.',
    section: 'services',
  },
  {
    prompt: 'What experience do you have?',
    keywords: 'experience career history timeline resume cv employer company companies industry jobs',
    answer:
      experience
        .filter((e) => !e.sample)
        .map((e) => e.title + ' — ' + e.text)
        .join(' ') ||
      'I’ve worked at two software companies. The timeline currently shows sample roles and dates.',
    section: 'experience',
  },
  {
    prompt: 'Where did you study?',
    keywords: 'education university college study studies degree school cse computer science',
    answer: education.sample
      ? 'My field is Computer Science and Engineering. The university details are examples for now.'
      : education.title + ' at ' + education.place + '. ' + education.text,
    section: 'education',
  },
  {
    prompt: 'How many clients and projects have you worked with?',
    keywords: 'clients statistics stats numbers hours coding many totals',
    answer: statistics.sample
      ? 'The statistics currently show example client, project and coding hour totals.'
      : [
          statistics.clients + ' clients',
          statistics.projects + ' projects',
          statistics.hours + ' coding hours',
        ].join(', ') + '.',
    section: 'stats',
  },
  {
    prompt: 'Can I read your recommendations?',
    keywords: 'feedback reviews recommendations recommendation say testimonials references',
    answer: recommendations.every((item) => item.sample)
      ? 'The recommendations currently show sample feedback.'
      : 'You can read feedback from people I’ve worked with in Recommendations.',
    section: 'feedback',
  },
].filter((q) => sections.some((s) => s.id === q.section))
