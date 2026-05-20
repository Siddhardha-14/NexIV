'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useDb } from '../../context/db-context';
import Navbar from '../../components/navbar';
import { BookOpen, Calendar, Clock, Award, ChevronRight, CheckCircle2, PlayCircle, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StudentDashboard() {
  const { currentUser, enrollments, courses, tasks, submissions, certificates } = useDb();

  useEffect(() => {
    // Redirection if not logged in
    if (!currentUser) {
      window.location.href = '/login';
    } else if (currentUser.role === 'admin') {
      window.location.href = '/dashboard/admin';
    }
  }, [currentUser]);

  if (!currentUser || currentUser.role !== 'student') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030014]">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Get enrolled courses
  const studentEnrollments = enrollments.filter(e => e.studentId === currentUser.id);
  const enrolledCourses = studentEnrollments.map(e => {
    const course = courses.find(c => c.id === e.courseId);
    return {
      ...course,
      progress: e.progressPercentage,
      status: e.status
    };
  }).filter(Boolean);

  // Get earned certificates
  const studentCertificates = certificates.filter(c => c.studentId === currentUser.id && c.status === 'approved');

  // Get pending tasks/deadlines
  // A task is pending if the student is enrolled in the course AND has not submitted it, OR the submission needs revision.
  const enrolledCourseIds = studentEnrollments.map(e => e.courseId);
  const courseTasks = tasks.filter(t => enrolledCourseIds.includes(t.courseId));
  const studentSubmissions = submissions.filter(s => s.studentId === currentUser.id);

  const pendingTasks = courseTasks.map(task => {
    const sub = studentSubmissions.find(s => s.taskId === task.id);
    const course = courses.find(c => c.id === task.courseId);
    
    // Status checks
    const isSubmitted = sub && sub.status === 'submitted';
    const isGraded = sub && sub.status === 'graded';
    const needsRevision = sub && sub.status === 'needs-revision';
    
    const dueDate = new Date(task.dueDate);
    const isOverdue = dueDate < new Date() && !isSubmitted && !isGraded;

    return {
      ...task,
      courseTitle: course?.title || '',
      status: sub ? sub.status : 'unsubmitted',
      isOverdue,
      dueDateObj: dueDate
    };
  }).filter(t => t.status === 'unsubmitted' || t.status === 'needs-revision')
    .sort((a, b) => a.dueDateObj.getTime() - b.dueDateObj.getTime());

  // Count lessons completed
  const totalCompletedLessons = studentEnrollments.reduce((acc, curr) => acc + (curr.completedLessons?.length || 0), 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="min-h-screen bg-[#030014] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl font-bold font-sans flex items-center gap-2"
            >
              Welcome back, {currentUser.fullName}! 👋
            </motion.h1>
            <p className="text-gray-400 text-sm mt-1">Let's continue building your specialized industry portfolio.</p>
          </div>
          <Link
            href="/courses"
            className="self-start px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-sm font-semibold transition-all duration-300 flex items-center gap-2 glow-accent cursor-pointer"
          >
            <span>Explore Catalog</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Stats Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8"
        >
          <motion.div variants={itemVariants} className="glass-card rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold">{enrolledCourses.length}</div>
              <div className="text-xs text-gray-400 mt-0.5">Enrolled Courses</div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="glass-card rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold">{totalCompletedLessons}</div>
              <div className="text-xs text-gray-400 mt-0.5">Lessons Finished</div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="glass-card rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold">{studentCertificates.length}</div>
              <div className="text-xs text-gray-400 mt-0.5">Verified Certificates</div>
            </div>
          </motion.div>
        </motion.div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Active Courses */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold font-sans flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-purple-400" />
                <span>My Active Courses</span>
              </h2>
            </div>

            {enrolledCourses.length === 0 ? (
              <div className="glass-card rounded-2xl p-8 text-center">
                <p className="text-gray-400 text-sm mb-4">You are not enrolled in any courses yet.</p>
                <Link href="/courses" className="text-purple-400 hover:text-purple-300 font-semibold text-sm flex items-center justify-center gap-1">
                  <span>Browse catalog now</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {enrolledCourses.map((course: any) => (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ y: -3 }}
                    className="glass-card rounded-2xl overflow-hidden flex flex-col h-full group"
                  >
                    <div className="relative h-36 w-full">
                      <img src={course.thumbnailUrl} className="w-full h-full object-cover" alt="" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                      <span className="absolute top-3 left-3 text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-slate-900/80 border border-white/10">
                        {course.category}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-sm text-gray-200 line-clamp-1 group-hover:text-purple-300 transition-colors">
                          {course.title}
                        </h3>
                        <p className="text-xs text-gray-400 line-clamp-2 mt-1.5 font-light">
                          {course.description}
                        </p>
                      </div>

                      <div className="mt-5 space-y-4">
                        {/* Progress Bar */}
                        <div>
                          <div className="flex justify-between items-center text-[10px] text-gray-400 mb-1">
                            <span>Progress</span>
                            <span className="font-bold text-gray-200">{course.progress}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${course.progress}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                              className="h-full bg-gradient-to-r from-purple-500 to-indigo-500" 
                            />
                          </div>
                        </div>

                        <Link
                          href={`/courses/${course.id}`}
                          className="w-full py-2.5 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600 hover:text-white transition-all text-xs font-semibold text-center block group-hover:border-purple-500/20"
                        >
                          {course.progress === 100 ? 'Review Course' : 'Resume Learning'}
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Right Sidebar Widgets */}
          <div className="space-y-6">
            {/* Upcoming Deadlines */}
            <div className="glass-panel rounded-2xl p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2 mb-4">
                <Calendar className="w-4 h-4 text-purple-400" />
                <span>Upcoming Tasks</span>
              </h3>

              {pendingTasks.length === 0 ? (
                <div className="text-center py-6">
                  <CheckCircle2 className="w-8 h-8 text-green-500/60 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">All caught up! No pending tasks.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingTasks.slice(0, 4).map((task) => (
                    <Link
                      key={task.id}
                      href={`/courses/${task.courseId}/tasks/${task.id}`}
                      className="block p-3 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.04] transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="overflow-hidden">
                          <h4 className="font-semibold text-xs text-gray-200 truncate">{task.title}</h4>
                          <span className="text-[10px] text-gray-500 truncate block mt-0.5">{task.courseTitle}</span>
                        </div>
                        {task.isOverdue ? (
                          <span className="flex items-center gap-1 text-[9px] font-bold text-red-400 bg-red-950/20 border border-red-500/20 px-1.5 py-0.5 rounded uppercase">
                            <AlertCircle className="w-2.5 h-2.5" />
                            Overdue
                          </span>
                        ) : task.status === 'needs-revision' ? (
                          <span className="text-[9px] font-bold text-amber-400 bg-amber-950/20 border border-amber-500/20 px-1.5 py-0.5 rounded uppercase">
                            Revision
                          </span>
                        ) : (
                          <span className="text-[9px] font-semibold text-purple-300 bg-purple-950/20 border border-purple-500/20 px-1.5 py-0.5 rounded">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-gray-400 mt-2">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-purple-500/70" />
                          Due: {new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                        <span className="font-semibold text-gray-300">{task.points} pts</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Certificates Showcase */}
            <div className="glass-panel rounded-2xl p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2 mb-4">
                <Award className="w-4 h-4 text-purple-400" />
                <span>My Certificates</span>
              </h3>

              {studentCertificates.length === 0 ? (
                <div className="text-center py-6">
                  <Award className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Finish all tasks and complete lessons to earn verified certificates.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {studentCertificates.map((cert) => {
                    const course = courses.find(c => c.id === cert.courseId);
                    return (
                      <Link
                        key={cert.id}
                        href="/certificates"
                        className="flex items-center justify-between p-3 rounded-xl border border-white/5 bg-gradient-to-r from-purple-950/10 to-indigo-950/10 hover:border-purple-500/30 transition-all text-left"
                      >
                        <div className="overflow-hidden mr-2">
                          <h4 className="font-semibold text-xs text-gray-200 truncate">{course?.title}</h4>
                          <span className="text-[9px] text-purple-300 font-mono tracking-wider uppercase block mt-0.5">
                            {cert.certNumber}
                          </span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
