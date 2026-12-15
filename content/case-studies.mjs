// Case study content. Edit this file, then run `npm run build` to regenerate
// index.html's Work section and every /work/<slug>/ page.
//
// Field guide
//   slug       URL segment: /work/<slug>/
//   card       how the project appears in the Work section
//   stack      tech tags on the case study page
//   links      [{ label, url }] shown in the links row (leave empty for none)
//   images     OPTIONAL screenshots: [{ src: 'assets/images/foo.png', alt: '...', caption: '...' }]
//              Leave as [] and the image area is not rendered at all.
//   problems   OPTIONAL: [{ title, text }]; the section is hidden when empty
//   table      OPTIONAL: { caption, columns: [...], rows: [[cell, ...]] }; a cell can be
//              plain text or { text, url }
//
// Never put placeholder text in square brackets here: it would be published.

export const caseStudies = [
  {
    slug: 'sports-rules-ai-chatbot',
    title: 'Sports Rules AI Chatbot (RAG)',
    card: {
      icon: '🏏',
      visual: 'pv-chat',
      domain: 'AI Chatbot · RAG',
      summary:
        'An AI chatbot that answers rules questions for cricket, football, basketball, tennis and badminton. It uses Retrieval-Augmented Generation, so every answer is grounded in a curated knowledge base and cites its sources.',
      tags: ['React', 'FastAPI', 'RAG', 'pgvector', 'Groq'],
      links: [
        { label: 'Live demo', url: 'https://sports-rules-frontend.vercel.app/' },
        { label: 'GitHub', url: 'https://github.com/PratikPatel-bacancy/cricket-chatbot' },
      ],
    },
    stack: [
      'React 19', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Python', 'FastAPI',
      'Groq (gpt-oss-20b)', 'Cohere embeddings', 'Supabase Postgres + pgvector', 'Vercel',
    ],
    links: [{ label: 'Live demo', url: 'https://sports-rules-frontend.vercel.app/' }],
    images: [],
    overview: [
      'An AI chatbot that answers rules questions for cricket, football, basketball, tennis and badminton, plus facts about the 2026 Asian Games. It uses Retrieval-Augmented Generation (RAG), so every answer is grounded in a curated knowledge base and shows the sources it used.',
    ],
    role: 'Sole developer: I designed and built the full product, from the knowledge base and RAG pipeline to the streaming chat interface and the Vercel deployment.',
    challenge:
      'General AI models often answer sports rules from memory and confidently get details wrong, such as LBW, DRS or offside. The goal was a chatbot that answers accurately, says "I don\'t know" when the answer isn\'t in its sources, and runs entirely on free-tier services.',
    approach: [
      'Wrote a curated knowledge base of Markdown rule documents, organized by sport and by section heading.',
      'Split documents by heading, so each chunk is one complete rule, then turned each chunk into a vector with Cohere embeddings and stored it in Supabase pgvector.',
      'For every question, the backend finds the most relevant rule sections by meaning (vector similarity), removes duplicate sections, and passes only those to the AI model with strict "answer only from this context" instructions.',
      'Built a React chat interface that streams the answer token by token, shows the source sections under each reply, lets users switch sport, and saves chat sessions in the browser.',
      'Kept the last 20 messages as conversation history, so follow-up questions are understood.',
      'Deployed the FastAPI backend as a Vercel serverless function and the React frontend as a static Vercel site.',
    ],
    problems: [
      {
        title: 'Duplicate, half-cut context',
        text: 'Long rules were split into overlapping chunks that crowded out other sections. I increased chunk size and de-duplicated retrieval by section, which fixed incomplete answers.',
      },
      {
        title: 'Moving from local to live',
        text: "Serverless hosting can't run a local AI model or database, so I swapped Ollama for Groq, sentence-transformers for Cohere, and Chroma for Supabase. Because each piece sat behind a clean interface, the frontend and prompt logic didn't change.",
      },
      {
        title: 'Hosted API changes',
        text: 'A Groq model was renamed after launch. I diagnosed it from the API error and switched to an available model.',
      },
    ],
    outcome: [
      'A working, deployable AI chatbot that cites its sources and refuses to guess outside its knowledge base',
      "A pipeline that isn't tied to sports: swapping the Markdown files turns it into a chatbot for HR policies, product manuals or any document set",
    ],
  },

  {
    slug: 'ai-built-website-admin-panel',
    title: 'AI-Built Website & Admin Panel',
    card: {
      icon: '🤖',
      visual: 'pv-ai',
      domain: 'AI-Built · Claude Code + Next.js',
      summary:
        'A complete website and its admin panel built end to end with Claude Code. I directed the AI agent through planning, component generation, refactoring and debugging, then reviewed and refined the output for production quality.',
      tags: ['Claude Code', 'React.js', 'Next.js', 'Tailwind CSS'],
    },
    stack: ['Claude Code', 'React.js', 'Next.js', 'Tailwind CSS'],
    links: [],
    images: [],
    overview: [
      'A complete website and its admin panel, built end to end with Claude Code as an AI pair-developer. The project shows how AI-assisted development can take a product from idea to working code much faster, with a developer guiding and reviewing every step.',
    ],
    role: 'Lead developer: I planned the structure, directed Claude Code through each feature, and reviewed, tested and refined everything it produced.',
    challenge:
      'Build a full public website plus a working admin panel in a short timeframe, without giving up code quality, consistent design or responsive behaviour.',
    approach: [
      'Broke the product into pages, reusable components and admin features before writing any code.',
      'Used Claude Code to generate components, pages and logic feature by feature, with clear instructions for each step.',
      'Reviewed every change myself: refactored generated code, fixed bugs and kept the design consistent with Tailwind CSS.',
      'Tested the site and admin panel across devices and browsers before handing over.',
    ],
    problems: [],
    outcome: ['A complete website and admin panel, delivered end to end'],
  },

  {
    slug: 'gaming-platform',
    title: 'Gaming Platform',
    card: {
      icon: '🎮',
      visual: 'pv-gaming',
      domain: 'Gaming Platform · React',
      summary:
        'A responsive gaming dashboard and reusable UI components built from Figma designs. Integrated APIs, optimized UI performance and ensured Safari/macOS compatibility, meeting the client in daily stand-ups.',
      tags: ['React.js', 'Tailwind CSS', 'REST APIs', 'Figma'],
    },
    stack: ['React.js', 'Tailwind CSS', 'REST APIs', 'Figma'],
    links: [],
    images: [],
    overview: [
      'A responsive gaming dashboard, built from Figma designs into production-ready React modules.',
    ],
    role: 'Frontend developer: I built the UI components, integrated the APIs, and worked with the client directly in daily stand-ups.',
    challenge:
      'The dashboard had to feel fast and consistent on every screen size, and Safari/macOS compatibility was a key client requirement.',
    approach: [
      'Converted Figma designs into a library of reusable React components styled with Tailwind CSS.',
      'Integrated REST APIs for live game data and kept the UI responsive while data loaded.',
      'Optimized rendering and asset loading to improve UI performance.',
      'Tested and fixed Safari- and macOS-specific layout and behaviour issues.',
      'Reviewed progress with the client in daily stand-ups, so feedback reached the build the same day.',
    ],
    problems: [],
    outcome: [
      'A responsive gaming dashboard that works consistently across browsers, including Safari on macOS',
      'Reusable components that sped up later feature work',
    ],
  },

  {
    slug: 'e-commerce-platform',
    title: 'E-Commerce Platform',
    card: {
      icon: '🛍️',
      visual: 'pv-ecom',
      domain: 'E-Commerce · React + Material UI',
      summary:
        'Responsive product listing and checkout pages with APIs integrated for the order flow. Improved UI responsiveness and customer experience in an Agile team using Jira and Spira.',
      tags: ['React.js', 'Material UI', 'REST APIs', 'Agile'],
    },
    stack: ['React.js', 'Material UI', 'REST APIs', 'Jira', 'Spira'],
    links: [],
    images: [],
    overview: [
      'The customer-facing storefront, covering product listing, product detail and checkout pages, connected to the backend order flow.',
    ],
    role: 'Frontend developer in an Agile team: I built the shopping pages, integrated the product and order APIs, and gave the client weekly progress updates.',
    challenge:
      'Shoppers needed a smooth path from browsing to checkout on any device. Any friction or bug in the order flow would cost the client sales.',
    approach: [
      'Built responsive product listing, detail and checkout pages with React.js and Material UI.',
      'Integrated APIs for product listing and the full order flow.',
      'Tested the order flow end to end after every change, so checkout never broke.',
      'Made UI changes from client requirements and tracked every task in Jira and Spira.',
    ],
    problems: [],
    outcome: [
      'A responsive storefront with a stable product-to-checkout flow',
      'Improved UI responsiveness and a smoother customer experience',
    ],
  },

  {
    slug: 'furniture-application',
    title: 'Furniture Application',
    card: {
      icon: '🛋️',
      visual: 'pv-furniture',
      domain: 'Furniture App · React + Figma',
      summary:
        'Designed the theme mockup in Figma and built responsive showcase pages and product modules as reusable components. Delivered mobile-first UI for iPhone and Android, working closely with clients and designers.',
      tags: ['React.js', 'Bootstrap', 'Figma', 'Mobile-First'],
    },
    stack: ['Figma', 'React.js', 'Bootstrap'],
    links: [],
    images: [],
    overview: [
      'A furniture showcase application where customers browse furniture collections and product details on phone, tablet or desktop. I handled both the design and the frontend build.',
    ],
    role: 'UI/UX designer and frontend developer: I designed the theme mockup in Figma, built it in React.js, and worked directly with the client and designers in daily stand-ups.',
    challenge:
      'Furniture is a visual product, so the pages had to show products attractively and load well on every phone, including iPhone and Android devices of different sizes, with Safari on macOS fully supported.',
    approach: [
      'Designed the theme mockup in Figma and refined it with the client before development.',
      'Turned the mockup into reusable React components for showcase pages and product modules.',
      'Built mobile-first, so layouts worked on small screens first and scaled up.',
      'Tested across browsers and devices, including Safari on macOS, iPhone and Android.',
    ],
    problems: [],
    outcome: [
      'One consistent design, carried from Figma mockup to production components',
      'A mobile-first showcase that works across iPhone, Android, tablet and desktop',
    ],
  },

  {
    slug: 'real-estate-website',
    title: 'Real Estate Website',
    card: {
      icon: '🏠',
      visual: 'pv-realestate',
      domain: 'Real Estate · Web Design',
      summary:
        'Designed the Figma mockup and built it as a responsive, cross-browser website, working directly with the client.',
      tags: ['Figma', 'HTML5', 'CSS3', 'Responsive Design'],
    },
    stack: ['Figma', 'HTML5', 'CSS3'],
    links: [],
    images: [],
    overview: [
      'A property website where visitors browse listings and contact the agency. I took it from Figma design to a finished, responsive website.',
    ],
    role: "Designer and frontend developer: I created the Figma mockup, built the site, and was the client's direct point of contact.",
    challenge:
      'Property buyers browse on their phones and on desktop, so listings and photos had to look clear and load properly on every screen size and browser.',
    approach: [
      'Designed the full mockup in Figma and agreed on it with the client.',
      'Converted the design into clean, semantic HTML5 and CSS3.',
      'Built responsive layouts for listings, property detail and contact pages.',
      'Tested and fixed issues across Chrome, Firefox, Safari and Edge.',
    ],
    problems: [],
    outcome: ['A responsive, cross-browser property website delivered from design to launch'],
  },

  {
    slug: 'wordpress-websites',
    title: 'WordPress Websites',
    card: {
      icon: '🌐',
      visual: 'pv-wp',
      domain: 'WordPress · Elementor + Custom Theme',
      summary:
        'SEO-friendly business websites built with Elementor and custom themes, with on-page SEO through Yoast SEO and tracking via Google Analytics.',
      tags: ['WordPress', 'Elementor', 'Custom Theme', 'Yoast SEO'],
      links: [
        { label: 'Selbys Blind Group', url: 'https://selbysblindgroup.com.au/' },
        { label: 'Insightminds', url: 'https://insightminds.in/' },
        { label: 'Tech Lead Solution', url: 'https://techleadsolution.in/' },
        { label: 'Evaluagent', url: 'https://www.evaluagent.com/' },
        { label: 'Mavvrik', url: 'https://www.mavvrik.ai/' },
        { label: 'Cloverleaf', url: 'https://www.cloverleaf.ai/' },
        { label: 'Boombae', url: 'https://boombae.com/' },
        { label: 'Trevorsorbie', url: 'https://trevorsorbie.com/' },
      ],
    },
    stack: [
      'WordPress', 'Elementor', 'Custom themes', 'Yoast SEO', 'Google Tag Manager', 'Google Analytics',
    ],
    links: [
      { label: 'Selbys Blind Group', url: 'https://selbysblindgroup.com.au/' },
      { label: 'Insightminds', url: 'https://insightminds.in/' },
      { label: 'Tech Lead Solution', url: 'https://techleadsolution.in/' },
      { label: 'Evaluagent', url: 'https://www.evaluagent.com/' },
      { label: 'Mavvrik', url: 'https://www.mavvrik.ai/' },
      { label: 'Cloverleaf', url: 'https://www.cloverleaf.ai/' },
      { label: 'Boombae', url: 'https://boombae.com/' },
      { label: 'Trevorsorbie', url: 'https://trevorsorbie.com/' },
    ],
    images: [],
    overview: [
      'Eight live websites built on WordPress, each designed to be fast, SEO-friendly and easy for the client to update without a developer.',
    ],
    table: {
      caption: 'The eight websites',
      columns: ['Website', 'Business', 'Build'],
      rows: [
        [{ text: 'Selbys Blind Group', url: 'https://selbysblindgroup.com.au/' }, 'Window blinds, Australia', 'Elementor, Yoast SEO, GTM, Google Analytics'],
        [{ text: 'Insightminds', url: 'https://insightminds.in/' }, 'Power BI solutions', 'Elementor, Yoast SEO, GTM, Google Analytics'],
        [{ text: 'Tech Lead Solution', url: 'https://techleadsolution.in/' }, 'Home automation', 'Custom WordPress theme, GTM, Google Analytics'],
        [{ text: 'Evaluagent', url: 'https://www.evaluagent.com/' }, '—', 'WordPress'],
        [{ text: 'Mavvrik', url: 'https://www.mavvrik.ai/' }, '—', 'WordPress'],
        [{ text: 'Cloverleaf', url: 'https://www.cloverleaf.ai/' }, '—', 'WordPress'],
        [{ text: 'Boombae', url: 'https://boombae.com/' }, '—', 'WordPress, WooCommerce'],
        [{ text: 'Trevorsorbie', url: 'https://trevorsorbie.com/' }, '—', 'WordPress, WooCommerce'],
      ],
    },
    role: 'WordPress developer on each of the eight sites.',
    challenge:
      'Small and mid-sized businesses need websites that rank in search, load quickly on mobile, and can be updated by their own team.',
    approach: [
      'Built Selbys Blind Group and Insightminds with Elementor, so the clients can edit pages visually.',
      'Built Tech Lead Solution as a custom WordPress theme for full control over design and performance.',
      'Set up on-page SEO with Yoast SEO: meta titles and descriptions, clean URLs and heading structure.',
      'Added Google Tag Manager and Google Analytics so each client can track visitors and enquiries.',
      'Optimized images and page speed and tested every site on mobile.',
    ],
    problems: [],
    outcome: [
      'Eight live websites the clients manage themselves',
      'SEO and analytics in place from launch day',
    ],
  },
];
