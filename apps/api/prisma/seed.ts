// Add this to your existing seed.ts file
const roadmaps = [
  // Frontend Roadmap
  { title: 'How the Internet Works', description: 'Foundation of web development', category: 'frontend', difficulty: 'BEGINNER', estimatedTime: '2 weeks', order: 1, items: ['DNS', 'HTTP/HTTPS', 'Browsers', 'Hosting', 'Domain Names'], icon: 'Globe', color: 'from-blue-500 to-cyan-500' },
  { title: 'HTML', description: 'Structure of web pages', category: 'frontend', difficulty: 'BEGINNER', estimatedTime: '2 weeks', order: 2, items: ['Semantic HTML', 'Forms & Validation', 'SEO Basics', 'Accessibility'], icon: 'Code', color: 'from-orange-500 to-red-500' },
  { title: 'CSS', description: 'Styling and design', category: 'frontend', difficulty: 'BEGINNER', estimatedTime: '4 weeks', order: 3, items: ['Flexbox', 'Grid', 'Responsive Design', 'Animations', 'SASS/SCSS', 'Tailwind CSS'], icon: 'Layout', color: 'from-blue-500 to-purple-500' },
  { title: 'JavaScript', description: 'Core programming language', category: 'frontend', difficulty: 'BEGINNER', estimatedTime: '6 weeks', order: 4, items: ['ES6+', 'DOM Manipulation', 'Async/Await', 'APIs', 'Modules'], icon: 'Code', color: 'from-yellow-500 to-orange-500' },
  { title: 'TypeScript', description: 'Type-safe JavaScript', category: 'frontend', difficulty: 'INTERMEDIATE', estimatedTime: '3 weeks', order: 5, items: ['Types', 'Interfaces', 'Generics', 'Utility Types'], icon: 'Shield', color: 'from-blue-600 to-indigo-600' },
  { title: 'React', description: 'Most popular frontend framework', category: 'frontend', difficulty: 'INTERMEDIATE', estimatedTime: '6 weeks', order: 6, items: ['Components', 'Hooks', 'State Management', 'React Router', 'Next.js'], icon: 'Code', color: 'from-cyan-500 to-blue-500' },
  { title: 'State Management', description: 'Managing application state', category: 'frontend', difficulty: 'INTERMEDIATE', estimatedTime: '3 weeks', order: 7, items: ['Redux', 'Zustand', 'Context API', 'Recoil'], icon: 'Database', color: 'from-purple-500 to-pink-500' },
  { title: 'Testing', description: 'Ensuring code quality', category: 'frontend', difficulty: 'INTERMEDIATE', estimatedTime: '3 weeks', order: 8, items: ['Jest', 'React Testing Library', 'Cypress', 'Playwright'], icon: 'Target', color: 'from-green-500 to-emerald-500' },
  { title: 'Web Performance', description: 'Optimizing for speed', category: 'frontend', difficulty: 'ADVANCED', estimatedTime: '3 weeks', order: 9, items: ['Lazy Loading', 'Code Splitting', 'Caching', 'Core Web Vitals'], icon: 'Zap', color: 'from-red-500 to-orange-500' },
  
  // Backend Roadmap
  { title: 'Node.js', description: 'JavaScript runtime', category: 'backend', difficulty: 'INTERMEDIATE', estimatedTime: '4 weeks', order: 1, items: ['Event Loop', 'NPM', 'File System', 'HTTP Module'], icon: 'Server', color: 'from-green-500 to-emerald-500' },
  { title: 'Express.js', description: 'Web framework for Node.js', category: 'backend', difficulty: 'INTERMEDIATE', estimatedTime: '3 weeks', order: 2, items: ['Routing', 'Middleware', 'REST APIs', 'Error Handling'], icon: 'Layout', color: 'from-gray-500 to-slate-500' },
  { title: 'Databases', description: 'Data storage solutions', category: 'backend', difficulty: 'INTERMEDIATE', estimatedTime: '4 weeks', order: 3, items: ['PostgreSQL', 'MongoDB', 'Prisma ORM', 'SQL'], icon: 'Database', color: 'from-blue-500 to-indigo-500' },
  { title: 'Authentication', description: 'User identity management', category: 'backend', difficulty: 'INTERMEDIATE', estimatedTime: '3 weeks', order: 4, items: ['JWT', 'OAuth', 'Session Management', 'Bcrypt'], icon: 'Key', color: 'from-purple-500 to-pink-500' },
  { title: 'API Design', description: 'Building robust APIs', category: 'backend', difficulty: 'INTERMEDIATE', estimatedTime: '3 weeks', order: 5, items: ['RESTful APIs', 'GraphQL', 'OpenAPI', 'API Versioning'], icon: 'Network', color: 'from-amber-500 to-orange-500' },
  
  // DevOps Roadmap
  { title: 'Git & Version Control', description: 'Source code management', category: 'devops', difficulty: 'BEGINNER', estimatedTime: '2 weeks', order: 1, items: ['Git Commands', 'Branching', 'Merging', 'GitHub/GitLab'], icon: 'GitBranch', color: 'from-orange-500 to-red-500' },
  { title: 'Docker', description: 'Containerization', category: 'devops', difficulty: 'INTERMEDIATE', estimatedTime: '3 weeks', order: 2, items: ['Dockerfile', 'Docker Compose', 'Images', 'Containers'], icon: 'Container', color: 'from-blue-500 to-cyan-500' },
  { title: 'Kubernetes', description: 'Container orchestration', category: 'devops', difficulty: 'ADVANCED', estimatedTime: '4 weeks', order: 3, items: ['Pods', 'Services', 'Deployments', 'Ingress'], icon: 'Container', color: 'from-indigo-500 to-purple-500' },
  { title: 'CI/CD', description: 'Continuous Integration & Deployment', category: 'devops', difficulty: 'INTERMEDIATE', estimatedTime: '3 weeks', order: 4, items: ['GitHub Actions', 'Jenkins', 'GitLab CI', 'Vercel/Netlify'], icon: 'Rocket', color: 'from-green-500 to-emerald-500' },
  { title: 'Cloud Platforms', description: 'AWS, Azure, GCP', category: 'devops', difficulty: 'ADVANCED', estimatedTime: '6 weeks', order: 5, items: ['EC2/S3', 'Lambda', 'CloudFormation', 'Terraform'], icon: 'Cloud', color: 'from-sky-500 to-blue-500' },
];

// Add to main function
for (const roadmap of roadmaps) {
  await prisma.roadmap.upsert({
    where: { id: `roadmap-${roadmap.category}-${roadmap.order}` },
    update: {},
    create: {
      id: `roadmap-${roadmap.category}-${roadmap.order}`,
      ...roadmap
    }
  });
}
console.log(`✅ Added ${roadmaps.length} roadmaps`);