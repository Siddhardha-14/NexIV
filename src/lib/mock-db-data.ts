import { User, Course, Module, Lesson, Task, Enrollment, Submission, Certificate, Notification } from '../types/db';

export const initialUsers: User[] = [
  {
    id: 'user-student-1',
    email: 'rajesh@skillvault.edu',
    fullName: 'Rajesh Kumar',
    profilePicUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    role: 'student',
    bio: 'Electronics & Communication Engineering student at NIT. Passionate about merging hardware with modern interface design.',
    skills: ['Electronics', 'C++', 'UI/UX Fundamentals', 'Figma'],
    createdAt: '2026-01-15T08:30:00Z'
  },
  {
    id: 'user-student-2',
    email: 'priya.sharma@gmail.com',
    fullName: 'Priya Sharma',
    profilePicUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    role: 'student',
    bio: 'Graphic designer transitioning into UI/UX. Love creating aesthetic, accessible, and user-centric web applications.',
    skills: ['Visual Design', 'Figma', 'Adobe Illustrator', 'Prototyping'],
    createdAt: '2026-02-10T10:00:00Z'
  },
  {
    id: 'user-admin-1',
    email: 'amit.prof@skillvault.edu',
    fullName: 'Dr. Amit Patel',
    profilePicUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    role: 'admin',
    bio: 'Senior Professor of ECE & Tech Lead Educator at SkillVault.',
    skills: ['Embedded Systems', 'IoT', 'Data Analytics', 'Curriculum Design'],
    createdAt: '2025-12-01T09:00:00Z'
  }
];

export const initialCourses: Course[] = [
  {
    id: 'course-uiux',
    title: 'UI/UX Design: Prototyping & Interface Systems',
    description: 'Learn modern UI/UX design from scratch. Master design systems, auto-layouts, micro-animations in Figma, and build high-fidelity interactive prototypes.',
    category: 'UI/UX',
    difficulty: 'Beginner',
    duration: '18 hours',
    thumbnailUrl: 'https://images.unsplash.com/photo-1561070791-26c113006238?w=600&auto=format&fit=crop&q=80',
    status: 'published',
    createdBy: 'user-admin-1'
  },
  {
    id: 'course-powerbi',
    title: 'Power BI Analytics: Business Intelligence Mastery',
    description: 'Import, model, transform, and visualize complex datasets. Build interactive dashboards, automate reports, and extract real-time business insights.',
    category: 'Power BI',
    difficulty: 'Intermediate',
    duration: '16 hours',
    thumbnailUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80',
    status: 'published',
    createdBy: 'user-admin-1'
  },
  {
    id: 'course-electronics',
    title: 'IoT & Smart Circuits with Arduino & ESP32',
    description: 'Dive into electronics. Learn circuit design, sensor integrations, embedded programming, and IoT communication protocols using virtual microcontrollers.',
    category: 'Electronics',
    difficulty: 'Intermediate',
    duration: '22 hours',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80',
    status: 'published',
    createdBy: 'user-admin-1'
  },
  {
    id: 'course-draft-figma',
    title: 'Advanced Figma Auto-Layout & Component Variables',
    description: 'Learn advanced design mechanics, interactive component states, variants, and design variables in Figma for complex enterprise-level UI.',
    category: 'UI/UX',
    difficulty: 'Advanced',
    duration: '8 hours',
    thumbnailUrl: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&auto=format&fit=crop&q=80',
    status: 'draft',
    createdBy: 'user-admin-1'
  }
];

export const initialModules: Module[] = [
  // UI/UX Modules
  { id: 'mod-uiux-1', courseId: 'course-uiux', title: 'Foundations of UX & Design Thinking', order: 1 },
  { id: 'mod-uiux-2', courseId: 'course-uiux', title: 'Figma Mechanics & Auto-Layout', order: 2 },
  { id: 'mod-uiux-3', courseId: 'course-uiux', title: 'Interactive Prototyping & Usability Testing', order: 3 },
  
  // Power BI Modules
  { id: 'mod-pbi-1', courseId: 'course-powerbi', title: 'Data Extraction & Power Query transformation', order: 1 },
  { id: 'mod-pbi-2', courseId: 'course-powerbi', title: 'Data Modeling & DAX Expressions', order: 2 },
  
  // Electronics Modules
  { id: 'mod-elec-1', courseId: 'course-electronics', title: 'Circuit Theory & Components', order: 1 },
  { id: 'mod-elec-2', courseId: 'course-electronics', title: 'Arduino Programming & Sensor Interfaces', order: 2 }
];

