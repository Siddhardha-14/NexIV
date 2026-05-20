'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useDb } from '../../../context/db-context';
import Navbar from '../../../components/navbar';
import { BookOpen, Video, FileText, Link2, CheckCircle2, ChevronRight, Award, Lock, Play, ArrowLeft, RefreshCw, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

interface PageProps {
  params: {
    courseId: string;
  };
}

export default function CourseClassroom({ params }: PageProps) {
  const { courseId } = params;
  const { currentUser, courses, modules, lessons, enrollments, markLessonComplete, tasks, submissions } = useDb();

  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<any>(null);

  useEffect(() => {
    if (!currentUser) {
      window.location.href = '/login';
    }
  }, [currentUser]);

  // Find course & enrollment
  const course = courses.find(c => c.id === courseId);
  const enrollment = enrollments.find(e => e.courseId === courseId && e.studentId === currentUser?.id);

  // Get modules & lessons
  const courseModules = modules.filter(m => m.courseId === courseId).sort((a, b) => a.order - b.order);
  const moduleIds = courseModules.map(m => m.id);
  const courseLessons = lessons.filter(l => moduleIds.includes(l.moduleId)).sort((a, b) => a.order - b.order);

  // Set default active lesson on load
  useEffect(() => {
    if (courseLessons.length > 0 && !activeLessonId) {
      // Find first incomplete lesson, or default to first lesson
      const completed = enrollment?.completedLessons || [];
      const firstIncomplete = courseLessons.find(l => !completed.includes(l.id));
      const defaultLesson = firstIncomplete || courseLessons[0];
      setActiveLessonId(defaultLesson.id);
      setActiveLesson(defaultLesson);
    }
  }, [courseLessons, activeLessonId, enrollment]);

  const handleLessonClick = (lesson: any) => {
    setActiveLessonId(lesson.id);
    setActiveLesson(lesson);
  };

  const handleMarkComplete = () => {
    if (!activeLessonId || !currentUser || !enrollment) return;

    const isAlreadyCompleted = enrollment.completedLessons.includes(activeLessonId);
    markLessonComplete(courseId, activeLessonId);

    // Confetti effect!
    if (!isAlreadyCompleted) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.75 },
        colors: ['#a855f7', '#6366f1', '#3b82f6', '#10b981']
      });

      // Check if this was the last lesson
      const completedCount = enrollment.completedLessons.length + 1; // including current
      const totalLessons = courseLessons.length;
      if (completedCount === totalLessons) {
        setTimeout(() => {
          confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.6 },
            colors: ['#a855f7', '#fbbf24', '#f59e0b']
          });
        }, 800);
      }
    }
  };

  if (!currentUser || !course || !enrollment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030014]">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Get tasks for this course
  const courseTasks = tasks.filter(t => t.courseId === courseId);
  const studentSubmissions = submissions.filter(s => s.studentId === currentUser.id);

  const getLessonIcon = (type: string) => {
    switch (type) {
      case 'video': return Video;
      case 'pdf': return FileText;
      case 'article': return FileText;
      case 'link': return Link2;
      default: return BookOpen;
    }
  };

  return (
    <div className="min-h-screen bg-[#030014] text-white flex flex-col justify-between">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Course Navigation Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </Link>

          <div className="glass-panel rounded-2xl p-5 space-y-6 max-h-[80vh] overflow-y-auto">
            {/* Header info */}
            <div>
              <span className="text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-300">
                {course.category}
              </span>
              <h2 className="text-base font-bold font-sans mt-2">{course.title}</h2>
              
              {/* Progress Indicator */}
              <div className="mt-4">
                <div className="flex justify-between items-center text-[10px] text-gray-400 mb-1">
                  <span>Course Progress</span>
                  <span className="font-bold text-gray-200">{enrollment.progressPercentage}%</span>
                </div>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500" style={{ width: `${enrollment.progressPercentage}%` }} />
                </div>
              </div>
            </div>

            {/* Modules and Lessons */}
            <div className="space-y-4">
              {courseModules.map((mod, modIdx) => {
                const modLessons = courseLessons.filter(l => l.moduleId === mod.id);
                return (
                  <div key={mod.id} className="space-y-2">
                    <h3 className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                      Module {modIdx + 1}: {mod.title}
                    </h3>
                    <div className="space-y-1">
                      {modLessons.map((lesson) => {
                        const Icon = getLessonIcon(lesson.contentType);
                        const isCompleted = enrollment.completedLessons.includes(lesson.id);
                        const isActive = activeLessonId === lesson.id;

                        return (
                          <button
                            key={lesson.id}
                            onClick={() => handleLessonClick(lesson)}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition-all cursor-pointer ${
                              isActive
                                ? 'bg-purple-600 text-white'
                                : 'text-gray-400 hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            <span className="shrink-0">
                              {isCompleted ? (
                                <CheckCircle2 className={`w-4 h-4 ${isActive ? 'text-white' : 'text-green-400'}`} />
                              ) : (
                                <Icon className="w-4 h-4 text-gray-400" />
                              )}
                            </span>
                            <span className="truncate flex-1 font-medium">{lesson.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tasks Widget */}
            {courseTasks.length > 0 && (
              <div className="border-t border-white/5 pt-4 space-y-2">
                <h3 className="text-[10px] uppercase font-bold text-purple-400 tracking-wider">
                  Course Tasks ({courseTasks.length})
                </h3>
                <div className="space-y-1">
                  {courseTasks.map((task) => {
                    const sub = studentSubmissions.find(s => s.taskId === task.id);
                    const isGraded = sub && sub.status === 'graded';
                    const isSubmitted = sub && sub.status === 'submitted';
                    const needsRevision = sub && sub.status === 'needs-revision';

                    return (
                      <Link
                        key={task.id}
                        href={`/courses/${courseId}/tasks/${task.id}`}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.02] border border-white/5 hover:border-purple-500/30 transition-all text-xs text-gray-300 hover:text-white"
                      >
                        <span className="truncate mr-2 font-medium">{task.title}</span>
                        {isGraded ? (
                          <span className="text-[9px] font-bold text-green-400 shrink-0">Graded</span>
                        ) : isSubmitted ? (
                          <span className="text-[9px] text-purple-400 shrink-0">Pending</span>
                        ) : needsRevision ? (
                          <span className="text-[9px] font-bold text-amber-400 shrink-0">Revision</span>
                        ) : (
                          <span className="text-[9px] text-gray-500 shrink-0">Submit</span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Lesson Details Workspace */}
        <div className="lg:col-span-3 space-y-6">
          {activeLesson ? (
            <motion.div
              key={activeLesson.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-white/5 pb-6 gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span className="capitalize">{activeLesson.contentType} Lesson</span>
                    <span>&bull;</span>
                    <span>Duration: {activeLesson.duration}</span>
                  </div>
                  <h1 className="text-xl md:text-2xl font-bold font-sans mt-1.5">{activeLesson.title}</h1>
                </div>

                <button
                  onClick={handleMarkComplete}
                  className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                    enrollment.completedLessons.includes(activeLesson.id)
                      ? 'bg-green-600/10 border border-green-500/20 text-green-400 hover:bg-green-600/20'
                      : 'bg-purple-600 hover:bg-purple-700 text-white glow-accent'
                  }`}
                >
                  {enrollment.completedLessons.includes(activeLesson.id) ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Completed</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Mark Complete</span>
                    </>
                  )}
                </button>
              </div>

              {/* Lesson View Area */}
              <div className="space-y-6">
                {activeLesson.contentType === 'video' ? (
                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black/60 border border-white/5 glow-accent">
                    {/* Mock Video player wrapper */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10 bg-gradient-to-t from-slate-950/90 to-transparent">
                      <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-white glow-accent cursor-pointer hover:scale-105 active:scale-95 transition-all mb-4">
                        <Play className="w-6 h-6 fill-white translate-x-0.5" />
                      </div>
                      <h4 className="font-bold text-sm text-gray-200">Interactive Lecture Playing</h4>
                      <p className="text-xs text-gray-400 mt-1 max-w-sm">This is a simulated video streaming portal setup for lecture paths.</p>
                    </div>
                    {/* Background visual asset */}
                    <img
                      src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80"
                      className="w-full h-full object-cover opacity-20 filter blur-sm"
                      alt=""
                    />
                  </div>
                ) : activeLesson.contentType === 'pdf' ? (
                  <div className="rounded-2xl border border-white/5 bg-slate-950/40 p-6 text-center space-y-4">
                    <FileText className="w-12 h-12 text-purple-400 mx-auto" />
                    <div>
                      <h3 className="font-bold text-sm">Download Course Reading Materials</h3>
                      <p className="text-xs text-gray-400 mt-1">Access the complete reference documentation and guide for this module.</p>
                    </div>
                    <a
                      href={activeLesson.contentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold"
                    >
                      <span>Open Document PDF</span>
                      <Link2 className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ) : (
                  <article className="prose prose-invert max-w-none text-gray-300 text-sm leading-relaxed space-y-4">
                    <p>
                      Welcome to the module lesson. Here we cover core structural concepts and industry practices.
                      Review the concepts listed below:
                    </p>
                    <div className="p-4 rounded-xl bg-purple-950/10 border border-purple-500/10 my-4">
                      <h4 className="font-bold text-purple-300 text-xs uppercase tracking-wider mb-2">Key Takeaways</h4>
                      <ul className="list-disc list-inside space-y-1 text-xs text-gray-400">
                        <li>Understand standard interface guidelines and design specifications.</li>
                        <li>Practice and wireframe component states sequentially.</li>
                        <li>Export assets using correct resolution limits.</li>
                      </ul>
                    </div>
                    <p>
                      Make sure to compile the references and execute local projects. After concluding the reading, click the "Mark Complete" button above to proceed.
                    </p>
                  </article>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="glass-panel rounded-3xl p-12 text-center">
              <BookOpen className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-lg font-bold">Select a Lesson</h3>
              <p className="text-gray-400 text-sm mt-1.5">Pick a module lesson from the sidebar navigation to start learning.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
