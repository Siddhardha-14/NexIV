'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Course, Module, Lesson, Task, Enrollment, Submission, Certificate, Notification } from '../types/db';
import * as mockData from '../lib/mock-db-data';

interface DbContextType {
  users: User[];
  courses: Course[];
  modules: Module[];
  lessons: Lesson[];
  tasks: Task[];
  enrollments: Enrollment[];
  submissions: Submission[];
  certificates: Certificate[];
  notifications: Notification[];
  currentUser: User | null;
  
  // Auth Operations
  loginAsUser: (userId: string) => void;
  logout: () => void;
  updateProfile: (fullName: string, bio: string, skills: string[]) => void;
  
  // Student Operations
  enrollInCourse: (courseId: string) => void;
  markLessonComplete: (courseId: string, lessonId: string) => void;
  submitTask: (taskId: string, fileName: string) => void;
  markNotificationRead: (notifId: string) => void;
  
  // Admin Operations
  addStudent: (fullName: string, email: string, courseId?: string) => void;
  removeStudent: (studentId: string) => void;
  importStudentsCSV: (csvText: string) => { success: number; failed: number; errors: string[] };
  createCourse: (course: Omit<Course, 'id' | 'createdBy' | 'status'>) => string;
  publishCourse: (courseId: string) => void;
  addModule: (courseId: string, title: string) => void;
  addLesson: (moduleId: string, lesson: Omit<Lesson, 'id'>) => void;
  addTask: (courseId: string, task: Omit<Task, 'id' | 'courseId'>) => void;
  gradeSubmission: (submissionId: string, score: number, feedback: string) => void;
  requestRevision: (submissionId: string, feedback: string) => void;
  approveCertificate: (certId: string, adminName: string) => void;
  rejectCertificate: (certId: string, reason: string) => void;
  generatePendingCertificate: (studentId: string, courseId: string) => void;
}

const DbContext = createContext<DbContextType | undefined>(undefined);