export const initialLessons: Lesson[] = [
  // UI/UX Lessons
  {
    id: 'les-uiux-1',
    moduleId: 'mod-uiux-1',
    title: 'What is UX Design? The Core Principles',
    contentType: 'video',
    contentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    duration: '12 min',
    order: 1
  },
  {
    id: 'les-uiux-2',
    moduleId: 'mod-uiux-1',
    title: 'Conducting User Research & Defining Personas',
    contentType: 'article',
    contentUrl: '#',
    duration: '15 min',
    order: 2
  },
  {
    id: 'les-uiux-3',
    moduleId: 'mod-uiux-2',
    title: 'Figma UI Basics & Vector Networks',
    contentType: 'video',
    contentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    duration: '20 min',
    order: 1
  },
  {
    id: 'les-uiux-4',
    moduleId: 'mod-uiux-2',
    title: 'Mastering Auto-Layout & Responsive Constraints',
    contentType: 'pdf',
    contentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    duration: '30 min',
    order: 2
  },
  {
    id: 'les-uiux-5',
    moduleId: 'mod-uiux-3',
    title: 'Smart Animate Transitions in Figma',
    contentType: 'video',
    contentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    duration: '18 min',
    order: 1
  },

  // Power BI Lessons
  {
    id: 'les-pbi-1',
    moduleId: 'mod-pbi-1',
    title: 'Introduction to Power BI Desktop & Query Editor',
    contentType: 'video',
    contentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    duration: '15 min',
    order: 1
  },
  {
    id: 'les-pbi-2',
    moduleId: 'mod-pbi-1',
    title: 'Data Cleaning & Column Pivoting Techniques',
    contentType: 'article',
    contentUrl: '#',
    duration: '20 min',
    order: 2
  },
  {
    id: 'les-pbi-3',
    moduleId: 'mod-pbi-2',
    title: 'Creating Relationships & Designing Data Models',
    contentType: 'video',
    contentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    duration: '22 min',
    order: 1
  },

  // Electronics Lessons
  {
    id: 'les-elec-1',
    moduleId: 'mod-elec-1',
    title: 'Fundamentals of Voltage, Current, & Resistance',
    contentType: 'video',
    contentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    duration: '10 min',
    order: 1
  },
  {
    id: 'les-elec-2',
    moduleId: 'mod-elec-1',
    title: 'Understanding Resistors, Capacitors, & Diodes',
    contentType: 'pdf',
    contentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    duration: '25 min',
    order: 2
  },
  {
    id: 'les-elec-3',
    moduleId: 'mod-elec-2',
    title: 'Programming your Arduino: Variables & Digital I/O',
    contentType: 'video',
    contentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    duration: '15 min',
    order: 1
  }
];

export const initialTasks: Task[] = [
  // UI/UX Tasks
  {
    id: 'task-uiux-1',
    courseId: 'course-uiux',
    title: 'Figma Wireframing: E-commerce Checkout Flow',
    description: 'Wireframe a multi-step checkout flow (Cart -> Shipping -> Payment -> Success) using proper constraints and spacing. Submit your Figma link inside a PDF report.',
    taskType: 'assignment',
    dueDate: '2026-06-05T23:59:59Z',
    points: 100,
    allowedTypes: ['pdf', 'zip']
  },
  {
    id: 'task-uiux-2',
    courseId: 'course-uiux',
    title: 'High-Fidelity Interactive App Mockup',
    description: 'Build a clickable app prototype in Figma with smart animations, interactive inputs, and hover states. Submit a ZIP containing screenshots and the Figma share link.',
    taskType: 'project',
    dueDate: '2026-06-15T23:59:59Z',
    points: 100,
    allowedTypes: ['zip']
  },
  
  // Power BI Tasks
  {
    id: 'task-pbi-1',
    courseId: 'course-powerbi',
    title: 'Interactive Sales Performance Dashboard',
    description: 'Connect to the provided CSV dataset, clean the data using Power Query, build a star-schema model, and design a visual executive dashboard. Submit your PBIX or PDF export.',
    taskType: 'project',
    dueDate: '2026-06-08T23:59:59Z',
    points: 100,
    allowedTypes: ['pdf', 'zip']
  },

  // Electronics Tasks
  {
    id: 'task-elec-1',
    courseId: 'course-electronics',
    title: 'Smart LED Control System with Arduino',
    description: 'Design a circuit on Tinkercad using an Arduino Uno, a breadboard, 3 LEDs, and an ultrasonic sensor. Code it so the LEDs light up sequentially based on distance. Submit a PDF report with circuit screenshot and code.',
    taskType: 'assignment',
    dueDate: '2026-06-10T23:59:59Z',
    points: 100,
    allowedTypes: ['pdf', 'zip']
  }
];

