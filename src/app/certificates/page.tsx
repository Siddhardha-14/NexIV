'use client';

import React, { useState, useEffect } from 'react';
import { useDb } from '../../context/db-context';
import Navbar from '../../components/navbar';
import { Award, Download, ExternalLink, Calendar, CheckCircle2, ShieldCheck, PlayCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { jsPDF } from 'jspdf';

export default function Certificates() {
  const { currentUser, certificates, courses } = useDb();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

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

  // Get student's certificates
  const studentCerts = certificates.filter(c => c.studentId === currentUser.id);

  // PDF Generator using jsPDF
  const generatePDF = (cert: any, courseTitle: string) => {
    setDownloadingId(cert.id);

    setTimeout(() => {
      // Create landscape A4 PDF: 297mm x 210mm
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const width = doc.internal.pageSize.getWidth(); // 297
      const height = doc.internal.pageSize.getHeight(); // 210

      // 1. Draw premium dark slate background
      doc.setFillColor(15, 15, 26);
      doc.rect(0, 0, width, height, 'F');

      // 2. Draw gold-colored outer border
      doc.setDrawColor(212, 175, 55); // Gold color
      doc.setLineWidth(1.5);
      doc.rect(8, 8, width - 16, height - 16);

      // 3. Draw inner purple thin border
      doc.setDrawColor(168, 85, 247); // Violet
      doc.setLineWidth(0.5);
      doc.rect(10, 10, width - 20, height - 20);

      // 4. Header Logo text
      doc.setTextColor(168, 85, 247); // Violet
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('N E X I V', width / 2, 28, { align: 'center' });

      doc.setTextColor(255, 255, 255);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('STUDENT LEARNING & CREDENTIAL SUITE', width / 2, 33, { align: 'center' });

      // 5. Title of Certificate
      doc.setTextColor(212, 175, 55); // Gold
      doc.setFont('Times', 'italic');
      doc.setFontSize(36);
      doc.text('Certificate of Completion', width / 2, 58, { align: 'center' });

      // 6. Certification Text
      doc.setTextColor(220, 220, 220);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(14);
      doc.text('This is proudly awarded to', width / 2, 78, { align: 'center' });

      // 7. Student Name (Large white text)
      doc.setTextColor(255, 255, 255);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(26);
      doc.text(currentUser.fullName, width / 2, 94, { align: 'center' });

      // 8. Fulfillment Text
      doc.setTextColor(180, 180, 180);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(12);
      doc.text('for successfully concluding all requirements and practical projects of the course', width / 2, 106, { align: 'center' });

      // 9. Course Name
      doc.setTextColor(168, 85, 247); // Violet
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(18);
      doc.text(courseTitle, width / 2, 118, { align: 'center' });

      // 10. Date and Cert ID
      doc.setTextColor(150, 150, 150);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      const dateStr = new Date(cert.issuedDate || Date.now()).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' });
      doc.text(`Issue Date: ${dateStr}`, width / 2, 130, { align: 'center' });
      doc.text(`Certificate ID: ${cert.certNumber}`, width / 2, 136, { align: 'center' });

      // 11. Draw Mock QR Code (small squares)
      const qrX = 40;
      const qrY = 150;
      const qrSize = 25;
      
      // QR Box border
      doc.setDrawColor(255, 255, 255, 0.15);
      doc.rect(qrX - 2, qrY - 2, qrSize + 4, qrSize + 4);
      
      doc.setFillColor(255, 255, 255);
      doc.rect(qrX, qrY, qrSize, qrSize, 'F');
      
      // Draw random black squares to simulate QR code pixels
      doc.setFillColor(0, 0, 0);
      // Main anchor squares
      doc.rect(qrX, qrY, 8, 8, 'F');
      doc.rect(qrX + qrSize - 8, qrY, 8, 8, 'F');
      doc.rect(qrX, qrY + qrSize - 8, 8, 8, 'F');
      // Inner whites
      doc.setFillColor(255, 255, 255);
      doc.rect(qrX + 2, qrY + 2, 4, 4, 'F');
      doc.rect(qrX + qrSize - 6, qrY + 2, 4, 4, 'F');
      doc.rect(qrX + 2, qrY + qrSize - 6, 4, 4, 'F');
      // Random noisy dots
      doc.setFillColor(0, 0, 0);
      for (let i = 0; i < 15; i++) {
        const dotX = qrX + 8 + Math.floor(Math.random() * (qrSize - 16));
        const dotY = qrY + 8 + Math.floor(Math.random() * (qrSize - 16));
        doc.rect(dotX, dotY, 2, 2, 'F');
      }

      // Verification url label
      doc.setTextColor(150, 150, 150);
      doc.setFontSize(8);
      doc.text('Scan or visit to verify details:', qrX + qrSize + 6, qrY + 8);
      doc.setTextColor(168, 85, 247);
      doc.text(`skillvault.edu/verify/${cert.id}`, qrX + qrSize + 6, qrY + 14);

      // 12. Signature Line (Right side)
      const sigX = width - 85;
      const sigY = 160;
      doc.setDrawColor(212, 175, 55, 0.4);
      doc.line(sigX, sigY, sigX + 50, sigY);
      
      doc.setTextColor(255, 255, 255);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(cert.approvedBy || 'Dr. Amit Patel', sigX + 25, sigY + 5, { align: 'center' });
      doc.setTextColor(150, 150, 150);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('Authorized Educator Signature', sigX + 25, sigY + 9, { align: 'center' });

      // Stylized digital signature scribble (gold colored curves)
      doc.setDrawColor(212, 175, 55, 0.85);
      doc.setLineWidth(0.4);
      doc.line(sigX + 5, sigY - 6, sigX + 15, sigY - 2);
      doc.line(sigX + 15, sigY - 2, sigX + 25, sigY - 8);
      doc.line(sigX + 25, sigY - 8, sigX + 35, sigY - 3);
      doc.line(sigX + 35, sigY - 3, sigX + 45, sigY - 5);

      // Save PDF
      doc.save(`Certificate_${cert.certNumber}.pdf`);
      setDownloadingId(null);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#030014] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-sans">Credential Showcase</h1>
          <p className="text-gray-400 text-sm mt-1">Review, download, and verify your achieved digital certificates.</p>
        </div>

        {/* Certificates Grid */}
        {studentCerts.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center max-w-lg mx-auto mt-12">
            <Award className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold">No certificates earned yet</h3>
            <p className="text-gray-400 text-sm mt-1.5 leading-relaxed">
              Once you finish 100% of the lessons in a course and score passing grades on all assignments, the system automatically drafts your certificate for educator approval.
            </p>
            <div className="mt-6 flex justify-center">
              <Link
                href="/dashboard"
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-xs font-semibold rounded-xl flex items-center gap-2"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Resume Learning</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {studentCerts.map((cert) => {
              const course = courses.find(c => c.id === cert.courseId);
              const courseTitle = course?.title || 'Specialized Track';
              const isApproved = cert.status === 'approved';
              const isPending = cert.status === 'pending';
              const isRejected = cert.status === 'rejected';

              return (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-panel rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-72 border border-white/5 shadow-xl hover:border-purple-500/30 transition-all duration-300"
                >
                  {/* Decorative background logo */}
                  <Award className="absolute right-[-10px] bottom-[-10px] w-48 h-48 text-white/[0.02] pointer-events-none" />

                  {/* Top line */}
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-300">
                        {course?.category || 'ECE Path'}
                      </span>
                      <h3 className="font-bold text-base text-gray-200 mt-2.5 line-clamp-2 pr-6">
                        {courseTitle}
                      </h3>
                    </div>

                    <div className="shrink-0">
                      {isApproved ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold text-green-400 bg-green-950/20 border border-green-500/20">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      ) : isPending ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold text-purple-300 bg-purple-950/20 border border-purple-500/20">
                          Pending
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold text-red-400 bg-red-950/20 border border-red-500/20">
                          Rejected
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Middle Info */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] text-gray-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-purple-500/50" />
                      <span>Issued on {new Date(cert.issuedDate || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    <div className="text-[10px] text-purple-400 font-mono tracking-wider">
                      ID: {cert.certNumber}
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="border-t border-white/5 pt-4 flex gap-3">
                    {isApproved ? (
                      <>
                        <button
                          onClick={() => generatePDF(cert, courseTitle)}
                          disabled={downloadingId === cert.id}
                          className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-xs font-semibold rounded-2xl flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                        >
                          {downloadingId === cert.id ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <>
                              <Download className="w-4 h-4" />
                              <span>Download PDF</span>
                            </>
                          )}
                        </button>
                        <Link
                          href={`/certificates/verify/${cert.id}`}
                          className="px-4 py-3 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all"
                        >
                          <span>Verify Link</span>
                          <ExternalLink className="w-4 h-4 text-gray-400" />
                        </Link>
                      </>
                    ) : isRejected ? (
                      <div className="text-xs text-red-400">
                        <span className="font-bold">Rejection Reason:</span> {cert.rejectionReason}
                      </div>
                    ) : (
                      <div className="text-xs text-gray-400 italic">
                        Awaiting review by admin. You will receive an email once approved.
                      </div>
                    )}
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
