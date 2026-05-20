'use client';

import React, { useState, useEffect } from 'react';
import { useDb } from '../../../../context/db-context';
import Navbar from '../../../../components/navbar';
import { BookOpen, Search, Plus, Edit3, Trash2, X, Check, Save, FileText, Video, Award, ChevronRight, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CourseManagement() {
  const { currentUser, courses, modules, lessons, tasks, addCourse, updateCourse, deleteCourse, addLesson, addTask } = useDb();

  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  
  // Modals
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showAddLessonModal, setShowAddLessonModal] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);

  // Add Course Forms
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('UI/UX');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [duration, setDuration] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');

  // Add Lesson Forms
  const [lessonTitle, setLessonTitle] = useState('');
  const [contentType, setContentType] = useState('video');
  const [contentUrl, setContentUrl] = useState('');
  const [lessonDuration, setLessonDuration] = useState('');

  // Add Task Forms
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskType, setTaskType] = useState('project');
  const [taskPoints, setTaskPoints] = useState(100);
  const [allowedTypes, setAllowedTypes] = useState<string[]>(['pdf', 'zip']);
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    if (!currentUser) {
      window.location.href = '/login';
    } else if (currentUser.role !== 'admin') {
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

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() === '' || description.trim() === '') return;

    addCourse(title, description, category, difficulty, duration, thumbnailUrl);
    
    // Clear forms
    setTitle('');
    setDescription('');
    setDuration('');
    setThumbnailUrl('');
    setShowAddCourseModal(false);
  };

  const handleUpdateCourseStatus = (courseId: string, status: 'draft' | 'published' | 'archived') => {
    updateCourse(courseId, { status });
    if (selectedCourse?.id === courseId) {
      setSelectedCourse({ ...selectedCourse, status });
    }
  };

  const handleDeleteCourse = (courseId: string) => {
    if (confirm("Are you sure you want to delete this course? All modules, lessons, and enrollment linkages will be deleted.")) {
      deleteCourse(courseId);
      if (selectedCourse?.id === courseId) {
        setSelectedCourse(null);
      }
    }
  };

  const handleCreateLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || lessonTitle.trim() === '') return;

    // Get module ID or create a dummy one
    const courseModules = modules.filter(m => m.courseId === selectedCourse.id);
    let moduleId = courseModules[0]?.id;
    
    if (!moduleId) {
      alert("Please add a course module first in seed data. Fallback to default setup module.");
      return;
    }

    addLesson(moduleId, lessonTitle, contentType as any, contentUrl, lessonDuration);

    setLessonTitle('');
    setContentUrl('');
    setLessonDuration('');
    setShowAddLessonModal(false);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || taskTitle.trim() === '') return;

    addTask(selectedCourse.id, taskTitle, taskDesc, taskType as any, taskPoints, allowedTypes, dueDate);

    setTaskTitle('');
    setTaskDesc('');
    setTaskPoints(100);
    setDueDate('');
    setShowAddTaskModal(false);
  };

  // Get modules, lessons, and tasks for selected course
  const courseModules = selectedCourse ? modules.filter(m => m.courseId === selectedCourse.id) : [];
  const moduleIds = courseModules.map(m => m.id);
  const courseLessons = selectedCourse ? lessons.filter(l => moduleIds.includes(l.moduleId)) : [];
  const courseTasks = selectedCourse ? tasks.filter(t => t.courseId === selectedCourse.id) : [];

  return (
    <div className="min-h-screen bg-[#030014] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold font-sans">Course Curriculum Builder</h1>
            <p className="text-gray-400 text-sm mt-1">Design courses, configure modules, add lessons, and schedule tasks.</p>
          </div>

          <button
            onClick={() => setShowAddCourseModal(true)}
            className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-xs font-semibold rounded-xl flex items-center gap-2 cursor-pointer transition-all glow-accent shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Course</span>
          </button>
        </div>

        {/* Master Details Split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Courses list Grid (Left 2 columns) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {courses.map((course) => {
                const isSelected = selectedCourse?.id === course.id;
                return (
                  <div
                    key={course.id}
                    onClick={() => setSelectedCourse(course)}
                    className={`glass-panel rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 flex flex-col justify-between h-72 relative border ${
                      isSelected ? 'border-purple-500' : 'border-white/5 hover:border-purple-500/30'
                    }`}
                  >
                    <div className="relative h-28 w-full">
                      <img src={course.thumbnailUrl} className="w-full h-full object-cover" alt="" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                      <span className="absolute top-3 left-3 text-[9px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded bg-purple-600/90 border border-purple-500/20">
                        {course.category}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-sm text-gray-200 line-clamp-1">{course.title}</h3>
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2 font-light">{course.description}</p>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-3">
                        {/* Status badge toggler */}
                        <div className="flex gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateCourseStatus(course.id, 'draft');
                            }}
                            className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                              course.status === 'draft'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20'
                                : 'bg-white/5 text-gray-500 hover:text-gray-300'
                            }`}
                          >
                            Draft
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateCourseStatus(course.id, 'published');
                            }}
                            className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                              course.status === 'published'
                                ? 'bg-green-500/20 text-green-400 border border-green-500/20'
                                : 'bg-white/5 text-gray-500 hover:text-gray-300'
                            }`}
                          >
                            Active
                          </button>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCourse(course.id);
                          }}
                          className="p-1 hover:bg-white/5 rounded text-gray-500 hover:text-red-400"
                          title="Delete Course"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Course Details Drawer (Right 1 column) */}
          <div className="space-y-6">
            {selectedCourse ? (
              <div className="glass-panel rounded-3xl p-6 space-y-6 relative border border-white/5">
                <button
                  onClick={() => setSelectedCourse(null)}
                  className="absolute right-4 top-4 text-gray-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>

                <div>
                  <span className="text-[9px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-300">
                    {selectedCourse.category} &bull; {selectedCourse.difficulty}
                  </span>
                  <h3 className="font-bold text-base mt-3 text-gray-200">{selectedCourse.title}</h3>
                  <div className="text-xs text-gray-400 mt-1">Duration: {selectedCourse.duration}</div>
                </div>

                {/* Lessons Section */}
                <div className="space-y-3 border-t border-white/5 pt-5">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Course Lessons</h4>
                    <button
                      onClick={() => setShowAddLessonModal(true)}
                      className="px-2.5 py-1 text-[10px] font-semibold bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 border border-purple-500/20 rounded-lg flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Lesson</span>
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {courseLessons.length === 0 ? (
                      <div className="text-xs text-gray-500 italic py-2">No lessons added to curriculum.</div>
                    ) : (
                      courseLessons.map((lesson) => (
                        <div key={lesson.id} className="p-2.5 rounded-xl border border-white/5 bg-white/[0.01] flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2 overflow-hidden mr-2">
                            {lesson.contentType === 'video' ? (
                              <Video className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                            ) : (
                              <FileText className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                            )}
                            <span className="truncate text-gray-200">{lesson.title}</span>
                          </div>
                          <span className="text-[10px] text-gray-500 shrink-0">{lesson.duration}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Tasks Section */}
                <div className="space-y-3 border-t border-white/5 pt-5">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Evaluation Tasks</h4>
                    <button
                      onClick={() => setShowAddTaskModal(true)}
                      className="px-2.5 py-1 text-[10px] font-semibold bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 border border-purple-500/20 rounded-lg flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Task</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {courseTasks.length === 0 ? (
                      <div className="text-xs text-gray-500 italic py-2">No grading tasks scheduled.</div>
                    ) : (
                      courseTasks.map((task) => (
                        <div key={task.id} className="p-2.5 rounded-xl border border-white/5 bg-white/[0.01] flex items-center justify-between text-xs">
                          <div className="overflow-hidden mr-2">
                            <span className="font-semibold text-gray-200 truncate block">{task.title}</span>
                            <span className="text-[9px] text-purple-300 font-mono tracking-wider block mt-0.5">Due {new Date(task.dueDate).toLocaleDateString()}</span>
                          </div>
                          <span className="text-[10px] font-bold text-gray-300 shrink-0">{task.points} pts</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            ) : (
              <div className="glass-panel rounded-3xl p-12 text-center text-gray-500">
                <Settings className="w-12 h-12 mx-auto text-gray-600 mb-4" />
                <p className="text-xs">Select a curriculum path from the grid to manage lessons, study resources, and grading criteria.</p>
              </div>
            )}
          </div>
        </div>

        {/* MODAL 1: ADD COURSE */}
        <AnimatePresence>
          {showAddCourseModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-lg glass-panel rounded-3xl p-6 relative"
              >
                <button
                  onClick={() => setShowAddCourseModal(false)}
                  className="absolute right-4 top-4 text-gray-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>

                <h3 className="text-lg font-bold font-sans mb-4">Draft New Course</h3>
                <form onSubmit={handleCreateCourse} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Course Title</label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Smart IoT Circuits"
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Duration Tag</label>
                      <input
                        type="text"
                        required
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        placeholder="e.g. 6 weeks (12 hours)"
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Category Path</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-slate-900 outline-none text-xs focus:border-purple-500/50"
                      >
                        <option value="UI/UX">UI/UX</option>
                        <option value="Power BI">Power BI</option>
                        <option value="Electronics">Electronics</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Difficulty Complexity</label>
                      <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-slate-900 outline-none text-xs focus:border-purple-500/50"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Thumbnail URL</label>
                    <input
                      type="text"
                      value={thumbnailUrl}
                      onChange={(e) => setThumbnailUrl(e.target.value)}
                      placeholder="e.g. https://unsplash.com/photos/..."
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Curriculum Description</label>
                    <textarea
                      rows={3}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Write syllabus breakdown..."
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs resize-none focus:border-purple-500/50"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 font-semibold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all glow-accent"
                  >
                    <span>Save Course Draft</span>
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* MODAL 2: ADD LESSON */}
        <AnimatePresence>
          {showAddLessonModal && selectedCourse && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-md glass-panel rounded-3xl p-6 relative"
              >
                <button
                  onClick={() => setShowAddLessonModal(false)}
                  className="absolute right-4 top-4 text-gray-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>

                <h3 className="text-lg font-bold font-sans mb-1">Add Module Lesson</h3>
                <p className="text-xs text-gray-400 mb-4">Append learning content for {selectedCourse.title}.</p>
                
                <form onSubmit={handleCreateLesson} className="space-y-4">
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Lesson Title</label>
                    <input
                      type="text"
                      required
                      value={lessonTitle}
                      onChange={(e) => setLessonTitle(e.target.value)}
                      placeholder="e.g. Introduction to Auto-layouts"
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Content Type</label>
                      <select
                        value={contentType}
                        onChange={(e) => setContentType(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-slate-900 outline-none text-xs focus:border-purple-500/50"
                      >
                        <option value="video">Video</option>
                        <option value="pdf">PDF Document</option>
                        <option value="article">Article Text</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Duration (e.g. 15m)</label>
                      <input
                        type="text"
                        required
                        value={lessonDuration}
                        onChange={(e) => setLessonDuration(e.target.value)}
                        placeholder="e.g. 20 mins"
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Source URL (optional)</label>
                    <input
                      type="text"
                      value={contentUrl}
                      onChange={(e) => setContentUrl(e.target.value)}
                      placeholder="e.g. https://youtube.com/watch?v=..."
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 font-semibold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all glow-accent"
                  >
                    <span>Insert Lesson</span>
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* MODAL 3: ADD EVALUATION TASK */}
        <AnimatePresence>
          {showAddTaskModal && selectedCourse && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-lg glass-panel rounded-3xl p-6 relative"
              >
                <button
                  onClick={() => setShowAddTaskModal(false)}
                  className="absolute right-4 top-4 text-gray-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>

                <h3 className="text-lg font-bold font-sans mb-1">Create Evaluation Task</h3>
                <p className="text-xs text-gray-400 mb-4">Set up grading milestones for {selectedCourse.title}.</p>
                
                <form onSubmit={handleCreateTask} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Task Title</label>
                      <input
                        type="text"
                        required
                        value={taskTitle}
                        onChange={(e) => setTaskTitle(e.target.value)}
                        placeholder="e.g. Interactive Dashboard Project"
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Evaluation Category</label>
                      <select
                        value={taskType}
                        onChange={(e) => setTaskType(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-slate-900 outline-none text-xs focus:border-purple-500/50"
                      >
                        <option value="project">Project Portfolio</option>
                        <option value="assignment">Assignment</option>
                        <option value="quiz">Quiz</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Points Value (Max 100)</label>
                      <input
                        type="number"
                        required
                        max={100}
                        value={taskPoints}
                        onChange={(e) => setTaskPoints(parseInt(e.target.value) || 100)}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Submission Deadline</label>
                      <input
                        type="datetime-local"
                        required
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50 text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1.5">Task Description</label>
                    <textarea
                      rows={3}
                      required
                      value={taskDesc}
                      onChange={(e) => setTaskDesc(e.target.value)}
                      placeholder="Write instructions and evaluation criteria..."
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs resize-none focus:border-purple-500/50"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 font-semibold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all glow-accent"
                  >
                    <span>Schedule Task</span>
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
