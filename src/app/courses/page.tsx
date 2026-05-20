'use client';

import React, { useState, useEffect } from 'react';
import { useDb } from '../../context/db-context';
import Navbar from '../../components/navbar';
import { Search, Filter, BookOpen, Clock, Award, SlidersHorizontal, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CourseCatalog() {
  const { currentUser, courses, enrollments, enrollInCourse } = useDb();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [showFilters, setShowFilters] = useState(false);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      window.location.href = '/login';
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030014]">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Get active student enrollments
  const studentEnrollments = enrollments.filter(e => e.studentId === currentUser.id);

  // Filter courses (published only for student, admins can see all)
  const visibleCourses = courses.filter(c => {
    if (currentUser.role === 'student' && c.status !== 'published') return false;
    return true;
  });

  const categories = ['All', 'UI/UX', 'Power BI', 'Electronics'];
  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  const filteredCourses = visibleCourses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'All' || course.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const handleEnroll = (courseId: string) => {
    setEnrollingId(courseId);
    setTimeout(() => {
      enrollInCourse(courseId);
      setEnrollingId(null);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#030014] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-sans">Specialized Course Catalog</h1>
          <p className="text-gray-400 text-sm mt-1">Acquire industry-ready expertise in engineering, analytics, and product design.</p>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-8">
          {/* Search bar */}
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses by name or keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 outline-none text-sm transition-all"
            />
          </div>

          {/* Quick Filters / Toggle */}
          <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                showFilters 
                  ? 'border-purple-500 bg-purple-500/10 text-purple-300' 
                  : 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>

            {/* Quick Category Tags */}
            {categories.slice(1).map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(selectedCategory === cat ? 'All' : cat)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer border whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                    : 'border-white/10 bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Expandable Advanced Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-8"
            >
              <div className="p-6 rounded-2xl border border-white/10 bg-white/[0.01] grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Category Selection */}
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Path Category</h3>
                  <div className="flex flex-wrap gap-2">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                          selectedCategory === cat
                            ? 'bg-purple-600 text-white font-semibold'
                            : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty Selection */}
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Complexity Level</h3>
                  <div className="flex flex-wrap gap-2">
                    {difficulties.map(diff => (
                      <button
                        key={diff}
                        onClick={() => setSelectedDifficulty(diff)}
                        className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                          selectedDifficulty === diff
                            ? 'bg-purple-600 text-white font-semibold'
                            : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Course Grid */}
        {filteredCourses.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center max-w-lg mx-auto mt-12">
            <BookOpen className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold">No courses found</h3>
            <p className="text-gray-400 text-sm mt-1.5">We couldn't find any courses matching your search criteria. Try modifying your filters or search keywords.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course, idx) => {
              const enrollment = studentEnrollments.find(e => e.courseId === course.id);
              const isEnrolled = !!enrollment;

              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                  className="glass-card rounded-3xl overflow-hidden flex flex-col h-full group"
                >
                  {/* Thumbnail */}
                  <div className="relative h-48 w-full overflow-hidden">
                    <img
                      src={course.thumbnailUrl}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      alt={course.title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                    
                    {/* Tags */}
                    <div className="absolute top-4 left-4 flex gap-2">
                      <span className="text-[9px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded bg-purple-600/90 border border-purple-500/20">
                        {course.category}
                      </span>
                      <span className="text-[9px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded bg-slate-900/80 border border-white/10">
                        {course.difficulty}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-base text-gray-100 group-hover:text-purple-300 transition-colors line-clamp-1">
                        {course.title}
                      </h3>
                      <p className="text-xs text-gray-400 line-clamp-3 mt-2 font-light leading-relaxed">
                        {course.description}
                      </p>
                    </div>

                    <div className="mt-6 space-y-4">
                      {/* Meta stats */}
                      <div className="flex items-center gap-4 text-xs text-gray-400 border-t border-white/5 pt-4">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-purple-500/60" />
                          {course.duration}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-purple-500/60" />
                          Certificate
                        </span>
                      </div>

                      {/* Action Button */}
                      {isEnrolled ? (
                        <div className="flex gap-2">
                          <Link
                            href={`/courses/${course.id}`}
                            className="flex-1 py-3 rounded-2xl border border-purple-500/30 bg-purple-500/10 text-purple-300 hover:bg-purple-600 hover:text-white transition-all text-xs font-bold text-center flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4 text-purple-400" />
                            <span>Continue Learning</span>
                          </Link>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleEnroll(course.id)}
                          disabled={enrollingId === course.id}
                          className="w-full py-3 rounded-2xl bg-white text-slate-950 hover:bg-purple-600 hover:text-white transition-all text-xs font-bold text-center cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {enrollingId === course.id ? (
                            <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <span>Enroll Now</span>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
