export type Project = {
  catShort: string;
  cat: string;
  id: string;
  title: string;
  desc: string;
  githubUrl?: string;
  tags: string[];
  important?: boolean;
  context?: string;
  liveUrl?: string;
};

export type ProjectsData = {
  [category: string]: Project[];
};

export const projectsData: ProjectsData = {
  ai_ml: [
    {
      catShort: 'AI & ML',
      cat: 'Artificial Intelligence & Machine Learning',
      id: 'chronicle-mcp',
      title: 'ChronicleMCP: Local Context Server',
      desc: 'A privacy-centric Model Context Protocol (MCP) server that enables AI agents to securely query local browser history. Implements a "Shadow Copy" database engine to bypass SQLite file locks, providing agents with verifiable real-world context without cloud data exposure.',
      githubUrl: 'https://github.com/nikolasil/chronicle-mcp',
      tags: ['Python', 'AI', 'MCP', 'SQLite', 'Security'],
      important: true,
    },
    {
      catShort: 'AI & ML',
      cat: 'Artificial Intelligence & Machine Learning',
      id: 'ai-email-assistant',
      title: 'Async AI Property Assistant',
      desc: 'An industrial-grade backend service using Python Asyncio and OpenAI to automate property management. Features a concurrent workflow engine that parses tenant requests, classifies intent, and generates structured action tickets.',
      githubUrl:
        'https://github.com/nikolasil/property-management-assistant-ai',
      tags: ['Python', 'AI', 'LLMs', 'System Design'],
      important: true,
    },
    {
      catShort: 'AI & ML',
      cat: 'Artificial Intelligence & Machine Learning',
      id: 'transformer-qa-bert',
      important: true,
      title: 'Question Answering with Transformer Architectures',
      desc: 'Fine-tuned BERT and DistilBERT models for Extractive Question Answering. Performed cross-dataset validation between SQuAD 2.0 and TriviaQA, optimizing sequence lengths and memory management for Tesla P100 GPUs.',
      githubUrl: 'https://github.com/nikolasil/transformer-qa-bert-squad',
      tags: ['Python', 'AI', 'Deep Learning', 'PyTorch', 'NLP'],
      context: 'National and Kapodistrian University of Athens',
    },
    {
      catShort: 'AI & ML',
      cat: 'Artificial Intelligence & Machine Learning',
      id: 'nlp-sentiment-evolution',
      title: 'NLP Evolution: Logistic Regression to LSTMs',
      desc: 'An end-to-end comparative study of sentiment classification. Progressed from classical ML (TF-IDF, Softmax) to Deep Learning (PyTorch FFNN) and Sequential Modeling (LSTM/GRU).',
      githubUrl:
        'https://github.com/nikolasil?tab=repositories&q=nlp-sentiment-analysis',
      tags: ['Python', 'AI', 'Deep Learning', 'PyTorch', 'NLP'],
      context: 'National and Kapodistrian University of Athens',
    },
    {
      catShort: 'AI & ML',
      cat: 'Artificial Intelligence & Machine Learning',
      id: 'berkeley-pacman-master',
      title: 'Berkeley Pacman AI Suite',
      desc: 'Implementation of core AI foundations including Algorithmic Search (DFS, BFS, A*), Heuristic Design, and Adversarial Search (Minimax, Alpha-Beta Pruning, Expectimax).',
      githubUrl:
        'https://github.com/nikolasil?tab=repositories&q=Berkeley-Pacman',
      tags: ['Python', 'AI', 'Algorithms'],
      context: 'National and Kapodistrian University of Athens',
    },
  ],
  web: [
    {
      catShort: 'Web',
      cat: 'Web Applications',
      id: 'algo-pulse',
      important: true,
      title: 'Algo Pulse: Diagnostic Pathfinding Engine',
      desc: 'A high-performance algorithmic visualizer featuring real-time telemetry for Pathfinding (A*, Dijkstra, Greedy) and Tree Traversal logic. Built with TypeScript using asynchronous generators for frame-by-frame execution control and interactive weight-mapping (Mud/Walls).',
      githubUrl: 'https://github.com/nikolasil/algo-pulse',
      liveUrl: 'https://algo-pulse-peach.vercel.app/',
      tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Algorithms', 'Frontend'],
    },
    {
      catShort: 'Web',
      cat: 'Web Applications',
      id: 'web-portfolio',
      important: true,
      title: 'Engineering Portfolio',
      desc: 'A modern, responsive web portfolio built with Next.js and MUI to showcase complex software engineering projects.',
      githubUrl: 'https://github.com/nikolasil/portfolio',
      tags: [
        'Web',
        'React',
        'Frontend',
        'Next.js',
        'TypeScript',
        'Docker',
        'AWS EC2',
      ],
    },
    {
      catShort: 'Web',
      cat: 'Web Applications',
      id: 'iliopoulosrent',
      title: 'Luxury Vacation Rental Platform',
      desc: 'High-performance Next.js web platform with SSR and advanced image optimization. Focused on SEO and conversion to reduce third-party booking dependency.',
      tags: [
        'Web',
        'React',
        'Frontend',
        'Next.js',
        'TypeScript',
        'Docker',
        'AWS EC2',
      ],
    },
    {
      catShort: 'Web',
      cat: 'Web Applications',
      id: 'bidpoint-auction-platform',
      important: true,
      title: 'BidPoint Auction Platform',
      desc: 'BidPoint is a full-stack auction web platform that enables real-time bidding, item management, and personalized user experiences. Built with a focus on scalability and security, it leverages Spring Boot for a robust backend and React.js for a dynamic, responsive frontend.',
      githubUrl: 'https://github.com/nikolasil/bidpoint-auction-platform',
      tags: [
        'Web',
        'React',
        'Frontend',
        'Backend',
        'JavaScript',
        'Java Spring Boot',
        'PostgreSQL',
        'Docker',
      ],
    },
  ],
  security: [
    {
      catShort: 'Cybersecurity',
      cat: 'Cybersecurity',
      id: 'sec-eclass-attack',
      important: true,
      title: 'Defensive Patching & Pentesting',
      desc: 'Security audit of Open eClass CMS. Implemented defenses against OWASP Top 10 and conducted penetration tests for SQLi, XSS, and CSRF.',
      githubUrl: 'https://github.com/nikolasil/security-1-openeclass',
      tags: ['Web', 'Security', 'Systems', 'Docker'],
      context: 'National and Kapodistrian University of Athens',
    },
  ],
  systems: [
    {
      catShort: 'Low-Level Systems',
      cat: 'Systems Programming & Operating Systems',
      id: 'parallel-inverted-index',
      important: true,
      title: 'Parallel Inverted Search Engine',
      desc: 'A high-performance C++ search engine using a custom thread-pool and job scheduler. Implements BK-Trees for fuzzy matching and lock-free Inverted Hash Tables for near-linear scalability.',
      githubUrl: 'https://github.com/nikolasil/InvertedSearchEngine',
      tags: ['C++', 'Systems', 'Concurrency', 'Algorithms'],
      context: 'National and Kapodistrian University of Athens',
    },
    {
      catShort: 'Low-Level Systems',
      cat: 'Systems Programming & Operating Systems',
      id: 'networked-vaccine-monitor',
      important: true,
      title: 'Networked TCP Monitor System',
      desc: 'A high-concurrency distributed system over TCP/IP. Implements a thread-pooled server with a synchronized Cyclic Buffer (Producer-Consumer) for real-time parallel data ingestion.',
      githubUrl: 'https://github.com/nikolasil/vaccineMonitor_3',
      tags: ['C++', 'Systems', 'Networking', 'Concurrency'],
      context: 'National and Kapodistrian University of Athens',
    },
    {
      catShort: 'Low-Level Systems',
      cat: 'Systems Programming & Operating Systems',
      id: 'db-file-structures',
      title: 'Storage Engine: Heap & Hash Structures',
      desc: 'A low-level storage engine implementation in C. Developed custom Block-level management for Heap files and Primary/Secondary Hash Tables with overflow handling.',
      githubUrl:
        'https://github.com/nikolasil/FileStructure-BlockHeapHashFiles-SecondaryIndex',
      tags: ['C', 'Systems', 'Data Structures'],
      context: 'National and Kapodistrian University of Athens',
    },
    {
      catShort: 'Low-Level Systems',
      cat: 'Systems Programming & Operating Systems',
      id: 'os-ram-pagination',
      title: 'Virtual Memory & Pagination Simulator',
      desc: 'Architectural simulation of an MMU. Implements Hashed Page Tables and evaluates LRU vs. Second Chance (Clock) algorithms using real-world memory traces.',
      githubUrl:
        'https://github.com/nikolasil/HashedPagedTable-LRU-SecondChange',
      tags: ['C', 'Systems', 'Algorithms'],
      context: 'National and Kapodistrian University of Athens',
    },
    {
      catShort: 'Low-Level Systems',
      cat: 'Systems Programming & Operating Systems',
      id: 'ipc-shared-mem',
      title: 'IPC: Shared Memory & Semaphores',
      desc: 'Multi-process system utilizing POSIX Shared Memory and Semaphores. Features custom packet framing with checksums and thread-managed non-blocking UI.',
      githubUrl:
        'https://github.com/nikolasil/ipc-shared-memory-synchronization',
      tags: ['C', 'Systems', 'Concurrency'],
      context: 'National and Kapodistrian University of Athens',
    },
  ],
  compilers: [
    {
      catShort: 'Compilers',
      cat: 'Compilers & Language Engineering',
      id: 'comp-llvm-gen',
      important: true,
      title: 'MiniJava to LLVM IR Compiler',
      desc: 'Full compiler backend for MiniJava. Implements Virtual Tables (VTables) for dynamic dispatch, heap allocation, and automated LLVM IR generation.',
      githubUrl: 'https://github.com/nikolasil/compiler-llvm-generator',
      tags: ['Java', 'Compilers', 'Language Design'],
      context: 'National and Kapodistrian University of Athens',
    },
    {
      catShort: 'Compilers',
      cat: 'Compilers & Language Engineering',
      id: 'comp-minijava-check',
      title: 'MiniJava Semantic Analyzer',
      desc: 'Multi-pass static analysis tool. Implements a Symbol Table to handle class inheritance, method overriding, and nested scopes for type safety.',
      githubUrl: 'https://github.com/nikolasil/compiler-minijava-check',
      tags: ['Java', 'Compilers', 'Language Design'],
      context: 'National and Kapodistrian University of Athens',
    },
  ],
  data_science: [
    {
      catShort: 'Data Science',
      cat: 'Data Science & Mining',
      id: 'nyc-taxi-duration-predictor',
      title: 'NYC Taxi Geospatial Predictor',
      desc: 'End-to-end spatial-temporal regression. Uses Random Forest and K-Means to predict trip durations via geospatial outlier filtering and Manhattan distance calculations.',
      githubUrl: 'https://github.com/nikolasil/nyc-taxi-duration-predictor',
      tags: ['Python', 'Data Science', 'Algorithms'],
      context: 'National and Kapodistrian University of Athens',
    },
    {
      catShort: 'Data Science',
      cat: 'Data Science & Mining',
      id: 'vaccine-sentiment-lda',
      title: 'COVID-19 Vaccine Topic Modeling',
      desc: 'Large-scale discourse analysis using LDA to extract hidden discussion topics, optimized via Coherence Score analysis and time-series sentiment tracking.',
      githubUrl: 'https://github.com/nikolasil/vaccine-sentiment-lda-mining',
      tags: ['Python', 'Data Science', 'NLP'],
      context: 'National and Kapodistrian University of Athens',
    },
  ],
};
