export const NAME = 'Muhammad Shahzaib Khateeb'

export const education = {
  degree: 'Bachelor of Science in Computer Science',
  school: 'Federal Urdu University of Arts, Science & Technology (FUUAST)',
  place: 'Karachi, Pakistan',
  note: 'Four-year undergraduate Computer Science programme.',
}

export const certifications = [
  { name: 'Python Essentials 1', org: 'Cisco Networking Academy' },
  { name: 'Python Basics', org: 'Aptech', year: '2022' },
]

/* ═══════════════════════════  HACKER MODE  ═══════════════════════════ */
export const cyber = {
  roles: ['Cybersecurity Enthusiast', 'Information Security Analyst', 'Aspiring Security Researcher'],
  tagline: 'Understanding vulnerabilities. Strengthening systems. Securing the digital world.',
  intro: [
    'I am a Computer Science student focused on cybersecurity, information security, ethical hacking, and security research.',
    'My interests lie at the intersection of offensive and defensive security — vulnerability assessment, penetration testing, security monitoring, application security, and emerging AI security challenges.',
  ],
  status: 'Information Security @ Pakistan Stock Exchange',
  about: [
    'My interest in cybersecurity comes from a broader fascination with how technology works beneath the surface.',
    'I believe understanding how systems are attacked is essential to understanding how they should be protected.',
    'I am particularly interested in web application security, vulnerability assessment and penetration testing (VAPT), security operations, and the security implications of artificial intelligence.',
    'I am currently gaining practical exposure to enterprise information security environments in the Information Security department at the Pakistan Stock Exchange (PSX).',
    'My long-term goal is to develop expertise in offensive security and security research while building a strong understanding of enterprise security architecture and defensive security operations.',
  ],
  interests: [
    {
      title: 'Offensive Security',
      icon: 'sword',
      items: ['Ethical hacking', 'Vulnerability assessment', 'Penetration testing (VAPT)', 'Web application security', 'OWASP Top 10', 'Authentication & authorization weaknesses', 'API security testing'],
    },
    {
      title: 'Defensive Security',
      icon: 'shield',
      items: ['Security Operations Center (SOC)', 'Security monitoring', 'Endpoint Detection & Response (EDR)', 'Threat detection', 'Incident response', 'Active Directory security', 'Security event analysis'],
    },
    {
      title: 'Information Security',
      icon: 'lock',
      items: ['Information security governance', 'ISO/IEC 27001', 'ISO/IEC 27002', 'Security policies & controls', 'Risk assessment', 'CIA Triad'],
    },
    {
      title: 'Emerging Security Research',
      icon: 'ai',
      items: ['Artificial Intelligence security', 'AI agent vulnerabilities', 'Prompt injection', 'AI-assisted security automation', 'Securing autonomous systems', 'AppSec in AI-powered environments'],
    },
  ],
  experience: {
    role: 'Information Security',
    org: 'Pakistan Stock Exchange (PSX)',
    dept: 'Information Security',
    period: 'October 2026 – Present',
    summary: "Gaining practical exposure to enterprise information security operations within Pakistan's financial market infrastructure.",
    learning: ['Enterprise information security practices', 'Security Operations Center (SOC) workflows', 'Endpoint security & monitoring', 'Threat detection concepts', 'Information security controls', 'Security governance & risk management', 'Vulnerability management concepts'],
    objective: 'To understand how enterprise security teams monitor, investigate, and respond to potential security threats while maintaining the confidentiality, integrity, and availability of organizational systems.',
  },
  knowledge: [
    { title: 'Networking & Systems', items: ['OSI Model', 'TCP/IP fundamentals', 'DNS and HTTP/HTTPS', 'Windows operating systems', 'Active Directory fundamentals', 'Domain Controller concepts'] },
    { title: 'Application Security', items: ['HTTP security headers', 'REST API security', 'Authentication & authorization', 'Session management', 'Access control', 'Web application vulnerabilities'] },
    { title: 'Security Technologies', items: ['Endpoint Detection & Response (EDR)', 'Trend Vision One', 'Security monitoring', 'Vulnerability management', 'Security information & event analysis'] },
    { title: 'Security Frameworks', items: ['OWASP Top 10', 'ISO/IEC 27001', 'ISO/IEC 27002:2022', 'CIA Triad', 'Information security risk management'] },
  ],
  cloud: ['OWASP', 'VAPT', 'SOC', 'EDR', 'ISO 27001', 'TCP/IP', 'DNS', 'HTTPS', 'Active Directory', 'Trend Vision One', 'API Security', 'IAM', 'Threat Detection', 'Incident Response', 'CIA Triad', 'Prompt Injection', 'AI Security', 'Risk Mgmt', 'OSI', 'Session Mgmt', 'Windows', 'Access Control', 'HTTP Headers', 'ISO 27002'],
  research: [
    { file: '01_web_application_security.md', title: 'Web Application Security', body: 'Understanding how web applications expose sensitive information through improper access controls, insecure API responses, authentication weaknesses, and misconfigured security headers.' },
    { file: '02_ai_and_cybersecurity.md', title: 'AI & Cybersecurity', body: 'Exploring how artificial intelligence can be used in cybersecurity and how AI-powered systems, autonomous agents, and connected tools can introduce new attack surfaces.' },
    { file: '03_enterprise_security.md', title: 'Enterprise Security', body: 'Understanding how organizations protect their infrastructure through endpoint monitoring, security operations, access management, security controls, and incident response.' },
    { file: '04_vapt.md', title: 'Vulnerability Assessment & Penetration Testing', body: 'Developing practical knowledge of identifying, analyzing, documenting, and responsibly reporting security vulnerabilities.' },
  ],
  philosophy: [
    'Security is not just about preventing attacks. It is about understanding systems, identifying weaknesses before they become incidents, and continuously improving the security posture of an organization.',
    'I believe effective cybersecurity requires both offensive and defensive thinking.',
  ],
  future: {
    items: ['AI-driven vulnerability discovery', 'Automated security assessment', 'Securing AI agents and autonomous systems', 'Application security research', 'Intelligent threat detection'],
    aim: 'I aim to develop into a security researcher capable of combining software engineering, artificial intelligence, and cybersecurity to address emerging security challenges.',
  },
  services: [
    {
      title: 'Web Application Security Assessment',
      icon: 'shield',
      pitch: 'Find the weaknesses in your web app before attackers do.',
      items: ['OWASP Top 10 testing', 'Authentication & session checks', 'Access control testing', 'Severity-ranked report with fixes'],
      tags: ['OWASP', 'VAPT', 'AppSec'],
    },
    {
      title: 'API Security Review',
      icon: 'link',
      pitch: 'Make sure your APIs only return what they should, to whom they should.',
      items: ['Broken authorization / IDOR checks', 'Sensitive data exposure', 'Rate limiting & input validation', 'Token & auth flow review'],
      tags: ['REST', 'IAM', 'API Security'],
    },
    {
      title: 'AI Security Assessment',
      icon: 'ai',
      pitch: 'Secure your chatbots, AI agents and LLM-powered features.',
      items: ['Prompt injection & jailbreak testing', 'Data leakage & system prompt exposure', 'AI agent tool & permission review', 'OWASP Top 10 for LLM Applications'],
      tags: ['AI Security', 'LLM', 'Prompt Injection'],
    },
    {
      title: 'Security Headers & Config Audit',
      icon: 'lock',
      pitch: 'A fast, high-impact review of how your site is configured.',
      items: ['HTTP security headers', 'TLS / HTTPS setup', 'Cookie & session flags', 'Copy-paste remediation guide'],
      tags: ['HTTPS', 'CSP', 'Hardening'],
    },
    {
      title: 'WordPress & WooCommerce Hardening',
      icon: 'layers',
      pitch: 'Lock down the platform that runs your business.',
      items: ['Plugin & theme audit', 'Login & admin hardening', 'Backup & update strategy', 'Common misconfiguration fixes'],
      tags: ['WordPress', 'WooCommerce', 'Hardening'],
    },
    {
      title: 'ISO 27001 & Security Policy Support',
      icon: 'file',
      pitch: 'Practical governance support for small and growing teams.',
      items: ['ISO/IEC 27001 / 27002:2022 gap review', 'Basic risk assessment', 'Security policy templates', 'Control mapping'],
      tags: ['ISO 27001', 'GRC', 'Risk'],
    },
    {
      title: 'Security Awareness Training',
      icon: 'target',
      pitch: 'Turn your team into your first line of defense.',
      items: ['Phishing recognition', 'Password & MFA hygiene', 'Safe browsing & data handling', 'Interactive sessions'],
      tags: ['Awareness', 'Phishing', 'Training'],
    },
  ],
  process: ['Scope & written authorization', 'Recon & testing', 'Report & remediation', 'Retest & support'],
  servicesNote: 'All security testing is performed only with explicit written authorization and an agreed scope.',
  connect: 'I am interested in cybersecurity research, ethical hacking, application security, VAPT, AI security, and opportunities to collaborate on security-focused projects.',
}

