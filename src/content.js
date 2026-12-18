// All page text lives here, so content edits never touch layout code.

export const profile = {
  name: 'Abhiram Nambiar',
  nameHighlight: 'pk',
  tagline: '3rd Year B.Tech CSE Student · SRM IST',
  bio: 'I study Computer Science & Engineering at SRM Institute of Science and Technology. I build data pipelines, FastAPI backends and React web apps, and I like taking a real-world problem all the way to something people actually use.',
  email: 'abhiram.nambiar44@gmail.com',
  github: 'https://github.com/abhiram-nambiar',
  githubLabel: 'github.com/abhiram-nambiar',
  linkedin: 'https://linkedin.com/in/abhiram-nambiar',
  linkedinLabel: 'linkedin.com/in/abhiram-nambiar',
  location: 'Kannur, Kerala, India',
  year: '3rd year, B.Tech CSE',
};

export const navLinks = [
  { id: 'profile', label: 'home' },
  { id: 'skills', label: 'skills' },
  { id: 'projects', label: 'projects' },
  { id: 'education', label: 'education' },
  { id: 'certifications', label: 'certs' },
  { id: 'achievements', label: 'awards' },
  { id: 'contact', label: 'contact' },
];

export const orbitChips = ['</>', '{ }', 'sql', 'api'];

// Skill names match project tags exactly, so clicking a skill can
// highlight the projects that use it.
export const skillGroups = [
  { name: 'Languages', skills: ['Python', 'C/C++', 'SQL', 'JavaScript', 'HTML/CSS'] },
  { name: 'Backend', skills: ['FastAPI', 'Node.js'] },
  { name: 'Frontend', skills: ['React', 'Vite', 'Tailwind CSS'] },
  { name: 'Databases', skills: ['MySQL', 'PostgreSQL', 'Supabase'] },
  { name: 'Data', skills: ['ETL', 'Star Schema', 'Medallion Architecture'] },
  { name: 'Tools', skills: ['Git', 'Linux', 'NumPy', 'VS Code'] },
];

export const projects = [
  {
    meta: '2024 – present',
    title: 'Metadata Warehouse',
    description: 'An enterprise metadata warehouse built on Medallion Architecture for modular, scalable data processing.',
    bullets: [
      'Engineered end-to-end automated ETL pipelines to ingest, clean, validate and load structured metadata into MySQL schemas.',
      'Designed Star Schema dimensional models to speed up analytical queries and make reporting easier.',
      'Built asynchronous FastAPI REST endpoints for high-throughput ingestion, management and downstream client integration.',
    ],
    tags: ['FastAPI', 'MySQL', 'ETL', 'Star Schema', 'Medallion Architecture', 'Python', 'JavaScript'],
    url: 'https://github.com/abhiram-nambiar',
  },
  {
    meta: '2026 – present',
    title: 'Mundakkai-Chooralmala Flood Research Data Portal',
    description: 'A central research portal giving controlled access to post-flood reports, survey datasets and GIS resources.',
    bullets: [
      'Implemented Supabase authentication with role-based access for Admin and Researcher workflows.',
      'Developed dataset, report and map modules for discovering Excel survey files and KML geospatial data.',
      'Created a responsive React interface for researchers to browse and download approved materials.',
    ],
    tags: ['React', 'Vite', 'Tailwind CSS', 'Supabase', 'PostgreSQL'],
    url: 'https://github.com/abhiram-nambiar',
  },
  {
    meta: '2025 – present',
    title: 'Open Source Library Discovery Platform',
    description: 'A web portal for discovering, filtering and evaluating curated open-source development tools.',
    bullets: [
      'Engineered client-side search indexing and multi-criteria category filtering for sub-second discovery.',
      'Built a responsive, accessible UI optimized for cross-browser and multi-device use.',
      'Standardized tool metadata structures to simplify navigation and categorization.',
    ],
    tags: ['JavaScript', 'HTML/CSS', 'Git'],
    url: 'https://github.com/abhiram-nambiar',
  },
];

export const education = {
  meta: '2024 – 2028 (expected)',
  degree: 'B.Tech – Computer Science & Engineering',
  college: 'SRM Institute of Science and Technology',
  status: 'Currently in 3rd year',
  gpa: 8.1,
  coursework: [
    'Data Structures & Algorithms',
    'Object-Oriented Programming',
    'Database Management Systems',
    'Operating Systems',
    'Computer Organization & Architecture',
    'Web Development',
  ],
};

export const certifications = [
  { year: '2024', title: 'Python for Everybody', issuer: 'Coursera – University of Michigan' },
  { year: '2024', title: 'Web Development Bootcamp', issuer: 'Udemy' },
  { year: '2024', title: 'Git & GitHub Essentials', issuer: 'GitHub Learning Lab' },
  { year: '2025', title: 'Introduction to Electronics', issuer: 'NPTEL – IIT' },
];

export const achievements = [
  { label: 'Participant', title: 'College Technical Fest', detail: 'SRM Institute of Science and Technology' },
  { label: 'Competitor', title: 'Hackathon Participant', detail: 'College level' },
  { label: 'Academic', title: 'CGPA 8.1 / 10', detail: 'Maintaining a CGPA of 8.1 at SRM IST' },
  { label: 'Open Source', title: 'Open Source Contribution', detail: 'Building the Open Source Library Discovery Platform' },
];

export const lookingFor = ['Data Engineering', 'Backend Development', 'Full-Stack Development'];
