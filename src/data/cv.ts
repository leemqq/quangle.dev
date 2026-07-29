/**
 * Quang Le's CV, transcribed from his résumé.
 *
 * CONTENT RULE: nothing may be added here that is not on the résumé. No
 * invented employers, titles, dates, metrics, side projects, talks or
 * publications. His phone number is on the résumé and is deliberately excluded
 * from this file and from the site — see README, "Content rules".
 */

export interface SkillGroup {
  name: string;
  /**
   * Prose framing for the group. Anything sentence-length belongs here rather
   * than in `items` — the CV page renders items as short chips, and a sentence
   * in a chip reads badly.
   */
  summary: string;
  /** Short names only: a technology, a library, a tool. */
  items: readonly string[];
}

export interface Role {
  title: string;
  organisation: string;
  location: string;
  /** Human-readable, e.g. `March 2022`. */
  start: string;
  /** `Present` for the current role. */
  end: string;
  highlights: readonly string[];
}

export interface Education {
  qualification: string;
  institution: string;
  location: string;
  start: string;
  end: string;
  detail: readonly string[];
}

export const SKILLS: readonly SkillGroup[] = [
  {
    name: 'Python',
    summary:
      'Four years, across Django, Flask and FastAPI — REST and async endpoints, and moving MVC codebases to async architectures. PEP 8 throughout, with type hinting and static analysis.',
    items: [
      'Django',
      'Flask',
      'FastAPI',
      'SQLAlchemy',
      'psycopg2',
      'Pydantic',
      'Celery',
      'PyJWT',
      'Pandas',
      'NumPy',
      'OpenCV',
      'PyPDF2',
      'fasttext',
      'Gunicorn',
      'Pytest',
      'unittest',
    ],
  },
  {
    name: 'JavaScript and TypeScript',
    summary: 'Four years, more than three of them on React, plus Node back ends.',
    items: [
      'React',
      'Redux',
      'RxJS',
      'Svelte',
      'Next.js',
      'Gatsby',
      'Material UI',
      'Bootstrap',
      'Express.js',
      'NestJS',
    ],
  },
  {
    name: 'AI and LLM tooling',
    summary:
      'Integrating Google Gemini and the Anthropic Claude API into production workflows, and building and deploying MCP (Model Context Protocol) servers for tool-augmented LLM interactions. AI-assisted development with Claude Code and Cursor.',
    items: ['Google Gemini', 'Anthropic Claude API', 'MCP servers', 'Claude Code', 'Cursor'],
  },
  {
    name: 'Databases',
    summary:
      'Schema design and performance work — N+1 query elimination, complex conditions and indexing.',
    items: ['SQL Server', 'PostgreSQL', 'MongoDB'],
  },
  {
    name: 'Infrastructure and messaging',
    summary:
      'Search, queues, caching, transport and the environments it all runs in — including the full ELK stack and push transports from server-sent events to long and short polling.',
    items: [
      'Elasticsearch',
      'Logstash',
      'Kibana',
      'RabbitMQ',
      'Server-sent events',
      'WebSockets',
      'Long and short polling',
      'Redis',
      'Memcached',
      'Linux',
      'Docker',
      'Dev Containers',
    ],
  },
];

export const ROLES: readonly Role[] = [
  {
    title: 'Backend Engineer',
    organisation: 'SDS Manager',
    location: 'Norway',
    start: 'March 2022',
    end: 'Present',
    highlights: [
      'Optimised SQL queries, improving page load speed by 400%.',
      'Hardened a complex safety data sheet extraction pipeline to roughly 95% accuracy.',
      'Customised Elasticsearch scoring to handle user misspellings and improve search relevance.',
      'Migrated statistical and analytical APIs to Redis, cutting database load by 60%.',
      'Built real-time data synchronisation, raising data freshness by 90%.',
      'Set up logging and monitoring with Kibana and Logstash, cutting issue resolution time by 80%.',
      'Built a feature-rich CMS on Wagtail (Django) with GraphQL.',
      'Integrated Gemini and Claude to automate workflows.',
      'Designed and implemented MCP servers.',
      'Adopted Claude Code and Cursor to increase delivery speed.',
    ],
  },
  {
    title: 'Software Engineer Intern',
    organisation: 'Netpower AS',
    location: 'Ho Chi Minh City',
    start: 'January 2022',
    end: 'March 2022',
    highlights: [
      'Built full-stack marketplace applications for international clients with Node.js, React, Java Spring and Python.',
      'Used Elasticsearch to improve search performance.',
      'Applied caching and Redis.',
      'Used RabbitMQ for queueing.',
      'Implemented RBAC and ABAC access control.',
    ],
  },
];

export const EDUCATION: readonly Education[] = [
  {
    qualification: 'BSc Computer Science',
    institution: 'Open University',
    location: 'Ho Chi Minh City',
    start: 'September 2020',
    end: 'June 2023',
    detail: [
      'GPA 3.5 / 4.',
      'Coursework: data structures, algorithms, database systems, software engineering, web development and artificial intelligence.',
    ],
  },
];
