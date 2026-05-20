'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useDb } from '../../../context/db-context';
import Navbar from '../../../components/navbar';
import { Users, BookOpen, Award, CheckSquare, Sparkles, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const { currentUser, users, courses, enrollments, submissions, certificates } = useDb();

  useEffect(() => {
    if (!currentUser) {
      window.location.href = '/login';
    } else if (currentUser.role === 'student') {
      window.location.href = '/dashboard';
    }
  }, [currentUser]);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030014]">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Calculate Metrics
  const studentsList = users.filter(u => u.role === 'student');
  const totalStudents = studentsList.length;
  const totalCourses = courses.length;
  const totalEnrollmentsCount = enrollments.length;

  // Completion Rate
  const completedEnrollments = enrollments.filter(e => e.status === 'completed');
  const averageCompletionRate = totalEnrollmentsCount > 0 
    ? Math.round((completedEnrollments.length / totalEnrollmentsCount) * 100) 
    : 0;

  const totalCertificatesApproved = certificates.filter(c => c.status === 'approved').length;
  const pendingCertificates = certificates.filter(c => c.status === 'pending').length;
  const pendingGradingSubmissions = submissions.filter(s => s.status === 'submitted').length;

  // Chart 1: Course Enrollments
  const enrollmentChartData = courses.map(course => {
    const count = enrollments.filter(e => e.courseId === course.id).length;
    return {
      name: course.title.split(':')[0], // short title
      enrollments: count
    };
  });

  // Chart 2: Category Breakdown
  const categoryCount = courses.reduce((acc: any, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  const categoryPieData = Object.keys(categoryCount).map(key => ({
    name: key,
    value: categoryCount[key]
  }));

  const COLORS = ['#a855f7', '#6366f1', '#3b82f6'];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="min-h-screen bg-[#030014] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome and Announcement Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl font-bold font-sans flex items-center gap-2"
            >
              Academic Workspace Dashboard 📊
            </motion.h1>
            <p className="text-gray-400 text-sm mt-1">Hello Dr. Amit Patel, managing 3 tracks of learning programs.</p>
          </div>
        </div>

        {/* Admin KPI stats */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {/* Card 1 */}
          <motion.div variants={itemVariants} className="glass-card rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
            <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Users className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="text-xl font-bold">{totalStudents}</div>
              <div className="text-xs text-gray-400 mt-0.5">Total Enrolled Learners</div>
            </div>
          </motion.div>

          {/* Card 2 */}
          <motion.div variants={itemVariants} className="glass-card rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
            <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <BookOpen className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="text-xl font-bold">{totalCourses}</div>
              <div className="text-xs text-gray-400 mt-0.5">Active Courses</div>
            </div>
          </motion.div>

          {/* Card 3 */}
          <motion.div variants={itemVariants} className="glass-card rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
            <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <TrendingUp className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="text-xl font-bold">{averageCompletionRate}%</div>
              <div className="text-xs text-gray-400 mt-0.5">Avg Course Completion</div>
            </div>
          </motion.div>

          {/* Card 4 */}
          <motion.div variants={itemVariants} className="glass-card rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
            <div className="w-11 h-11 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
              <Award className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="text-xl font-bold">{totalCertificatesApproved}</div>
              <div className="text-xs text-gray-400 mt-0.5">Issued Certificates</div>
            </div>
          </motion.div>
        </motion.div>

        {/* Double-column Work queue and charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Visualizations column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Chart 1: Course enrollments */}
            <div className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-400" />
                <span>Student Enrollments by Course</span>
              </h2>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={enrollmentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} />
                    <YAxis stroke="#6b7280" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                      labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                      itemStyle={{ color: '#a855f7', fontSize: '11px' }}
                    />
                    <Bar dataKey="enrollments" fill="url(#purpleGrad)" radius={[8, 8, 0, 0]} barSize={40}>
                      {/* Gradient definition */}
                      <defs>
                        <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#a855f7" stopOpacity={0.8} />
                          <stop offset="100%" stopColor="#6366f1" stopOpacity={0.3} />
                        </linearGradient>
                      </defs>
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Course Category Distribution */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Track Category Distribution</h3>
                <div className="h-44 w-full relative flex items-center justify-center mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {categoryPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                        itemStyle={{ fontSize: '10px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  
                  {/* Total indicator inside pie */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-lg font-bold">{totalCourses}</span>
                    <span className="text-[9px] text-gray-500 uppercase tracking-widest">Paths</span>
                  </div>
                </div>

                <div className="flex justify-center gap-4 text-[10px] text-gray-400 mt-2">
                  {categoryPieData.map((d, index) => (
                    <div key={d.name} className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span>{d.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions Shortcuts */}
              <div className="glass-panel rounded-3xl p-6 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Quick Operations</h3>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Link 
                    href="/dashboard/admin/courses" 
                    className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-purple-500/30 text-center transition-all block"
                  >
                    <div className="text-xs font-bold text-gray-200">Create Course</div>
                    <div className="text-[9px] text-gray-500 mt-1">Draft new path</div>
                  </Link>

                  <Link 
                    href="/dashboard/admin/students" 
                    className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-purple-500/30 text-center transition-all block"
                  >
                    <div className="text-xs font-bold text-gray-200">Import Students</div>
                    <div className="text-[9px] text-gray-500 mt-1">Upload CSV roster</div>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Action Queue Sidebar */}
          <div className="space-y-6">
            {/* Task Grading Queue */}
            <div className="glass-panel rounded-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-purple-400" />
                  <span>Grading Queue</span>
                </h3>
                <span className="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded font-bold">
                  {pendingGradingSubmissions} pending
                </span>
              </div>

              {pendingGradingSubmissions === 0 ? (
                <div className="text-center py-6">
                  <CheckCircle className="w-8 h-8 text-green-500/50 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Grading queue is empty!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {submissions.filter(s => s.status === 'submitted').slice(0, 3).map(sub => {
                    const student = users.find(u => u.id === sub.studentId);
                    const task = courses.map(c => tasks.filter(t => t.courseId === c.id)).flat().find(t => t.id === sub.taskId);
                    return (
                      <Link
                        key={sub.id}
                        href="/dashboard/admin/submissions"
                        className="block p-3 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.04] transition-all"
                      >
                        <div className="flex justify-between items-center text-xs font-semibold text-gray-200">
                          <span className="truncate pr-2">{student?.fullName}</span>
                          <span className="text-[10px] text-purple-400 font-normal shrink-0">Grade &gt;</span>
                        </div>
                        <div className="text-[10px] text-gray-400 truncate mt-1">Task: {task?.title}</div>
                        <div className="text-[9px] text-gray-500 mt-2 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-purple-500/60" />
                          {new Date(sub.submittedAt).toLocaleDateString()}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Certificate Approvals Queue */}
            <div className="glass-panel rounded-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                  <Award className="w-4 h-4 text-purple-400" />
                  <span>Certifications Queue</span>
                </h3>
                <span className="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded font-bold">
                  {pendingCertificates} pending
                </span>
              </div>

              {pendingCertificates === 0 ? (
                <div className="text-center py-6">
                  <CheckCircle className="w-8 h-8 text-green-500/50 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">All certificates processed.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {certificates.filter(c => c.status === 'pending').slice(0, 3).map(cert => {
                    const student = users.find(u => u.id === cert.studentId);
                    const course = courses.find(co => co.id === cert.courseId);
                    return (
                      <div
                        key={cert.id}
                        className="p-3 rounded-xl border border-white/5 bg-gradient-to-r from-purple-950/10 to-indigo-950/10 flex justify-between items-center"
                      >
                        <div className="overflow-hidden mr-2">
                          <h4 className="font-semibold text-xs text-gray-200 truncate">{student?.fullName}</h4>
                          <span className="text-[10px] text-gray-400 truncate block mt-0.5">{course?.title.split(':')[0]}</span>
                        </div>
                        
                        <Link
                          href="/dashboard/admin/submissions"
                          className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-[10px] font-bold rounded-lg transition-all shrink-0 cursor-pointer"
                        >
                          Review
                        </Link>
                      </div>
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