export const initialEnrollments: Enrollment[] = [
  // Student 1 (Rajesh) progress
  {
    id: 'enroll-student-1-uiux',
    studentId: 'user-student-1',
    courseId: 'course-uiux',
    status: 'enrolled',
    progressPercentage: 60,
    enrolledAt: '2026-01-20T10:00:00Z',
    completedLessons: ['les-uiux-1', 'les-uiux-2', 'les-uiux-3']
  },
  {
    id: 'enroll-student-1-pbi',
    studentId: 'user-student-1',
    courseId: 'course-powerbi',
    status: 'enrolled',
    progressPercentage: 0,
    enrolledAt: '2026-02-05T14:20:00Z',
    completedLessons: []
  },
  // Student 2 (Priya) completed UI/UX
  {
    id: 'enroll-student-2-uiux',
    studentId: 'user-student-2',
    courseId: 'course-uiux',
    status: 'completed',
    progressPercentage: 100,
    enrolledAt: '2026-02-12T11:00:00Z',
    completedLessons: ['les-uiux-1', 'les-uiux-2', 'les-uiux-3', 'les-uiux-4', 'les-uiux-5']
  }
];

export const initialSubmissions: Submission[] = [
  // Student 1 submissions
  {
    id: 'sub-student-1-uiux-1',
    taskId: 'task-uiux-1',
    studentId: 'user-student-1',
    fileUrl: '/mock-storage/checkout_flow_rajesh.pdf',
    fileName: 'checkout_flow_rajesh.pdf',
    status: 'graded',
    score: 92,
    feedback: 'Excellent work! The wireframes are clean and structural constraints are perfectly aligned. Try using auto-layout variables for more flexible sizing in future tasks.',
    submittedAt: '2026-05-10T15:30:00Z'
  },
  {
    id: 'sub-student-1-uiux-2',
    taskId: 'task-uiux-2',
    studentId: 'user-student-1',
    fileUrl: '/mock-storage/hifi_mockup_rajesh.zip',
    fileName: 'hifi_mockup_rajesh.zip',
    status: 'submitted',
    submittedAt: '2026-05-18T19:45:00Z'
  },
  // Student 2 submissions (all graded)
  {
    id: 'sub-student-2-uiux-1',
    taskId: 'task-uiux-1',
    studentId: 'user-student-2',
    fileUrl: '/mock-storage/checkout_flow_priya.pdf',
    fileName: 'checkout_flow_priya.pdf',
    status: 'graded',
    score: 96,
    feedback: 'Fabulous work on the wireframes, Priya. Visual hierarchy is extremely clear.',
    submittedAt: '2026-05-12T09:00:00Z'
  },
  {
    id: 'sub-student-2-uiux-2',
    taskId: 'task-uiux-2',
    studentId: 'user-student-2',
    fileUrl: '/mock-storage/hifi_mockup_priya.zip',
    fileName: 'hifi_mockup_priya.zip',
    status: 'graded',
    score: 98,
    feedback: 'Phenomenal micro-animations and component system! Easily a professional-grade prototype.',
    submittedAt: '2026-05-15T14:15:00Z'
  }
];

export const initialCertificates: Certificate[] = [
  {
    id: 'cert-student-2-uiux',
    studentId: 'user-student-2',
    courseId: 'course-uiux',
    status: 'approved',
    issuedDate: '2026-05-16T10:00:00Z',
    certNumber: 'SKV-2026-000104',
    qrCodeUrl: 'https://skillvault.edu/certificates/verify/cert-student-2-uiux',
    approvedBy: 'Dr. Amit Patel'
  }
];

export const initialNotifications: Notification[] = [
  {
    id: 'notif-1',
    userId: 'user-student-1',
    type: 'grade',
    message: 'Your submission for E-commerce Checkout Flow wireframe has been graded: 92/100.',
    isRead: false,
    createdAt: '2026-05-10T16:00:00Z'
  },
  {
    id: 'notif-2',
    userId: 'user-student-2',
    type: 'certificate',
    message: 'Congratulations! Your certificate for UI/UX Design course has been approved by Dr. Amit Patel.',
    isRead: true,
    createdAt: '2026-05-16T10:05:00Z'
  }
];
