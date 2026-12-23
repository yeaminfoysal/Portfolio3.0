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
  tools: ['Figma', 'React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'GSAP', 'Three.js'],
}

export const sections = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'lab', label: 'Code Lab' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'experience', label: 'Experience' },
  { id: 'assistant', label: 'Ask YF' },
  { id: 'contact', label: 'Contact' },
]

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

type Milestone = { date: string; title: string; place: string; text: string; sample?: boolean }
export const experience: Milestone[] = [
  {
    date: '2026',
    title: 'YF Portfolio',
    place: 'Personal project',
    text: 'A space to bring together web design, creative coding, and interactive 3D.',
  },
  {
    date: '2025',
    title: 'Interactive interfaces',
    place: 'Design studies',
    text: 'Prototyping product pages, visual archives, and dashboards for different screen sizes.',
    sample: true,
  },
  {
    date: '2024',
    title: 'Design & development',
    place: 'Independent study',
    text: 'Building a foundation in typography, layouts, and front-end development.',
    sample: true,
  },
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
    section: 'about',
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
    keywords: 'experience career history education timeline resume cv studies',
    answer:
      experience
        .filter((e) => !e.sample)
        .map((e) => e.title + ' — ' + e.text)
        .join(' ') || 'Check the experience timeline for details.',
    section: 'experience',
  },
]
