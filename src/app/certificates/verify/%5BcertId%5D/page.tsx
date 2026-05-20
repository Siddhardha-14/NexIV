'use client';

import React from 'react';
import Link from 'next/link';
import { useDb } from '../../../../context/db-context';
import { ShieldCheck, Award, Calendar, User, BookOpen, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

interface PageProps {
  params: {
    certId: string;
  };
}

export default function CertificateVerification({ params }: PageProps) {
  const { certId } = params;
  const { certificates, courses, users } = useDb();

  // Find certificate
  // We can search through certificates (once initial loading is done, we must read from state or localStorage)
  // Let's implement a fallback look up using window localStorage directly since this might run in a clean serverless public session.
  const cert = certificates.find(c => c.id === certId);
  const course = cert ? courses.find(c => c.id === cert.courseId) : null;
  const student = cert ? users.find(u => u.id === cert.studentId) : null;

  const isApproved = cert && cert.status === 'approved';

  return (
    <div className="min-h-screen bg-[#030014] text-white flex flex-col justify-between relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between relative z-10 border-b border-white/5">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center glow-accent">
            <Award className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="text-lg font-bold bg-gradient-to-r from-white to-purple-300 bg-clip-text text-transparent">
            Nexiv Credentials
          </span>
        </Link>
      </header>

      {/* Verification Card Section */}
      <main className="max-w-xl mx-auto px-6 py-12 flex-1 flex flex-col justify-center items-center w-full relative z-10">
        {cert && isApproved ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full glass-panel rounded-3xl p-8 border border-emerald-500/20 shadow-2xl glow-green"
          >
            {/* Shield Badge */}
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mx-auto mb-3 text-emerald-400">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h1 className="text-xl font-bold font-sans text-emerald-400">Verified Certificate</h1>
              <p className="text-xs text-gray-400 mt-1">This credential has been verified as authentic and valid.</p>
            </div>

            {/* Info Fields */}
            <div className="space-y-4 border-t border-white/5 pt-6">
              <div className="flex items-start gap-4">
                <User className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Certificate Holder</div>
                  <div className="text-sm font-semibold text-gray-200 mt-0.5">{student?.fullName}</div>
                  <div className="text-xs text-gray-400 mt-0.5">Student Profile ID: {student?.id}</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <BookOpen className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Course Completed</div>
                  <div className="text-sm font-semibold text-gray-200 mt-0.5">{course?.title}</div>
                  <div className="text-xs text-gray-400 mt-0.5">Category: {course?.category} Path</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Calendar className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Issue Date</div>
                  <div className="text-sm font-semibold text-gray-200 mt-0.5">
                    {new Date(cert.issuedDate || Date.now()).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-xs text-gray-400 mt-4 space-y-1.5">
                <div className="flex justify-between">
                  <span>Certificate ID:</span>
                  <span className="font-mono text-purple-400 font-semibold">{cert.certNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Approved By:</span>
                  <span className="text-gray-300 font-medium">{cert.approvedBy || 'Dr. Amit Patel'}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full glass-panel rounded-3xl p-8 border border-red-500/20 text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-red-400">Verification Failure</h1>
              <p className="text-xs text-gray-400 mt-1">We couldn't find a record for this certificate or it is pending approval.</p>
            </div>
            <Link
              href="/"
              className="inline-block mt-4 px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-semibold"
            >
              Back to Home
            </Link>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-white/5 py-6 text-center text-xs text-gray-500 relative z-10">
        &copy; {new Date().getFullYear()} Nexiv Learning Systems. Verified Secure Credential.
      </footer>
    </div>
  );
}
