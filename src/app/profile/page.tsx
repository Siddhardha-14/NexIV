'use client';

import React, { useState, useEffect } from 'react';
import { useDb } from '../../context/db-context';
import Navbar from '../../components/navbar';
import { User, Mail, Award, BookOpen, Settings, Plus, X, Calendar, Download, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProfilePage() {
  const { currentUser, enrollments, courses, certificates, updateProfile } = useDb();

  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [skillsStr, setSkillsStr] = useState('');
  const [skillsList, setSkillsList] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      window.location.href = '/login';
    } else {
      setFullName(currentUser.fullName);
      setBio(currentUser.bio || '');
      setSkillsList(currentUser.skills || []);
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030014]">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (skillsStr.trim() !== '' && !skillsList.includes(skillsStr.trim())) {
      setSkillsList([...skillsList, skillsStr.trim()]);
      setSkillsStr('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkillsList(skillsList.filter(s => s !== skill));
  };

  const handleSave = () => {
    updateProfile(fullName, bio, skillsList);
    setIsSaved(true);
    setIsEditing(false);
    setTimeout(() => setIsSaved(false), 2000);
  };

  // Get enrolled courses and certificates
  const studentEnrollments = enrollments.filter(e => e.studentId === currentUser.id);
  const studentCerts = certificates.filter(c => c.studentId === currentUser.id && c.status === 'approved');

  // Export Portfolio
  const handleExportPortfolio = () => {
    const portfolio = {
      user: {
        name: currentUser.fullName,
        email: currentUser.email,
        bio: currentUser.bio,
        skills: currentUser.skills,
        joined: currentUser.createdAt
      },
      completedCourses: studentEnrollments
        .filter(e => e.status === 'completed')
        .map(e => {
          const course = courses.find(c => c.id === e.courseId);
          return {
            title: course?.title,
            category: course?.category,
            completedAt: e.enrolledAt
          };
        }),
      certificates: studentCerts.map(c => {
        const course = courses.find(co => co.id === c.courseId);
        return {
          course: course?.title,
          certNumber: c.certNumber,
          date: c.issuedDate
        };
      })
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(portfolio, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Nexiv_Portfolio_${currentUser.fullName.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="min-h-screen bg-[#030014] text-white">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold font-sans">User Profile</h1>
            <p className="text-gray-400 text-sm mt-1">Configure your personal information, showcase skills, and export learning stats.</p>
          </div>
          <button
            onClick={handleExportPortfolio}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 flex items-center gap-2 cursor-pointer transition-all shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Portfolio</span>
          </button>
        </div>

        {/* Profile Card Workspace */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Avatar details */}
          <div className="glass-panel rounded-3xl p-6 text-center space-y-4">
            <div className="relative w-28 h-28 mx-auto rounded-full overflow-hidden border border-purple-500/30 glow-accent">
              <img
                src={currentUser.profilePicUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                className="w-full h-full object-cover"
                alt=""
              />
            </div>
            <div>
              <h2 className="font-bold text-lg">{currentUser.fullName}</h2>
              <span className="text-xs text-purple-400 font-medium capitalize flex items-center justify-center gap-1 mt-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {currentUser.role}
              </span>
            </div>

            <div className="border-t border-white/5 pt-4 text-xs text-gray-400 text-left space-y-2.5">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gray-500" />
                <span className="truncate">{currentUser.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span>Joined {new Date(currentUser.createdAt).toLocaleDateString([], { month: 'short', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          {/* Right Editor/Details form */}
          <div className="md:col-span-2 glass-panel rounded-3xl p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                <Settings className="w-4 h-4 text-purple-400" />
                <span>Personal Settings</span>
              </h2>

              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-3.5 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold"
                >
                  Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setFullName(currentUser.fullName);
                      setBio(currentUser.bio || '');
                      setSkillsList(currentUser.skills || []);
                    }}
                    className="px-3 py-1 text-xs font-semibold text-gray-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-xs font-semibold"
                  >
                    Save
                  </button>
                </div>
              )}
            </div>

            {isSaved && (
              <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold text-center">
                Profile updated successfully.
              </div>
            )}

            <div className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Full Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:border-purple-500/50 outline-none text-xs"
                  />
                ) : (
                  <p className="text-xs text-gray-200">{fullName}</p>
                )}
              </div>

              {/* Bio */}
              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Bio / Headline</label>
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:border-purple-500/50 outline-none text-xs resize-none"
                    placeholder="Tell us about yourself..."
                  />
                ) : (
                  <p className="text-xs text-gray-300 leading-relaxed font-light">{bio || 'No bio specified.'}</p>
                )}
              </div>

              {/* Skills tags */}
              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold block mb-2">Technical Skills</label>
                
                {isEditing && (
                  <form onSubmit={handleAddSkill} className="flex gap-2 mb-3">
                    <input
                      type="text"
                      placeholder="Add skill (e.g. Figma, DAX, Arduino)..."
                      value={skillsStr}
                      onChange={(e) => setSkillsStr(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-white/10 bg-white/5 outline-none text-xs focus:border-purple-500/50"
                    />
                    <button type="submit" className="p-2 bg-purple-600 rounded-xl hover:bg-purple-700">
                      <Plus className="w-4 h-4" />
                    </button>
                  </form>
                )}

                <div className="flex flex-wrap gap-2">
                  {skillsList.length === 0 ? (
                    <span className="text-xs text-gray-500 font-light">No skills added yet.</span>
                  ) : (
                    skillsList.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-lg bg-white/5 border border-white/10 text-gray-300"
                      >
                        <span>{skill}</span>
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="text-gray-500 hover:text-red-400"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Learning Achievements details */}
        <div className="glass-panel rounded-3xl p-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2 mb-4 border-b border-white/5 pb-4">
            <BookOpen className="w-4 h-4 text-purple-400" />
            <span>Learning History</span>
          </h3>

          {studentEnrollments.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-4">No enrolled courses yet.</p>
          ) : (
            <div className="divide-y divide-white/5">
              {studentEnrollments.map((enr) => {
                const course = courses.find(c => c.id === enr.courseId);
                const hasCert = certificates.some(c => c.courseId === enr.courseId && c.status === 'approved');

                return (
                  <div key={enr.id} className="py-3 flex justify-between items-center text-xs">
                    <div>
                      <h4 className="font-semibold text-gray-200">{course?.title}</h4>
                      <span className="text-[10px] text-gray-500 mt-0.5 block">Enrolled on {new Date(enr.enrolledAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-bold text-gray-300">{enr.progressPercentage}% Complete</div>
                        <div className="text-[10px] text-gray-500 font-light mt-0.5 capitalize">{enr.status}</div>
                      </div>
                      {hasCert && (
                        <span className="p-1 rounded bg-green-500/10 text-green-400 border border-green-500/20">
                          <Award className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
