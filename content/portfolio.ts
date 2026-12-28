// Edit this module to personalize the site and its local assistant.
// Leave unknown links empty. Only configured destinations are shown.
export const profile = {
  name: 'Hello World',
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
  group: 'Web apps' | 'E-commerce' | 'Websites'
  category: string
  summary: string
  color: string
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
    name: 'Orbit',
    group: 'Web apps',
    category: 'Analytics dashboard',
    summary: 'Compare weekly traffic and see where visitors come from.',
    tags: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    color: '#779fff',
    cover: '/projects/orbit.webp',
    mobileCover: '/projects/orbit-small.webp',
    alt: 'Orbit dashboard comparing two weeks of traffic alongside a chart of visitor sources',
    concept: true,
    challenge: 'Did traffic grow this week, and where did the extra visitors come from?',
    approach:
      'Use one date range for the entire dashboard. Plot both weeks on the same chart and break down visits by source beside it.',
    outcome:
      'The Orbit concept puts daily trends, traffic sources and session length on one screen.',
  },
  {
    name: 'Echo Audio',
    group: 'E-commerce',
    category: 'Headphone store',
    summary: 'Explore wireless headphones in 3D and preview each finish.',
    tags: ['React', 'Three.js', 'Stripe'],
    color: '#bc9dff',
    cover: '/projects/echo.webp',
    mobileCover: '/projects/echo-small.webp',
    alt: 'Lavender Echo store with graphite headphones and three color swatches',
    concept: true,
    challenge: 'Help shoppers judge the fit and finish of headphones they can’t try on.',
    approach:
      'Pair a rotatable product model with close-ups of the ear cushions. Keep the selected color in sync with the cart and checkout.',
    outcome:
      'The storefront concept lets a listener inspect the controls, compare three finishes and order a pair in the chosen color.',
  },
  {
    name: 'Ridgeline',
    group: 'Websites',
    category: 'Travel guide',
    summary: 'Plan a mountain trek with daily routes and elevation profiles.',
    tags: ['Next.js', 'Mapbox', 'Sanity'],
    color: '#9bdab3',
    cover: '/projects/ridgeline.webp',
    mobileCover: '/projects/ridgeline-small.webp',
    alt: 'Dolomites hiking guide with a sunrise view of the mountains and route details',
    concept: true,
    challenge: 'A six-day hike can look manageable until you see how much climbing falls on one day.',
    approach:
      'Pair each day’s route with its distance, ascent and overnight stop. Let guides edit trail notes and publish seasonal updates from a shared CMS.',
    outcome:
      'In the Ridgeline concept, hikers can compare stages and find the toughest climb before choosing a route.',
  },
  {
    name: 'Relay',
    group: 'Web apps',
    category: 'Team workspace',
    summary: 'Assign tasks and track a product launch on a shared board.',
    tags: ['React', 'Node.js', 'PostgreSQL'],
    color: '#64ded5',
    cover: '/projects/relay.webp',
    mobileCover: '/projects/relay-small.webp',
    alt: 'Relay task board with columns for upcoming, active and completed work',
    concept: true,
    challenge: 'Two teammates can update the same task while looking at different views of a launch.',
    approach:
      'Give each task a single record. Sync changes across the board, list and timeline, and show who owns each deadline.',
    outcome:
      'The Relay concept lets a team follow a launch from the first design review through the final checkout test.',
  },
  {
    name: 'Zest',
    group: 'E-commerce',
    category: 'Subscription store',
    summary: 'Build a custom soda pack and choose a delivery schedule.',
    tags: ['Next.js', 'Shopify', 'GraphQL'],
    color: '#ffb368',
    cover: '/projects/zest.webp',
    mobileCover: '/projects/zest-small.webp',
    alt: 'Zest storefront featuring an orange soda can and a Shop the pack button',
    concept: true,
    challenge: 'Shoppers need to know how many cans still fit in a mixed pack and what it will cost.',
    approach:
      'Update the pack total as flavors change. Show the delivery interval and price together before passing the selection to Shopify checkout.',
    outcome:
      'The Zest store concept gives shoppers a running count of their picks and a choice between a single box and repeat deliveries.',
  },
  {
    name: 'Forma Studio',
    group: 'Websites',
    category: 'Architecture portfolio',
    summary: 'Browse residential projects by location, materials and year.',
    tags: ['Next.js', 'GSAP', 'Sanity'],
    color: '#e4be9d',
    cover: '/projects/forma.webp',
    mobileCover: '/projects/forma-small.webp',
    alt: 'Forma Studio project gallery featuring a sunlit stone courtyard house',
    concept: true,
    challenge: 'Let visitors move between a studio’s full archive and the details of one house without losing their place.',
    approach:
      'Keep filters in the URL, load the next photograph on demand and restore the visitor’s position when they return to the index.',
    outcome:
      'The gallery concept pairs full-width architectural photography with a searchable archive the studio can update itself.',
  },
]

