'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useDb } from '../../../../../context/db-context';
import Navbar from '../../../../../components/navbar';
import { BookOpen, Calendar, Clock, Award, ArrowLeft, Upload, FileText, CheckCircle2, AlertCircle, X, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

interface PageProps {
  params: {
    courseId: string;
    taskId: string;
  };
}

export default function TaskDetails({ params }: PageProps) {
  const { courseId, taskId } = params;
  const { currentUser, courses, tasks, submissions, submitTask } = useDb();

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!currentUser) {
      window.location.href = '/login';
    }
  }, [currentUser]);

  // Find course, task, and submission
  const course = courses.find(c => c.id === courseId);
  const task = tasks.find(t => t.id === taskId);
  const studentSubmission = submissions.find(s => s.taskId === taskId && s.studentId === currentUser?.id);

  if (!currentUser || !course || !task) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030014]">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isOverdue = new Date(task.dueDate) < new Date() && !studentSubmission;
  const daysLeft = Math.ceil((new Date(task.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

  // File drag & drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (file: File) => {
    setUploadError(null);
    
    // File size check: < 50MB
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      setUploadError("File is too large. Maximum file size is 50MB.");
      return false;
    }

    // Allowed extensions check
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    if (!fileExt || !task.allowedTypes.includes(fileExt)) {
      setUploadError(`Invalid file format. Allowed formats: ${task.allowedTypes.join(', ').toUpperCase()}`);
      return false;
    }

    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
      }
    }
  };

  const triggerUpload = () => {
    if (!selectedFile) return;
    
    setIsUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            submitTask(task.id, selectedFile.name);
            setIsUploading(false);
            setSelectedFile(null);
            
            // Trigger confetti for satisfaction
            confetti({
              particleCount: 50,
              spread: 40,
              origin: { y: 0.8 }
            });
          }, 400);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setUploadError(null);
  };

  return (
    <div className="min-h-screen bg-[#030014] text-white flex flex-col justify-between">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
        {/* Back Link */}
        <Link
          href={`/courses/${courseId}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Classroom</span>
        </Link>

        {/* Task Title card */}
        <div className="glass-panel rounded-3xl p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div>
              <span className="text-[9px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-300">
                {task.taskType}
              </span>
              <h1 className="text-xl md:text-2xl font-bold font-sans mt-2">{task.title}</h1>
              <span className="text-xs text-gray-400 mt-1 block">{course.title}</span>
            </div>
            
            <p className="text-sm text-gray-300 leading-relaxed font-light">{task.description}</p>
          </div>

          <div className="space-y-4 border-t md:border-t-0 md:border-l border-white/5 pt-6 md:pt-0 md:pl-6 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400">Points Worth</span>
                <span className="font-bold text-purple-300">{task.points} pts</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400">File Limits</span>
                <span className="font-semibold text-gray-200">Max 50MB</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400">Format types</span>
                <span className="font-mono text-purple-400 uppercase text-[10px] tracking-wider">
                  {task.allowedTypes.join(', ')}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-3">
              <Clock className="w-5 h-5 text-purple-400 shrink-0" />
              <div>
                <div className="text-[10px] text-gray-400 uppercase font-bold">Due Date</div>
                <div className="text-xs font-semibold">
                  {new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
                {isOverdue ? (
                  <span className="text-[9px] text-red-400 font-bold block mt-0.5">OVERDUE</span>
                ) : daysLeft <= 2 ? (
                  <span className="text-[9px] text-amber-400 font-bold block mt-0.5">{daysLeft} days left</span>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Submission Work Bench */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Submission Uploader / Resubmit Area */}
          <div className="md:col-span-2 glass-panel rounded-3xl p-6 space-y-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
              <Upload className="w-4 h-4 text-purple-400" />
              <span>Solution Workbench</span>
            </h2>

            {/* Check if current task status allows uploading */}
            {(!studentSubmission || studentSubmission.status === 'needs-revision') ? (
              <div className="space-y-4">
                {studentSubmission?.status === 'needs-revision' && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Revision Requested:</span> {studentSubmission.feedback}
                    </div>
                  </div>
                )}

                {!selectedFile ? (
                  /* Drag and Drop Zone */
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-3 ${
                      dragActive 
                        ? 'border-purple-500 bg-purple-500/5' 
                        : 'border-white/10 hover:border-purple-500/40 hover:bg-white/[0.01]'
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={handleFileChange}
                      accept={task.allowedTypes.map(t => `.${t}`).join(',')}
                    />
                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-gray-200">Drag & drop your file here, or <span className="text-purple-400 underline">browse</span></span>
                      <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider font-mono">
                        Allowed: {task.allowedTypes.join(', ')} (Max 50MB)
                      </p>
                    </div>
                  </div>
                ) : (
                  /* File selected / Uploading indicator */
                  <div className="p-5 rounded-2xl border border-purple-500/30 bg-purple-500/5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 overflow-hidden flex-1">
                      <FileText className="w-10 h-10 text-purple-400 shrink-0" />
                      <div className="overflow-hidden flex-1">
                        <div className="font-semibold text-xs truncate text-gray-200">{selectedFile.name}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</div>
                        
                        {isUploading && (
                          <div className="w-full mt-2">
                            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-purple-500 transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {!isUploading ? (
                      <button onClick={removeSelectedFile} className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-red-400 cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold text-purple-300">{uploadProgress}%</span>
                    )}
                  </div>
                )}

                {uploadError && (
                  <div className="text-red-400 text-xs flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {selectedFile && !isUploading && (
                  <button
                    onClick={triggerUpload}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 font-semibold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all glow-accent cursor-pointer"
                  >
                    <span>Submit Assignment</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              /* Already submitted card */
              <div className="border border-white/5 bg-slate-950/40 rounded-2xl p-6 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-green-500/70 mx-auto" />
                <div>
                  <h3 className="font-bold text-sm">Assignment Submitted Successfully</h3>
                  <p className="text-xs text-gray-400 mt-1">Uploaded file: <span className="font-mono text-purple-300">{studentSubmission.fileName}</span></p>
                  <p className="text-[10px] text-gray-500 mt-1">Submitted on {new Date(studentSubmission.submittedAt).toLocaleString()}</p>
                </div>
              </div>
            )}
          </div>

          {/* Submission Status & Grading Feedback */}
          <div className="glass-panel rounded-3xl p-6 space-y-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
              <Award className="w-4 h-4 text-purple-400" />
              <span>Grading Status</span>
            </h2>

            {!studentSubmission ? (
              <div className="py-8 text-center text-gray-500 space-y-2">
                <AlertCircle className="w-8 h-8 mx-auto text-gray-600" />
                <p className="text-xs">No submission recorded yet.</p>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-bold">Current Status</span>
                  <div className="mt-1">
                    {studentSubmission.status === 'graded' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold text-green-400 bg-green-950/20 border border-green-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Graded
                      </span>
                    ) : studentSubmission.status === 'needs-revision' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold text-amber-400 bg-amber-950/20 border border-amber-500/20">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Needs Revision
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold text-purple-300 bg-purple-950/20 border border-purple-500/20">
                        <Clock className="w-3.5 h-3.5" />
                        Submitted (Pending)
                      </span>
                    )}
                  </div>
                </div>

                {studentSubmission.status === 'graded' && (
                  <div className="p-4 rounded-xl bg-purple-950/15 border border-purple-500/10 space-y-3">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="text-xs text-gray-400">Score Earned</span>
                      <span className="text-lg font-bold text-purple-300">{studentSubmission.score} / 100</span>
                    </div>
                    {studentSubmission.feedback && (
                      <div>
                        <span className="text-[9px] uppercase font-bold text-gray-500 block mb-1">Educator Feedback</span>
                        <p className="text-xs text-gray-300 leading-relaxed font-light italic">
                          "{studentSubmission.feedback}"
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
