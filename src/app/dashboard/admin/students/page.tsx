'use client';

import React, { useState, useEffect } from 'react';
import { useDb } from '../../../../context/db-context';
import Navbar from '../../../../components/navbar';
import { Users, Search, Filter, Plus, Trash2, Mail, GraduationCap, X, Check, Award, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function StudentManagement() {
  const { currentUser, users, courses, enrollments, certificates, addStudent, enrollStudentInCourse, deenrollStudentFromCourse, deleteUser } = useDb();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  
  // Modals / Dropdowns
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [showRosterModal, setShowRosterModal] = useState(false);

  // Form Fields
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  
  const [enrollCourseId, setEnrollCourseId] = useState('');
  
  const [rosterData, setRosterData] = useState(''); // Text area for CSV parsing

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

  // Filter students list
  const studentsList = users.filter(u => u.role === 'student');
  const filteredStudents = studentsList.filter(student => 
    student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (newStudentName.trim() === '' || newStudentEmail.trim() === '') return;

    addStudent(newStudentName, newStudentEmail);
    setNewStudentName('');
    setNewStudentEmail('');
    setShowAddModal(false);
  };

  const handleEnrollStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || enrollCourseId === '') return;

    enrollStudentInCourse(selectedStudent.id, enrollCourseId);
    setShowEnrollModal(false);
    setEnrollCourseId('');
  };

  const handleDeenroll = (studentId: string, courseId: string) => {
    if (confirm("Are you sure you want to de-enroll this student from the course? All progress will be deleted.")) {
      deenrollStudentFromCourse(studentId, courseId);
    }
  };

  const handleDeleteStudent = (studentId: string) => {
    if (confirm("Are you sure you want to permanently delete this student? All enrollments, progress, tasks, and certificates will be lost.")) {
      deleteUser(studentId);
      if (selectedStudent?.id === studentId) {
        setSelectedStudent(null);
      }
    }
  };

  // CSV Parsing simulation
  const handleImportRoster = (e: React.FormEvent) => {
    e.preventDefault();
    if (rosterData.trim() === '') return;

    // Split rows by newline
    const rows = rosterData.trim().split('\n');
    let importedCount = 0;

    rows.forEach(row => {
      // Split by comma
      const cols = row.split(',');
      if (cols.length >= 2) {
        const name = cols[0].trim();
        const email = cols[1].trim();
        if (name && email && email.includes('@')) {
          addStudent(name, email);
          importedCount++;
        }
      }
    });

    alert(`Successfully imported ${importedCount} students!`);
    setRosterData('');
    setShowRosterModal(false);
  };

  return (
    <div className="min-h-screen bg-[#030014] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold font-sans">Student Administration</h1>
            <p className="text-gray-400 text-sm mt-1">Add, enroll, and manage student credentials and program paths.</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowRosterModal(true)}
              className="px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-semibold rounded-xl flex items-center gap-2 cursor-pointer transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>Import Roster</span>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-xs font-semibold rounded-xl flex items-center gap-2 cursor-pointer transition-all glow-accent"
            >
              <Plus className="w-4 h-4" />
              <span>Add Student</span>
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div className="relative max-w-md mb-8">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search students by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:border-purple-500/50 outline-none text-xs"
          />
        </div>

        {/* Master Details layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Students Grid List (Left 2 columns) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="glass-panel rounded-3xl overflow-hidden border border-white/5">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-gray-400 uppercase tracking-wider font-semibold bg-white/[0.01]">
                    <th className="py-4 px-6">Student Info</th>
                    <th className="py-4 px-4">Enrollments</th>
                    <th className="py-4 px-4 text-right">Operations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-gray-500">
                        No students found.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student) => {
                      const studentEnrs = enrollments.filter(e => e.studentId === student.id);
                      const isSelected = selectedStudent?.id === student.id;

                      return (
                        <tr
                          key={student.id}
                          onClick={() => setSelectedStudent(student)}
                          className={`hover:bg-white/[0.02] cursor-pointer transition-all ${
                            isSelected ? 'bg-purple-950/10' : ''
                          }`}
                        >
                          <td className="py-4 px-6 flex items-center gap-3">
                            <img src={student.profilePicUrl} className="w-9 h-9 rounded-full object-cover border border-white/10" alt="" />
                            <div className="overflow-hidden">
                              <div className="font-semibold text-gray-200 truncate">{student.fullName}</div>
                              <div className="text-[10px] text-gray-500 truncate flex items-center gap-1 mt-0.5">
                                <Mail className="w-3 h-3" />
                                <span>{student.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[10px] font-semibold text-gray-300">
                              {studentEnrs.length} Courses
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteStudent(student.id);
                              }}
                              className="p-1.5 hover:bg-white/5 rounded-lg text-gray-500 hover:text-red-400 transition-colors"
                              title="Delete Student"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Student Profile Workspace / Details Drawer (Right 1 column) */}
          <div className="space-y-6">
            {selectedStudent ? (
              <div className="glass-panel rounded-3xl p-6 space-y-6 relative border border-white/5">
                {/* Close Drawer button */}
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="absolute right-4 top-4 text-gray-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Selected Student profile info */}
                <div className="text-center pt-2">
                  <img
                    src={selectedStudent.profilePicUrl}
                    className="w-20 h-20 rounded-full object-cover mx-auto border border-purple-500/25 glow-accent mb-3"
                    alt=""
                  />
                  <h3 className="font-bold text-base text-gray-200">{selectedStudent.fullName}</h3>
                  <span className="text-[10px] text-gray-400 mt-1 block">{selectedStudent.email}</span>
                </div>

                {/* Course Enrollments Section */}
                <div className="space-y-4 border-t border-white/5 pt-5">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Enrolled Paths</h4>
                    <button
                      onClick={() => setShowEnrollModal(true)}
                      className="px-2.5 py-1 text-[10px] font-semibold bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 border border-purple-500/20 rounded-lg flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Enroll</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {enrollments.filter(e => e.studentId === selectedStudent.id).length === 0 ? (
                      <div className="text-center py-4 text-xs text-gray-500 italic">
                        Not enrolled in any courses.
                      </div>
                    ) : (
                      enrollments.filter(e => e.studentId === selectedStudent.id).map(enr => {
                        const course = courses.find(c => c.id === enr.courseId);
                        return (
                          <div
                            key={enr.id}
                            className="p-3 rounded-xl border border-white/5 bg-white/[0.01] flex justify-between items-center text-xs"
                          >
                            <div className="overflow-hidden mr-2">
                              <div className="font-semibold text-gray-200 truncate">{course?.title}</div>
                              <div className="text-[10px] text-gray-500 mt-0.5">{enr.progressPercentage}% complete &bull; {enr.status}</div>
                            </div>
                            <button
                              onClick={() => handleDeenroll(selectedStudent.id, enr.courseId)}
                              className="p-1 text-gray-500 hover:text-red-400"
                              title="De-enroll Student"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Approved Certificates widget */}
                <div className="space-y-3 border-t border-white/5 pt-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Awarded Certificates</h4>
                  <div className="space-y-1.5">
                    {certificates.filter(c => c.studentId === selectedStudent.id && c.status === 'approved').length === 0 ? (
                      <div className="text-xs text-gray-500 italic">No certificates verified.</div>
                    ) : (
                      certificates.filter(c => c.studentId === selectedStudent.id && c.status === 'approved').map(cert => {
                        const course = courses.find(co => co.id === cert.courseId);
                        return (
                          <div key={cert.id} className="flex items-center gap-2 text-xs text-green-400 bg-green-950/10 border border-green-500/10 p-2.5 rounded-xl">
                            <Award className="w-4 h-4 shrink-0" />
                            <div className="overflow-hidden">
                              <div className="font-semibold truncate text-gray-200">{course?.title.split(':')[0]}</div>
                              <div className="text-[9px] text-gray-500 font-mono tracking-wider mt-0.5">{cert.certNumber}</div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

              </div>
            ) : (
              <div className="glass-panel rounded-3xl p-12 text-center text-gray-500">
                <GraduationCap className="w-12 h-12 mx-auto text-gray-600 mb-4" />
                <p className="text-xs">Select a student from the listing table to manage courses, progress, and credentials.</p>
              </div>
            )}
          </div>
        </div>

        {/* MODAL 1: ADD STUDENT */}
        <AnimatePresence>
          {showAddModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-md glass-panel rounded-3xl p-6 relative"
              >
                <button
                  onClick={() => setShowAddModal(false)}
                  className="absolute right-4 top-4 text-gray-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>

                <h3 className="text-lg font-bold font-sans mb-4">Add New Student</h3>
                <form onSubmit={handleCreateStudent} className="space-y-4">
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={newStudentName}
                      onChange={(e) => setNewStudentName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50"
                    />
                  </div>
                  
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={newStudentEmail}
                      onChange={(e) => setNewStudentEmail(e.target.value)}
                      placeholder="e.g. john@university.edu"
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 font-semibold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all glow-accent"
                  >
                    <span>Save Student Account</span>
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* MODAL 2: ENROLL IN COURSE */}
        <AnimatePresence>
          {showEnrollModal && selectedStudent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-md glass-panel rounded-3xl p-6 relative"
              >
                <button
                  onClick={() => setShowEnrollModal(false)}
                  className="absolute right-4 top-4 text-gray-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>

                <h3 className="text-lg font-bold font-sans mb-1">Manual Enrollment</h3>
                <p className="text-xs text-gray-400 mb-4">Select the course path for {selectedStudent.fullName}.</p>
                
                <form onSubmit={handleEnrollStudent} className="space-y-4">
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Select Program Course</label>
                    <select
                      required
                      value={enrollCourseId}
                      onChange={(e) => setEnrollCourseId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-slate-900 outline-none text-xs focus:border-purple-500/50 text-white"
                    >
                      <option value="">-- Choose Course --</option>
                      {courses.map(course => (
                        <option key={course.id} value={course.id}>
                          {course.title} ({course.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 font-semibold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all glow-accent"
                  >
                    <span>Authorize Enrollment</span>
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* MODAL 3: IMPORT ROSTER */}
        <AnimatePresence>
          {showRosterModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-lg glass-panel rounded-3xl p-6 relative"
              >
                <button
                  onClick={() => setShowRosterModal(false)}
                  className="absolute right-4 top-4 text-gray-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>

                <h3 className="text-lg font-bold font-sans mb-1">Batch Student Roster Import</h3>
                <p className="text-xs text-gray-400 mb-4">Paste rows of student comma-separated records. Pattern: Name, Email</p>
                
                <form onSubmit={handleImportRoster} className="space-y-4">
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">CSV Raw Data</label>
                    <textarea
                      rows={6}
                      required
                      value={rosterData}
                      onChange={(e) => setRosterData(e.target.value)}
                      placeholder="Rajesh Kumar, rajesh@ece.college.edu&#10;Priya Sharma, priya.sharma@design.com&#10;Vikram Singh, vikram@tech.edu"
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50 font-mono resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 font-semibold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all glow-accent"
                  >
                    <span>Import and Seed Accounts</span>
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