// This site takes its place among the projects in the tech stack. Clear its tags to hide it.
export const thisSite: Pick<Project, 'name' | 'category' | 'color' | 'tags'> = {
  name: 'This site',
  category: 'You’re here',
  color: '#699aff',
  tags: [
    'Next.js',
    'React',
    'TypeScript',
    'JavaScript',
    'Tailwind CSS',
    'Framer Motion',
    'GSAP',
    'Three.js',
    'WebGL',
    'HTML5',
    'CSS',
    'Git',
  ],
}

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

export const testimonials = [
  {
    name: 'Mira Shah',
    role: 'Product Lead, Northline Software',
    portrait: '/testimonials/mira.webp',
    color: '#80b5ff',
    quote:
      'Yeamin noticed our customers kept switching tabs to compare reports. A week later, we had a split view.',
    highlight: 'It’s the first thing I show in every demo.',
    sample: true,
  },
  {
    name: 'Julian Park',
    role: 'Design Director, Forma Studio',
    portrait: '/testimonials/julian.webp',
    color: '#bf9dff',
    quote:
      'Open a house, flip through the photos, then go back. You’re exactly where you left off in the gallery.',
    highlight: 'Yeamin got those little details right.',
    sample: true,
  },
  {
    name: 'Nadia Rahman',
    role: 'Engineering Manager, Pixelwave Systems',
    portrait: '/testimonials/nadia.webp',
    color: '#67e3d0',
    quote:
      'Yeamin walked us through checkout using only the keyboard. We caught an issue we’d missed for months.',
    highlight: 'Now we do that before every release.',
    sample: true,
  },
]

export const sections = [
  { id: 'home', label: 'Home' },
  { id: 'stats', label: 'Statistics' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'lab', label: 'Code Lab' },
  { id: 'pixels', label: 'Code to pixels' },
  { id: 'pathfinder', label: 'Pathfinder' },
  { id: 'stack', label: 'Tech stack' },
  { id: 'services', label: 'Services' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  ...(testimonials.length ? [{ id: 'feedback', label: 'Testimonials' }] : []),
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
    prompt: 'How does Code to pixels work?',
    keywords: 'code pixels pixel dom tree paint repaint render rendering browser',
    answer:
      'Code to pixels follows one card from its HTML through the DOM tree and layout to the painted result. Change its CSS to see which layers run again.',
    section: 'pixels',
  },
  {
    prompt: 'How does Pathfinder work?',
    keywords: 'pathfinder pathfinding algorithms algorithm search bfs maze grid shortest route walls',
    answer:
      'Draw walls in Pathfinder to change the route from A to B. Compare A* with breadth-first search to see how many cells each visits on the same grid.',
    section: 'pathfinder',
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
    prompt: 'Can I read your testimonials?',
    keywords: 'feedback reviews recommendations recommendation say testimonial testimonials references',
    answer: testimonials.every((item) => item.sample)
      ? 'The Testimonials section shows sample quotes and fictional profiles.'
      : 'You can read feedback from people I’ve worked with in Testimonials.',
    section: 'feedback',
  },
].filter((q) => sections.some((s) => s.id === q.section))