export const DbProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Load from localStorage or mockData
  useEffect(() => {
    const getLocal = <T,>(key: string, fallback: T): T => {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(`skv_${key}`);
        return stored ? JSON.parse(stored) : fallback;
      }
      return fallback;
    };

    setUsers(getLocal('users', mockData.initialUsers));
    setCourses(getLocal('courses', mockData.initialCourses));
    setModules(getLocal('modules', mockData.initialModules));
    setLessons(getLocal('lessons', mockData.initialLessons));
    setTasks(getLocal('tasks', mockData.initialTasks));
    setEnrollments(getLocal('enrollments', mockData.initialEnrollments));
    setSubmissions(getLocal('submissions', mockData.initialSubmissions));
    setCertificates(getLocal('certificates', mockData.initialCertificates));
    setNotifications(getLocal('notifications', mockData.initialNotifications));

    // Default current user is student-1
    const storedUser = getLocal<User | null>('currentUser', null);
    if (storedUser) {
      setCurrentUser(storedUser);
    } else {
      const defaultUser = mockData.initialUsers.find(u => u.id === 'user-student-1') || null;
      setCurrentUser(defaultUser);
      if (typeof window !== 'undefined') {
        localStorage.setItem('skv_currentUser', JSON.stringify(defaultUser));
      }
    }
  }, []);

  // Save helper
  const saveState = (key: string, data: any) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`skv_${key}`, JSON.stringify(data));
    }
  };

  const loginAsUser = (userId: string) => {
    const user = users.find(u => u.id === userId) || null;
    setCurrentUser(user);
    saveState('currentUser', user);
  };

  const logout = () => {
    setCurrentUser(null);
    saveState('currentUser', null);
  };

  const updateProfile = (fullName: string, bio: string, skills: string[]) => {
    if (!currentUser) return;
    const updatedUsers = users.map(u => 
      u.id === currentUser.id ? { ...u, fullName, bio, skills } : u
    );
    setUsers(updatedUsers);
    saveState('users', updatedUsers);
    
    const updatedUser = { ...currentUser, fullName, bio, skills };
    setCurrentUser(updatedUser);
    saveState('currentUser', updatedUser);
  };

  const enrollInCourse = (courseId: string) => {
    if (!currentUser) return;
    const exists = enrollments.some(e => e.courseId === courseId && e.studentId === currentUser.id);
    if (exists) return;

    const newEnrollment: Enrollment = {
      id: `enroll-${Date.now()}`,
      studentId: currentUser.id,
      courseId,
      status: 'enrolled',
      progressPercentage: 0,
      enrolledAt: new Date().toISOString(),
      completedLessons: []
    };

    const newEnrollments = [...enrollments, newEnrollment];
    setEnrollments(newEnrollments);
    saveState('enrollments', newEnrollments);

    // Add notification
    const course = courses.find(c => c.id === courseId);
    if (course) {
      triggerNotification(
        currentUser.id,
        'info',
        `Successfully enrolled in ${course.title}. Welcome to the learning path!`
      );
    }
  };

  const triggerNotification = (userId: string, type: string, message: string) => {
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      userId,
      type,
      message,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => {
      const updated = [...prev, newNotif];
      saveState('notifications', updated);
      return updated;
    });
  };

  const markLessonComplete = (courseId: string, lessonId: string) => {
    if (!currentUser) return;
    
    const updatedEnrollments = enrollments.map(e => {
      if (e.courseId === courseId && e.studentId === currentUser.id) {
        const completed = e.completedLessons.includes(lessonId)
          ? e.completedLessons
          : [...e.completedLessons, lessonId];
        
        // Find total lessons in the course
        const courseModules = modules.filter(m => m.courseId === courseId).map(m => m.id);
        const courseLessons = lessons.filter(l => courseModules.includes(l.moduleId));
        const totalLessons = courseLessons.length;
        
        const progress = totalLessons > 0 ? Math.round((completed.length / totalLessons) * 100) : 0;
        
        // Determine status
        // Course is fully completed when progress is 100% and tasks are graded
        const hasPendingTask = tasks.filter(t => t.courseId === courseId).length > 0;
        
        return {
          ...e,
          completedLessons: completed,
          progressPercentage: progress
        };
      }
      return e;
    });

    setEnrollments(updatedEnrollments);
    saveState('enrollments', updatedEnrollments);

    // Check if progress is 100% and generate pending certificate if all tasks are approved
    const enrollment = updatedEnrollments.find(e => e.courseId === courseId && e.studentId === currentUser.id);
    if (enrollment && enrollment.progressPercentage === 100) {
      checkAndGenerateCertificate(currentUser.id, courseId);
    }
  };

  const submitTask = (taskId: string, fileName: string) => {
    if (!currentUser) return;

    // Check if task exists
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Check if already submitted (if so, create a new submission or update)
    const existingSubIndex = submissions.findIndex(s => s.taskId === taskId && s.studentId === currentUser.id);
    
    const newSubmission: Submission = {
      id: existingSubIndex > -1 ? submissions[existingSubIndex].id : `sub-${Date.now()}`,
      taskId,
      studentId: currentUser.id,
      fileUrl: `/mock-storage/${fileName}`,
      fileName,
      status: 'submitted',
      submittedAt: new Date().toISOString()
    };

    let updatedSubmissions;
    if (existingSubIndex > -1) {
      updatedSubmissions = [...submissions];
      updatedSubmissions[existingSubIndex] = newSubmission;
    } else {
      updatedSubmissions = [...submissions, newSubmission];
    }

    setSubmissions(updatedSubmissions);
    saveState('submissions', updatedSubmissions);

    // Notify student
    triggerNotification(
      currentUser.id,
      'info',
      `Your submission for "${task.title}" has been uploaded successfully and is pending grading.`
    );

    // Notify admins (mocked)
    const admins = users.filter(u => u.role === 'admin');
    admins.forEach(admin => {
      triggerNotification(
        admin.id,
        'grading',
        `New task submission from ${currentUser.fullName} for "${task.title}".`
      );
    });
  };

  const markNotificationRead = (notifId: string) => {
    const updated = notifications.map(n => n.id === notifId ? { ...n, isRead: true } : n);
    setNotifications(updated);
    saveState('notifications', updated);
  };

  const addStudent = (fullName: string, email: string, courseId?: string) => {
    const newStudent: User = {
      id: `user-${Date.now()}`,
      email,
      fullName,
      role: 'student',
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...users, newStudent];
    setUsers(updatedUsers);
    saveState('users', updatedUsers);

    if (courseId) {
      const newEnrollment: Enrollment = {
        id: `enroll-${Date.now()}`,
        studentId: newStudent.id,
        courseId,
        status: 'enrolled',
        progressPercentage: 0,
        enrolledAt: new Date().toISOString(),
        completedLessons: []
      };
      const updatedEnrollments = [...enrollments, newEnrollment];
      setEnrollments(updatedEnrollments);
      saveState('enrollments', updatedEnrollments);
    }
  };

  const removeStudent = (studentId: string) => {
    const updatedUsers = users.filter(u => u.id !== studentId);
    setUsers(updatedUsers);
    saveState('users', updatedUsers);

    const updatedEnrollments = enrollments.filter(e => e.studentId !== studentId);
    setEnrollments(updatedEnrollments);
    saveState('enrollments', updatedEnrollments);

    const updatedSubmissions = submissions.filter(s => s.studentId !== studentId);
    setSubmissions(updatedSubmissions);
    saveState('submissions', updatedSubmissions);
  };

  const importStudentsCSV = (csvText: string) => {
    const rows = csvText.split('\n').filter(r => r.trim() !== '');
    if (rows.length <= 1) {
      return { success: 0, failed: 0, errors: ['CSV is empty or missing data rows.'] };
    }

    const headers = rows[0].split(',').map(h => h.trim().toLowerCase());
    const emailIndex = headers.indexOf('email');
    const nameIndex = headers.indexOf('name');
    const courseIdIndex = headers.indexOf('course_id');

    if (emailIndex === -1 || nameIndex === -1) {
      return { success: 0, failed: 0, errors: ['CSV headers must include "name" and "email" columns.'] };
    }

    let successCount = 0;
    let failedCount = 0;
    const errors: string[] = [];

    const newUsersList = [...users];
    const newEnrollmentsList = [...enrollments];

    for (let i = 1; i < rows.length; i++) {
      const cols = rows[i].split(',').map(c => c.trim());
      if (cols.length < 2) {
        failedCount++;
        errors.push(`Row ${i + 1}: Insufficient columns.`);
        continue;
      }

      const email = cols[emailIndex];
      const name = cols[nameIndex];
      const courseId = courseIdIndex > -1 ? cols[courseIdIndex] : undefined;

      if (!email || !name) {
        failedCount++;
        errors.push(`Row ${i + 1}: Name or email is empty.`);
        continue;
      }

      const emailExists = newUsersList.some(u => u.email.toLowerCase() === email.toLowerCase());
      if (emailExists) {
        failedCount++;
        errors.push(`Row ${i + 1}: Email "${email}" already exists.`);
        continue;
      }

      const newStudent: User = {
        id: `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        email,
        fullName: name,
        role: 'student',
        createdAt: new Date().toISOString()
      };

      newUsersList.push(newStudent);
      successCount++;

      if (courseId && courses.some(c => c.id === courseId)) {
        newEnrollmentsList.push({
          id: `enroll-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          studentId: newStudent.id,
          courseId,
          status: 'enrolled',
          progressPercentage: 0,
          enrolledAt: new Date().toISOString(),
          completedLessons: []
        });
      }
    }

    setUsers(newUsersList);
    saveState('users', newUsersList);
    setEnrollments(newEnrollmentsList);
    saveState('enrollments', newEnrollmentsList);

    return { success: successCount, failed: failedCount, errors };
  };

  const createCourse = (courseData: Omit<Course, 'id' | 'createdBy' | 'status'>) => {
    const courseId = `course-${Date.now()}`;
    const newCourse: Course = {
      ...courseData,
      id: courseId,
      status: 'draft',
      createdBy: currentUser?.id || 'user-admin-1'
    };

    const updated = [...courses, newCourse];
    setCourses(updated);
    saveState('courses', updated);
    return courseId;
  };

  const publishCourse = (courseId: string) => {
    const updated = courses.map(c => c.id === courseId ? { ...c, status: 'published' as const } : c);
    setCourses(updated);
    saveState('courses', updated);
  };

  const addModule = (courseId: string, title: string) => {
    const courseModules = modules.filter(m => m.courseId === courseId);
    const newModule: Module = {
      id: `mod-${Date.now()}`,
      courseId,
      title,
      order: courseModules.length + 1
    };

    const updated = [...modules, newModule];
    setModules(updated);
    saveState('modules', updated);
  };

  const addLesson = (moduleId: string, lessonData: Omit<Lesson, 'id'>) => {
    const moduleLessons = lessons.filter(l => l.moduleId === moduleId);
    const newLesson: Lesson = {
      ...lessonData,
      id: `les-${Date.now()}`,
      moduleId,
      order: moduleLessons.length + 1
    };

    const updated = [...lessons, newLesson];
    setLessons(updated);
    saveState('lessons', updated);
  };

  const addTask = (courseId: string, taskData: Omit<Task, 'id' | 'courseId'>) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}`,
      courseId
    };

    const updated = [...tasks, newTask];
    setTasks(updated);
    saveState('tasks', updated);
  };

  const checkAndGenerateCertificate = (studentId: string, courseId: string) => {
    // Check progress first
    const enrollment = enrollments.find(e => e.courseId === courseId && e.studentId === studentId);
    if (!enrollment || enrollment.progressPercentage < 100) return;

    // Check if all tasks for this course are graded and have passed
    const courseTasks = tasks.filter(t => t.courseId === courseId);
    const taskIds = courseTasks.map(t => t.id);
    const studentSubmissions = submissions.filter(s => s.studentId === studentId && taskIds.includes(s.taskId));
    
    // Check if every task has a submission and is graded
    const allTasksGraded = courseTasks.every(t => {
      const sub = studentSubmissions.find(s => s.taskId === t.id);
      return sub && sub.status === 'graded';
    });

    if (allTasksGraded) {
      generatePendingCertificate(studentId, courseId);
    }
  };

  const generatePendingCertificate = (studentId: string, courseId: string) => {
    // Check if cert already exists
    const exists = certificates.some(c => c.courseId === courseId && c.studentId === studentId);
    if (exists) return;

    const newCert: Certificate = {
      id: `cert-${Date.now()}`,
      studentId,
      courseId,
      status: 'pending',
      certNumber: `SKV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`
    };

    const updated = [...certificates, newCert];
    setCertificates(updated);
    saveState('certificates', updated);

    // Notify admins
    const admins = users.filter(u => u.role === 'admin');
    admins.forEach(admin => {
      triggerNotification(
        admin.id,
        'certificate',
        `New certificate pending approval: Course completion by user ${studentId}.`
      );
    });
  };

  const gradeSubmission = (submissionId: string, score: number, feedback: string) => {
    const updatedSubmissions = submissions.map(s => {
      if (s.id === submissionId) {
        return {
          ...s,
          status: 'graded' as const,
          score,
          feedback
        };
      }
      return s;
    });

    setSubmissions(updatedSubmissions);
    saveState('submissions', updatedSubmissions);

    const submission = submissions.find(s => s.id === submissionId);
    if (submission) {
      const task = tasks.find(t => t.id === submission.taskId);
      triggerNotification(
        submission.studentId,
        'grade',
        `Your task "${task?.title || 'Assignment'}" has been graded: ${score}/100.`
      );

      // Check if this triggers certificate eligibility
      if (task) {
        checkAndGenerateCertificate(submission.studentId, task.courseId);
      }
    }
  };

  const requestRevision = (submissionId: string, feedback: string) => {
    const updatedSubmissions = submissions.map(s => {
      if (s.id === submissionId) {
        return {
          ...s,
          status: 'needs-revision' as const,
          feedback
        };
      }
      return s;
    });

    setSubmissions(updatedSubmissions);
    saveState('submissions', updatedSubmissions);

    const submission = submissions.find(s => s.id === submissionId);
    if (submission) {
      const task = tasks.find(t => t.id === submission.taskId);
      triggerNotification(
        submission.studentId,
        'grade',
        `Your submission for "${task?.title || 'Assignment'}" needs revision. Feedback: ${feedback}`
      );
    }
  };

  const approveCertificate = (certId: string, adminName: string) => {
    const updated = certificates.map(c => {
      if (c.id === certId) {
        return {
          ...c,
          status: 'approved' as const,
          issuedDate: new Date().toISOString(),
          approvedBy: adminName,
          qrCodeUrl: `/certificates/verify/${c.id}`
        };
      }
      return c;
    });

    setCertificates(updated);
    saveState('certificates', updated);

    // Update enrollment status to completed
    const cert = certificates.find(c => c.id === certId);
    if (cert) {
      const updatedEnrollments = enrollments.map(e => {
        if (e.courseId === cert.courseId && e.studentId === cert.studentId) {
          return {
            ...e,
            status: 'completed' as const
          };
        }
        return e;
      });
      setEnrollments(updatedEnrollments);
      saveState('enrollments', updatedEnrollments);

      const course = courses.find(co => co.id === cert.courseId);
      triggerNotification(
        cert.studentId,
        'certificate',
        `Congratulations! Dr. Amit Patel approved your certificate for ${course?.title}.`
      );
    }
  };

  const rejectCertificate = (certId: string, reason: string) => {
    const updated = certificates.map(c => {
      if (c.id === certId) {
        return {
          ...c,
          status: 'rejected' as const,
          rejectionReason: reason
        };
      }
      return c;
    });

    setCertificates(updated);
    saveState('certificates', updated);

    const cert = certificates.find(c => c.id === certId);
    if (cert) {
      const course = courses.find(co => co.id === cert.courseId);
      triggerNotification(
        cert.studentId,
        'certificate',
        `Your certificate for ${course?.title} has been rejected. Reason: ${reason}`
      );
    }
  };

  return (
    <DbContext.Provider
      value={{
        users,
        courses,
        modules,
        lessons,
        tasks,
        enrollments,
        submissions,
        certificates,
        notifications,
        currentUser,
        loginAsUser,
        logout,
        updateProfile,
        enrollInCourse,
        markLessonComplete,
        submitTask,
        markNotificationRead,
        addStudent,
        removeStudent,
        importStudentsCSV,
        createCourse,
        publishCourse,
        addModule,
        addLesson,
        addTask,
        gradeSubmission,
        requestRevision,
        approveCertificate,
        rejectCertificate,
        generatePendingCertificate
      }}
    >
      {children}
    </DbContext.Provider>
  );
};

export const useDb = () => {
  const context = useContext(DbContext);
  if (context === undefined) {
    throw new Error('useDb must be used within a DbProvider');
  }
  return context;
};