/* ═══════════════════════════  DEVELOPER MODE  ═══════════════════════════ */
export const dev = {
  roles: ['Software Developer', 'AI Solutions Engineer', 'Product Strategist'],
  tagline: 'Building intelligent software. Turning ideas into practical products.',
  intro: [
    'I am a Computer Science student, software developer, and technology enthusiast focused on developing practical software solutions, AI-powered applications, and digital products.',
    'My work combines software development, artificial intelligence, automation, and product thinking — understanding real-world problems, designing technical solutions, and transforming ideas into functional applications.',
  ],
  belief: 'Technology should solve meaningful problems, not simply add complexity.',
  status: 'Founder @ Pixel Canvas',
  about: [
    'I am a software developer with experience working across web technologies, Python development, AI-driven solutions, and digital product development.',
    'My journey started with Python programming and gradually expanded into web development, full-stack applications, automation, and artificial intelligence.',
    'I have worked on independent projects and collaborated with other developers to build digital products for different use cases, including e-commerce, restaurant management, online platforms, and business automation.',
    'Beyond writing code, I am interested in system architecture, product strategy, technical research, and understanding how software can create measurable business value.',
  ],
  pixelCanvas: 'A digital solutions initiative focused on software, AI, automation, and digital experiences.',
  expertise: [
    { title: 'Programming & Development', icon: 'code', items: ['Python', 'JavaScript', 'TypeScript', 'React.js', 'Next.js', 'HTML5 & CSS3', 'REST API integration'] },
    { title: 'Backend & Data', icon: 'db', items: ['FastAPI', 'WordPress REST API', 'Headless CMS architecture', 'API integrations', 'Data processing with Pandas'] },
    { title: 'AI & Automation', icon: 'ai', items: ['AI-powered applications', 'AI agent concepts', 'Business process automation', 'Voice AI solutions', 'Data-driven product analysis'] },
    { title: 'Tools & Platforms', icon: 'tools', items: ['Git & GitHub', 'WordPress', 'WooCommerce', 'Vercel', 'cPanel', 'VS Code'] },
  ],
  cloud: ['Python', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'FastAPI', 'Pandas', 'HTML5', 'CSS3', 'REST APIs', 'Headless CMS', 'WordPress', 'WooCommerce', 'Git', 'GitHub', 'Vercel', 'cPanel', 'VS Code', 'AI Agents', 'Voice AI', 'Automation', 'API Integrations', 'Data Analysis', 'Product Strategy'],
  projects: [
    {
      title: 'Restaurant POS & Ordering Platform',
      kind: 'Live Product',
      desc: 'A restaurant-focused digital solution combining online ordering, point-of-sale functionality, and delivery management.',
      features: ['Web-based restaurant ordering', 'POS management', 'Multiple user roles & permissions', 'Rider & delivery management', 'Pickup & delivery workflows', 'Product customization & special instructions'],
      tech: ['WordPress', 'WooCommerce', 'REST API', 'POS'],
      url: 'https://pos.ghazicatering.com',
      art: 'pos',
    },
    {
      title: 'SoundzWavez',
      kind: 'Live Product',
      desc: 'A digital platform developed for an online music and radio brand, with streaming, content management and a fully responsive experience.',
      features: ['Headless CMS architecture', 'Audio streaming integration', 'Third-party API integration', 'Content management', 'Responsive web experience'],
      tech: ['Next.js', 'Headless CMS', 'Audio Streaming', 'APIs'],
      url: 'https://soundzwavez.live',
      art: 'wave',
    },
    {
      title: 'AI Product Opportunity Analyzer',
      kind: 'In Development',
      desc: 'An AI-oriented product research application that helps e-commerce businesses identify potentially profitable products.',
      features: ['Product performance analysis', 'Purchase & return data analysis', 'Geographic demand analysis', 'Low-return product identification', 'Marketing opportunity assessment', 'Data-driven recommendations'],
      tech: ['Python', 'FastAPI', 'Pandas', 'Web App'],
      art: 'chart',
    },
    {
      title: 'Voice AI Automation',
      kind: 'Exploring',
      desc: 'AI-powered voice automation solutions designed to automate business communication — including Urdu and Roman Urdu conversational interfaces.',
      features: ['Customer support', 'Appointment handling', 'Lead qualification', 'E-commerce order confirmation', 'Urdu & Roman Urdu conversations'],
      tech: ['Voice AI', 'AI Agents', 'Automation', 'NLP'],
      art: 'voice',
    },
  ],
  experience: [
    {
      role: 'Founder',
      org: 'Pixel Canvas',
      period: 'Independent Initiative',
      summary: 'A digital solutions initiative focused on:',
      points: ['Web development', 'AI-powered solutions', 'Business automation', 'Digital product development', 'Branding and digital experiences'],
    },
    {
      role: 'Python Instructor',
      org: 'Usman Kath Institute (UKIT)',
      period: 'January 2025 – Present',
      summary: 'Teaching Python programming to students in grades 5–10.',
      points: ['Teaching programming fundamentals', 'Explaining programming logic and problem-solving', 'Developing practical learning exercises', 'Introducing students to Python-based projects and AI concepts'],
    },
    {
      role: 'Online Python Tutor',
      org: 'Independent',
      period: '2021 – Present',
      summary: 'Teaching Python online to learners since 2021.',
      points: [],
    },
  ],
  approach: [
    { title: 'Problem First', body: 'Understand the problem before selecting the technology.' },
    { title: 'Engineering', body: 'Build maintainable, practical, and scalable solutions.' },
    { title: 'Product Thinking', body: 'Focus on usability, business requirements, and real-world impact.' },
  ],
  services: [
    {
      title: 'Full-Stack Web Development',
      icon: 'code',
      pitch: 'Custom web applications and dashboards, built to scale.',
      items: ['React & Next.js front-ends', 'FastAPI back-ends', 'REST API design & integration', 'Deployment on Vercel / cPanel'],
      tags: ['React', 'Next.js', 'FastAPI'],
    },
    {
      title: 'Business Websites & Headless WordPress',
      icon: 'layers',
      pitch: 'Fast, modern websites your team can still edit easily.',
      items: ['Responsive business websites', 'Headless WordPress + Next.js', 'CMS setup & content modelling', 'Performance & SEO basics'],
      tags: ['WordPress', 'Headless CMS', 'Next.js'],
    },
    {
      title: 'E-commerce & POS Systems',
      icon: 'cart',
      pitch: 'Online stores and ordering systems that run your operations.',
      items: ['WooCommerce stores', 'Online ordering platforms', 'POS & role-based dashboards', 'Delivery & rider workflows'],
      tags: ['WooCommerce', 'POS', 'Payments'],
    },
    {
      title: 'AI Integration & Agents',
      icon: 'ai',
      pitch: 'Bring practical AI into your product or workflow.',
      items: ['AI chatbots & assistants', 'AI features in existing apps', 'AI agent workflows', 'Data-driven insights'],
      tags: ['AI Agents', 'LLMs', 'Python'],
    },
    {
      title: 'Business Process Automation',
      icon: 'tools',
      pitch: 'Stop doing repetitive work by hand.',
      items: ['Workflow automation', 'API & tool integrations', 'Data processing with Pandas', 'Reports & notifications'],
      tags: ['Automation', 'Python', 'APIs'],
    },
    {
      title: 'Voice AI Solutions',
      icon: 'mic',
      pitch: 'AI voice agents that talk to your customers — in English, Urdu & Roman Urdu.',
      items: ['Customer support calls', 'Appointment booking', 'Lead qualification', 'Order confirmation'],
      tags: ['Voice AI', 'NLP', 'Urdu'],
    },
  ],
  process: ['Discover', 'Plan', 'Build & Test', 'Deliver & Support'],
  connect: 'I am interested in collaborating on software products, AI applications, automation projects, and technically challenging ideas.',
  connectLine: "Let's turn ideas into working solutions.",
}
