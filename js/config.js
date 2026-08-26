/**
 * =========================================================================
 * SITE CONFIG  (seed content + data model)
 * -------------------------------------------------------------------------
 * Central data configuration for the entire portfolio. Every field here is
 * editable from the Admin Panel — nothing user-facing is hardcoded in the
 * components. This object is the initial SEED: on first load (or after a
 * schemaVersion bump) js/store.js copies it into the reactive store, and
 * from then on the Admin Panel is the source of truth (localStorage, or
 * Supabase when configured).
 * =========================================================================
 */
const SITE_CONFIG = {
  // Bump this whenever the seed SHAPE below changes so returning visitors
  // (who hold an older copy in localStorage) get re-seeded by js/store.js.
  schemaVersion: 4,

  brand: {
    logoText: "DS/AI",
  },

  nav: {
    ctaLabel: "LET'S TALK",
    ctaHref: "#/contact",
    links: [
      { label: "Home", href: "#/", visible: true },
      { label: "About", href: "#/about", visible: true },
      { label: "Projects", href: "#/projects", visible: true },
      { label: "Skills", href: "#/skills", visible: true },
      { label: "Leadership", href: "#/leadership", visible: true },
      { label: "Certifications", href: "#/certifications", visible: true },
      { label: "Contact", href: "#/contact", visible: true },
    ],
  },

  hero: {
    eyebrow: "DATA SCIENCE & AI RESEARCHER",
    tag: "CODE WITH CHARACTER",
    name: "ARYAN MISHRA",
    // Concise personal biography revealed by the one-time hero typewriter.
    // This is a personal introduction — not a resume.
    bio: "I'm Aryan Mishra, an Integrated M.Tech student in Computational & Data Science at VIT Bhopal. I work at the intersection of artificial intelligence and computer vision — training models that learn to see, reason, and make sense of messy real-world data. I like building things that turn raw information into something genuinely useful, from medical-imaging pipelines to full-stack platforms, and I'm drawn to work where research meets a real product.",
    // Legacy fallback (kept so older code paths still render text).
    bioCard: "Extracting intelligence from chaos. Building machine learning models, computer vision pipelines, and data-driven systems that make an impact.",
    availability: "Open to research & internship collaborations",
    primaryCta: {
      label: "EXPLORE MODELS",
      href: "#/projects",
    },
  },

  idCard: {
    institute: "VIT",
    instituteSub: "BHOPAL",
    url: "www.vitbhopal.ac.in",
    name: "ARYAN MISHRA",
    regNo: "24MEI10091",
    status: "DAY SCHOLAR (NL)",
    photo: "assets/images/portrait.png",
    // Editable social links shown on the reverse of the ID card.
    socials: {
      github: "https://github.com/aryanbtd36",
      linkedin: "https://www.linkedin.com/in/aryan-mishra62/",
      instagram: "https://www.instagram.com/aryan_mishra62/",
      email: "aryanmishra8113@gmail.com",
    },
  },

  ticker: {
    items: ["PYTORCH", "SCIKIT-LEARN", "SQL", "OPENCV", "YOLO"],
    separator: " · ",
  },

  contact: {
    heading: "Have a dataset problem worth solving?",
    email: "aryanmishra8113@gmail.com",
    ctaLabel: "SEND MESSAGE",
    availability: "Currently open to research & internship collaborations.",
    socials: {
      github: "https://github.com/aryanbtd36",
      linkedin: "https://www.linkedin.com/in/aryan-mishra62/",
      instagram: "https://www.instagram.com/aryan_mishra62/",
    },
  },

  about: {
    heading: "About Me",
    // Large personal lead paragraph (editorial hero of the section).
    lead: "I'm an Integrated M.Tech student in Computational & Data Science at VIT Bhopal, building at the point where machine learning meets real, working systems.",
    // Supporting body copy — strong paragraph hierarchy, comfortable reading.
    body: "Most of my time goes into training deep-learning models, shaping computer-vision pipelines, and turning messy, real-world data into something dependable. I care about the whole path from a rough idea to a system people can actually rely on — the modelling, the engineering around it, and the details that make it trustworthy. Outside of models, I lead student technical communities, which keeps me building with and for other people.",
    // "What I Work On" areas of interest.
    workAreas: [
      "Artificial Intelligence",
      "Computer Vision",
      "Data Science",
      "Software Engineering",
    ],
    // Kept for backward-compatible fallbacks (hero/older code).
    narrative: "I'm an Integrated M.Tech student in Computational & Data Science at VIT Bhopal, working where machine learning meets real systems — training deep learning models, building computer vision pipelines, and turning messy data into something dependable.",
  },

  education: [
    {
      degree: "Integrated M.Tech CSE — Computational & Data Science",
      institution: "VIT Bhopal",
      duration: "2024 - 2029",
    },
  ],

  // Active resume served by every "Download Résumé" button on the site.
  resume: {
    label: "Download Résumé",
    activeUrl: "",
    versions: [],
  },

  projects: [
    {
      id: "bone-fracture",
      title: "Bone Fracture Detection & Localization System",
      description: "An advanced computer vision system leveraging YOLOv8 and CLAHE preprocessing for high-accuracy fracture localization on X-ray scans, built with PyTorch and OpenCV.",
      tags: ["YOLO", "CLAHE", "PyTorch", "OpenCV"],
      githubUrl: "https://github.com/aryanbtd36/bone-fracture-detection",
      liveUrl: "",
      github: "https://github.com/aryanbtd36/bone-fracture-detection",
      demo: "",
      category: "Computer Vision",
      year: "2025",
      status: "Completed",
      featured: true,
      published: true,
      order: 1,
      role: "Solo — ML Engineer",
      duration: "2025",
      overview: "A deep-learning pipeline that detects and localizes bone fractures directly on X-ray images, drawing bounding boxes around suspected fracture sites to support faster radiological review.",
      problem: "Fractures on plain radiographs are easy to miss under time pressure, and subtle hairline breaks are especially hard to spot. The goal was a model that reliably flags and locates likely fracture regions rather than only classifying an image as broken or not.",
      solution: "X-rays are pre-processed with CLAHE to lift local contrast and make fracture edges more legible, then passed through a YOLO-based detector trained to output tight bounding boxes around fracture sites. The detection framing gives clinicians a visual, localized signal instead of an opaque yes/no.",
      features: [
        "CLAHE contrast enhancement tuned for radiographs",
        "YOLO object-detection head for precise fracture localization",
        "Bounding-box overlays that highlight suspected regions",
        "Modular preprocessing → inference → visualization pipeline",
      ],
      architecture: "Images flow through an OpenCV preprocessing stage (grayscale normalization + CLAHE), into a PyTorch-backed YOLO detector, and out to a visualization layer that renders labelled bounding boxes for review.",
      stack: ["Python", "PyTorch", "YOLOv8 / v11", "OpenCV", "CLAHE", "NumPy"],
      challenges: "Balancing sensitivity against false positives on subtle fractures, and adapting preprocessing so the detector generalized across images captured under different exposure conditions.",
      results: "The system produces clear, localized fracture overlays that make suspected sites immediately visible, and the detection-based framing proved far more useful for review than plain image-level classification.",
      contribution: "Sole author — dataset preparation, preprocessing design, model training and tuning, and the visualization pipeline.",
      images: [],
    },
    {
      id: "aura-estate",
      title: "Aura Estate",
      description: "A premium modern real estate web application featuring interactive mapping, visual search, and custom property filters built entirely with vanilla web technologies.",
      tags: ["HTML5", "CSS3", "JavaScript"],
      githubUrl: "https://github.com/aryanbtd36/aura-estate",
      liveUrl: "",
      github: "https://github.com/aryanbtd36/aura-estate",
      demo: "",
      category: "Web / Full-Stack",
      year: "2025",
      status: "Completed",
      featured: true,
      published: true,
      order: 2,
      role: "Solo — Front-end Developer",
      duration: "2025",
      overview: "A polished real-estate browsing experience with interactive mapping, visual search and custom filters, built entirely with vanilla web technologies to keep it fast and dependency-free.",
      problem: "Most property-search interfaces feel cluttered and slow. The aim was a clean, premium browsing experience that stays responsive without leaning on a heavy framework.",
      solution: "A hand-built front end using semantic HTML, modern CSS and vanilla JavaScript, with interactive map integration and a flexible filtering system so users can narrow listings by the criteria that matter to them.",
      features: [
        "Interactive property mapping",
        "Visual search with custom, composable filters",
        "Responsive, mobile-first layout",
        "Zero-framework, dependency-free front end",
      ],
      architecture: "A component-structured static front end: presentation in CSS design tokens, interactivity in modular vanilla-JS handlers, and map/listing data wired through a lightweight client-side layer.",
      stack: ["HTML5", "CSS3", "JavaScript"],
      challenges: "Delivering a genuinely premium feel — smooth interactions, considered layout and filtering — without the convenience of a component framework or build step.",
      results: "A fast, smooth listings experience that looks and feels like a modern product while remaining fully static and easy to host anywhere.",
      contribution: "Sole author — design, layout, interaction logic and map/filter integration.",
      images: [],
    },
  ],

  skills: {
    "Artificial Intelligence": ["PyTorch", "YOLO Frameworks", "Scikit-Learn"],
    "Computer Vision": ["OpenCV", "CLAHE Preprocessing", "Object Detection"],
    "Data & Systems": ["Python", "SQL", "Pandas", "NumPy", "Git", "Docker"],
  },

  leadership: [
    {
      id: "matrix-club",
      role: "Joint Secretary",
      organization: "The Matrix Club (VIT Bhopal)",
      duration: "Aug 2026 — Present",
      published: true,
      order: 1,
      description: "Driving technical events, hackathons, and AI-focused workshops for a growing community of student developers.",
      roleProgression: [
        { role: "Core Member", duration: "Jan 2026 - Aug 2026" },
        { role: "Joint Secretary", duration: "Aug 2026 - Present" },
      ],
      storyNarrative: "Wired operational workflows and logistical execution for college-level techfests and hackathons. Hosted specialized seminars in deep learning deployment and coordinated collaborative projects across student groups.",
      responsibilities: [
        "Plan and run technical events, hackathons and workshops",
        "Coordinate teams and logistics across student groups",
        "Host sessions on applied AI and deep-learning deployment",
      ],
      achievements: [
        "Promoted from Core Member to Joint Secretary",
        "Grew participation across flagship technical events",
      ],
      skillsDeveloped: ["Event operations", "Team leadership", "Public speaking"],
      mediaGallery: [
        { id: "mg-1", type: "image", url: "assets/images/matrix-match.png", caption: "Matrix Match - Code Clash Arena", order: 0 },
        { id: "mg-2", type: "image", url: "assets/images/techfest-ops.png", caption: "Techfest Operations Command Center", order: 1 },
      ],
      gallery: [
        { url: "assets/images/matrix-match.png", caption: "Matrix Match - Code Clash Arena" },
        { url: "assets/images/techfest-ops.png", caption: "Techfest Operations Command Center" },
      ],
      documents: [
        { type: "Promotion Letter", title: "Joint Secretary Promotion Letter", url: "assets/images/matrix-letter.png" },
      ],
      videos: [],
    },
    {
      id: "eureka-club",
      role: "Lead — Event Management Team",
      organization: "The Eureka Club (VIT Bhopal)",
      duration: "Aug 2026 — Present",
      published: true,
      order: 2,
      description: "Organized large-scale academic contests, panel discussions, and project exhibitions, driving strong student engagement.",
      roleProgression: [
        { role: "Core Member", duration: "Oct 2025 - Mar 2026" },
        { role: "Co-Lead", duration: "Mar 2026 - Aug 2026" },
        { role: "Lead", duration: "Aug 2026 - Present" },
      ],
      storyNarrative: "Spearheaded student technical workshops, hackathons, and scientific research initiatives. Wrote event manuals and established judging grids for collegiate project exhibitions.",
      responsibilities: [
        "Lead the event-management team end to end",
        "Author event manuals and judging rubrics",
        "Run academic contests and project exhibitions",
      ],
      achievements: [
        "Advanced from Core Member to Co-Lead to Lead",
        "Established repeatable judging and event playbooks",
      ],
      skillsDeveloped: ["Program management", "Documentation", "Judging design"],
      mediaGallery: [
        { id: "mg-3", type: "image", url: "assets/images/eureka-workshop.png", caption: "Data Science Hands-on Workshop", order: 0 },
      ],
      gallery: [
        { url: "assets/images/eureka-workshop.png", caption: "Data Science Hands-on Workshop" },
      ],
      documents: [
        { type: "Appreciation Letter", title: "Outstanding Coordinator Certificate", url: "assets/images/eureka-cert.png" },
      ],
      videos: [],
    },
    {
      id: "vidya-vihar",
      role: "School Leader (Head Boy) & Student Coordinator",
      organization: "Vidya Vihar Residential School",
      duration: "2023 — 2024",
      published: true,
      order: 3,
      description: "Represented the student body, managed prefectural boards, and coordinated school-wide sports and cultural events.",
      roleProgression: [
        { role: "School Leader / Head Boy", duration: "July 2023 - May 2024" },
        { role: "Student Coordinator", duration: "July 2023 - May 2024" },
      ],
      storyNarrative: "Administered student council meetings, maintained discipline guidelines, and led the regional basketball sports team to divisional finals.",
      responsibilities: [
        "Represent the student body and lead the prefectural board",
        "Coordinate school-wide sports and cultural events",
      ],
      achievements: [
        "Served as Head Boy and Student Coordinator",
        "Led the regional basketball team to divisional finals",
      ],
      skillsDeveloped: ["Leadership", "Discipline", "Team coordination"],
      mediaGallery: [],
      gallery: [],
      documents: [],
      videos: [],
    },
  ],

  certifications: [
    {
      id: "google-analytics",
      title: "Google Advanced Data Analytics Professional Certificate",
      issuer: "Coursera / Google",
      credentialId: "GADA-102938",
      date: "2025",
      published: true,
      order: 1,
      verifyUrl: "",
      verificationUrl: "",
      description: "Professional certificate covering the full advanced analytics workflow — from Python programming and statistics through regression and machine-learning pipelines.",
      competencies: ["Python Programming", "Statistical Analysis", "Regression Models", "Machine Learning Pipeline"],
      imageUrl: "assets/images/google-cert.png",
      image: "assets/images/google-cert.png",
    },
    {
      id: "iit-kgp-ai",
      title: "Artificial Intelligence Workshop Certificate",
      issuer: "IIT Kharagpur",
      credentialId: "IITKGP-AI-8291",
      date: "2024",
      published: true,
      order: 2,
      verifyUrl: "",
      verificationUrl: "",
      description: "Workshop credential from IIT Kharagpur covering foundational AI — neural networks, state-space search and heuristic algorithms.",
      competencies: ["Artificial Neural Networks", "State Space Search", "Heuristics", "Search Algorithms"],
      imageUrl: "assets/images/iit-cert.png",
      image: "assets/images/iit-cert.png",
    },
    {
      id: "vityarthi-dl",
      title: "Deep Learning Specialist Certification",
      issuer: "Vityarthi",
      credentialId: "VITYARTHI-DL-9938",
      date: "2025",
      published: true,
      order: 3,
      verifyUrl: "",
      verificationUrl: "",
      description: "Specialist certification in deep learning spanning convolutional and recurrent architectures, the TensorFlow API and modern optimization methods.",
      competencies: ["Convolutional Networks", "Recurrent Networks", "TensorFlow API", "Optimization Methods"],
      imageUrl: "assets/images/vityarthi-cert.png",
      image: "assets/images/vityarthi-cert.png",
    },
    {
      id: "ncc-cert",
      title: "National Cadet Corps NCC 'B' Certificate",
      issuer: "National Cadet Corps (NCC)",
      credentialId: "NCC-B-32918",
      date: "2023",
      published: true,
      order: 4,
      verifyUrl: "",
      verificationUrl: "",
      description: "National Cadet Corps 'B' certificate recognizing leadership, discipline, drill and field-craft training.",
      competencies: ["Leadership Development", "Discipline & Drill", "Field Craft", "Civic Awareness"],
      imageUrl: "assets/images/ncc-cert.png",
      image: "assets/images/ncc-cert.png",
    },
  ],

  // Global site settings managed from the Admin Panel.
  siteSettings: {
    footer: {
      text: "© 2026 Aryan Mishra",
      note: "Designed & engineered from scratch.",
    },
    // Home section order + visibility. home.js reads this defensively and
    // falls back to this exact order if the field is missing.
    sections: [
      { key: "about", label: "About", visible: true },
      { key: "projects", label: "Projects", visible: true },
      { key: "skills", label: "Skills", visible: true },
      { key: "leadership", label: "Leadership", visible: true },
      { key: "certifications", label: "Certifications", visible: true },
      { key: "contact", label: "Contact", visible: true },
    ],
  },
};

// Exposed as global
window.SITE_CONFIG = SITE_CONFIG;
