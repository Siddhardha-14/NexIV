export interface User {
  id: string;
  email: string;
  fullName: string;
  profilePicUrl?: string;
  role: 'student' | 'admin';
  bio?: string;
  skills?: string[];
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: 'UI/UX' | 'Power BI' | 'Electronics';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  thumbnailUrl: string;
  status: 'draft' | 'published';
  createdBy: string;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  order: number;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  contentType: 'video' | 'article' | 'pdf' | 'link';
  contentUrl: string;
  duration: string;
  order: number;
}

export interface Task {
  id: string;
  courseId: string;
  title: string;
  description: string;
  taskType: 'assignment' | 'project' | 'quiz';
  dueDate: string;
  points: number;
  allowedTypes: string[];
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  status: 'enrolled' | 'completed';
  progressPercentage: number;
  enrolledAt: string;
  completedLessons: string[]; // List of lesson IDs completed by the student
}

export interface Submission {
  id: string;
  taskId: string;
  studentId: string;
  fileUrl: string;
  fileName: string;
  status: 'submitted' | 'graded' | 'needs-revision';
  score?: number;
  feedback?: string;
  submittedAt: string;
}

export interface Certificate {
  id: string;
  studentId: string;
  courseId: string;
  status: 'pending' | 'approved' | 'rejected';
  issuedDate?: string;
  certNumber: string;
  qrCodeUrl?: string;
  approvedBy?: string;
  rejectionReason?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
