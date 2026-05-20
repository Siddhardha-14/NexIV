'use client';

import React, { useState, useEffect } from 'react';
import { useDb } from '../../../../context/db-context';
import Navbar from '../../../../components/navbar';
import { CheckSquare, Award, Clock, FileText, CheckCircle2, XCircle, AlertCircle, X, ChevronRight, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SubmissionsQueue() {
  const { currentUser, users, courses, tasks, submissions, certificates, gradeSubmission, approveCertificate, rejectCertificate } = useDb();

  const [activeTab, setActiveTab] = useState<'submissions' | 'certificates'>('submissions');
  const [selectedSub, setSelectedSub] = useState<any>(null);
  
  // Grade Form
  const [score, setScore] = useState(85);
  const [feedback, setFeedback] = useState('');
  
  // Reject Cert Form
  const [selectedCert, setSelectedCert] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState('');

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

  // Submissions Data
  const pendingSubmissions = submissions.map(sub => {
    const student = users.find(u => u.id === sub.studentId);
    const task = tasks.find(t => t.id === sub.taskId);
    const course = courses.find(c => c.id === task?.courseId);
    
    return {
      ...sub,
      studentName: student?.fullName || 'Unknown Student',
      studentEmail: student?.email || '',
      taskTitle: task?.title || 'Unknown Task',
      courseTitle: course?.title || 'Unknown Course',
      pointsPossible: task?.points || 100
    };
  });

  const activeSubmissions = pendingSubmissions.filter(s => s.status === 'submitted');
  const gradedSubmissions = pendingSubmissions.filter(s => s.status === 'graded' || s.status === 'needs-revision');

  // Certificates Data
  const pendingCerts = certificates.filter(c => c.status === 'pending').map(cert => {
    const student = users.find(u => u.id === cert.studentId);
    const course = courses.find(co => co.id === cert.courseId);

    return {
      ...cert,
      studentName: student?.fullName || 'Unknown Student',
      courseTitle: course?.title || 'Unknown Course'
    };
  });

  const processedCerts = certificates.filter(c => c.status === 'approved' || c.status === 'rejected').map(cert => {
    const student = users.find(u => u.id === cert.studentId);
    const course = courses.find(co => co.id === cert.courseId);

    return {
      ...cert,
      studentName: student?.fullName || 'Unknown Student',
      courseTitle: course?.title || 'Unknown Course'
    };
  });

  // Grade action handlers
  const handleGradeApprove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;
    gradeSubmission(selectedSub.id, 'graded', score, feedback);
    setSelectedSub(null);
    setFeedback('');
  };

  const handleGradeRevision = () => {
    if (!selectedSub) return;
    gradeSubmission(selectedSub.id, 'needs-revision', 0, feedback || 'Please revise and resubmit your draft.');
    setSelectedSub(null);
    setFeedback('');
  };

  // Certificate action handlers
  const handleApproveCert = (certId: string) => {
    approveCertificate(certId, currentUser.fullName);
  };

  const handleRejectCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCert || rejectionReason.trim() === '') return;
    rejectCertificate(selectedCert.id, rejectionReason);
    setSelectedCert(null);
    setRejectionReason('');
  };

  return (
    <div className="min-h-screen bg-[#030014] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-sans">Evaluation & Certifications Queue</h1>
          <p className="text-gray-400 text-sm mt-1">Grade student task submissions and verify auto-generated completion certificates.</p>
        </div>

        {/* Tab Selection */}
        <div className="flex gap-4 border-b border-white/5 pb-4 mb-6">
          <button
            onClick={() => setActiveTab('submissions')}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'submissions'
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white bg-white/5 hover:bg-white/10'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>Grading Queue ({activeSubmissions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('certificates')}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'certificates'
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white bg-white/5 hover:bg-white/10'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Certificate Approval ({pendingCerts.length})</span>
          </button>
        </div>

        {/* Tab 1: Submissions Workbench */}
        {activeTab === 'submissions' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Pending Table (Left 2 cols) */}
            <div className="lg:col-span-2 space-y-6">
              <div className="glass-panel rounded-3xl overflow-hidden border border-white/5">
                <div className="p-5 border-b border-white/5 bg-white/[0.01]">
                  <h3 className="text-sm font-bold text-gray-300">Pending Evaluation Queue</h3>
                </div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-[10px] text-gray-400 uppercase tracking-wider font-semibold">
                      <th className="py-4 px-6">Student & Course</th>
                      <th className="py-4 px-4">Task Milestone</th>
                      <th className="py-4 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-xs">
                    {activeSubmissions.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-8 text-center text-gray-500">
                          Excellent job! The grading queue is empty.
                        </td>
                      </tr>
                    ) : (
                      activeSubmissions.map((sub) => (
                        <tr key={sub.id} className="hover:bg-white/[0.02]">
                          <td className="py-4 px-6">
                            <div className="font-semibold text-gray-200">{sub.studentName}</div>
                            <span className="text-[10px] text-purple-400 block mt-0.5">{sub.courseTitle}</span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="font-semibold text-gray-200">{sub.taskTitle}</div>
                            <span className="text-[10px] text-gray-500 block mt-0.5">File: {sub.fileName}</span>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <button
                              onClick={() => {
                                setSelectedSub(sub);
                                setScore(85);
                                setFeedback('');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-xs font-semibold"
                            >
                              Grade
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* History Table */}
              <div className="glass-panel rounded-3xl overflow-hidden border border-white/5 opacity-80">
                <div className="p-5 border-b border-white/5 bg-white/[0.01]">
                  <h3 className="text-sm font-bold text-gray-400">Recently Evaluated</h3>
                </div>
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-white/5 text-xs text-gray-400">
                    {gradedSubmissions.length === 0 ? (
                      <tr>
                        <td className="py-6 text-center text-gray-600">No grading records found.</td>
                      </tr>
                    ) : (
                      gradedSubmissions.slice(0, 5).map((sub) => (
                        <tr key={sub.id}>
                          <td className="py-3 px-6">
                            <span className="font-semibold text-gray-300">{sub.studentName}</span>
                            <span className="text-[10px] text-gray-500 block mt-0.5">{sub.taskTitle}</span>
                          </td>
                          <td className="py-3 px-4">
                            {sub.status === 'graded' ? (
                              <span className="text-green-400 font-bold">Graded: {sub.score}/100</span>
                            ) : (
                              <span className="text-amber-400 font-bold">Revision Requested</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right text-[10px] text-gray-500">
                            {new Date(sub.submittedAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Sidebar Inspector Panel */}
            <div className="space-y-6">
              {selectedSub ? (
                <div className="glass-panel rounded-3xl p-6 space-y-5 border border-white/5">
                  <div className="flex justify-between items-start border-b border-white/5 pb-4">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Submission Evaluation</h4>
                      <h3 className="font-bold text-sm text-gray-200 mt-1">{selectedSub.studentName}</h3>
                    </div>
                    <button onClick={() => setSelectedSub(null)} className="text-gray-500 hover:text-white">
                      <X className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="text-gray-400">Assignment Path:</span>
                      <div className="font-semibold text-purple-400 mt-0.5">{selectedSub.taskTitle}</div>
                    </div>
                    <div>
                      <span className="text-gray-400">Uploaded File attachment:</span>
                      <div className="font-mono text-gray-200 bg-white/5 p-2 rounded-lg mt-1 border border-white/5 flex items-center justify-between">
                        <span className="truncate mr-2">{selectedSub.fileName}</span>
                        <a href="#" className="text-purple-400 hover:underline shrink-0 text-[10px]">Download</a>
                      </div>
                    </div>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleGradeApprove} className="space-y-4 border-t border-white/5 pt-4">
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Score (out of {selectedSub.pointsPossible})</label>
                      <input
                        type="number"
                        max={selectedSub.pointsPossible}
                        required
                        value={score}
                        onChange={(e) => setScore(parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/5 outline-none text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Feedback Comments</label>
                      <textarea
                        rows={3}
                        required
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Write constructive evaluation notes..."
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/5 outline-none text-xs resize-none focus:border-purple-500/50"
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={handleGradeRevision}
                        className="flex-1 py-2.5 bg-amber-600/10 border border-amber-500/20 hover:bg-amber-600/20 text-amber-300 text-xs font-semibold rounded-xl"
                      >
                        Request Revision
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl glow-accent"
                      >
                        Grade & Approve
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="glass-panel rounded-3xl p-12 text-center text-gray-500">
                  <CheckSquare className="w-12 h-12 mx-auto text-gray-600 mb-4" />
                  <p className="text-xs">Select a submission from the list to view files, request revisions, and issue scores.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Certificate Approvals */}
        {activeTab === 'certificates' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Pending queue */}
            <div className="lg:col-span-2 space-y-6">
              <div className="glass-panel rounded-3xl overflow-hidden border border-white/5">
                <div className="p-5 border-b border-white/5 bg-white/[0.01]">
                  <h3 className="text-sm font-bold text-gray-300">Pending Credential Reviews</h3>
                </div>
                
                {pendingCerts.length === 0 ? (
                  <div className="p-12 text-center text-gray-500">
                    No certificates pending verification.
                  </div>
                ) : (
                  <div className="divide-y divide-white/5">
                    {pendingCerts.map((cert) => (
                      <div key={cert.id} className="p-5 flex justify-between items-center text-xs">
                        <div>
                          <h4 className="font-semibold text-gray-200">{cert.studentName}</h4>
                          <span className="text-[10px] text-purple-400 block mt-0.5">{cert.courseTitle}</span>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => setSelectedCert(cert)}
                            className="px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[10px] font-semibold"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleApproveCert(cert.id)}
                            className="px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-[10px] font-semibold flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Verify & Sign</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* History approved certs */}
              <div className="glass-panel rounded-3xl overflow-hidden border border-white/5 opacity-80">
                <div className="p-5 border-b border-white/5 bg-white/[0.01]">
                  <h3 className="text-sm font-bold text-gray-400">Recently Approved Certificates</h3>
                </div>
                <div className="divide-y divide-white/5 text-xs text-gray-400">
                  {processedCerts.length === 0 ? (
                    <div className="p-6 text-center text-gray-600">No credential records verified.</div>
                  ) : (
                    processedCerts.slice(0, 5).map((cert) => (
                      <div key={cert.id} className="p-4 flex justify-between items-center">
                        <div>
                          <div className="font-semibold text-gray-300">{cert.studentName}</div>
                          <span className="text-[10px] text-gray-500 block mt-0.5">{cert.courseTitle}</span>
                        </div>
                        <div className="text-right">
                          {cert.status === 'approved' ? (
                            <span className="text-[9px] font-bold text-green-400 bg-green-950/20 border border-green-500/20 px-2 py-0.5 rounded">APPROVED</span>
                          ) : (
                            <span className="text-[9px] font-bold text-red-400 bg-red-950/20 border border-red-500/20 px-2 py-0.5 rounded">REJECTED</span>
                          )}
                          <span className="text-[9px] text-gray-500 font-mono tracking-wider block mt-1">{cert.certNumber}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar Rejection Dialog Box */}
            <div className="space-y-6">
              {selectedCert ? (
                <div className="glass-panel rounded-3xl p-6 space-y-4 border border-white/5">
                  <div className="flex justify-between items-start border-b border-white/5 pb-3">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Reject Credential</h4>
                      <h3 className="font-bold text-sm text-gray-200 mt-1">{selectedCert.studentName}</h3>
                    </div>
                    <button onClick={() => setSelectedCert(null)} className="text-gray-500 hover:text-white">
                      <X className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  <form onSubmit={handleRejectCert} className="space-y-4 text-xs">
                    <div>
                      <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Reason for Rejection</label>
                      <textarea
                        rows={3}
                        required
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Write detailed reasons (e.g. pending final evaluation task revision)..."
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/5 outline-none text-xs resize-none focus:border-purple-500/50"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-xs"
                    >
                      Issue Rejection Order
                    </button>
                  </form>
                </div>
              ) : (
                <div className="glass-panel rounded-3xl p-12 text-center text-gray-500">
                  <Award className="w-12 h-12 mx-auto text-gray-600 mb-4" />
                  <p className="text-xs">To reject a completion certificate, click the "Reject" button in the queue table to detail the revision items.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
