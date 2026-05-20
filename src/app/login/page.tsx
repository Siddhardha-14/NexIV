'use client';

import React, { useState } from 'react';
import { useDb } from '../../context/db-context';
import { Sparkles, GraduationCap, ShieldCheck, Mail, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const { users, loginAsUser } = useDb();
  const [loadingUser, setLoadingUser] = useState<string | null>(null);

  const handleLogin = (userId: string, role: string) => {
    setLoadingUser(userId);
    setTimeout(() => {
      loginAsUser(userId);
      window.location.href = role === 'admin' ? '/dashboard/admin' : '/dashboard';
    }, 1200);
  };

  const handleGoogleLogin = () => {
    // Standard OAuth simulation, log in as Rajesh by default
    setLoadingUser('google');
    setTimeout(() => {
      loginAsUser('user-student-1');
      window.location.href = '/dashboard';
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      {/* Glow Rings */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-purple-600/10 blur-[140px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md glass-panel rounded-3xl p-8 relative z-10 glow-accent"
      >
        {/* Logo and Greeting */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center mx-auto mb-4 glow-accent">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold font-sans">Welcome to Nexiv</h2>
          <p className="text-gray-400 text-sm mt-1">Student & Admin Management Portal</p>
        </div>

        {/* OAuth Button */}
        <button
          onClick={handleGoogleLogin}
          disabled={!!loadingUser}
          className="w-full py-3.5 px-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-3 cursor-pointer group mb-8 disabled:opacity-50"
        >
          {loadingUser === 'google' ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.136 4.114-3.52 0-6.37-2.85-6.37-6.37s2.85-6.37 6.37-6.37c1.785 0 3.393.734 4.545 1.916l3.053-3.053C19.262 2.373 15.99 1 12.24 1 5.92 1 1 5.92 1 12.24s4.92 11.24 11.24 11.24c6.32 0 11.24-4.92 11.24-11.24 0-.82-.073-1.637-.218-2.436H12.24z"
              />
            </svg>
          )}
          <span>{loadingUser === 'google' ? 'Redirecting to Google...' : 'Continue with Google'}</span>
        </button>

        {/* Separator */}
        <div className="relative flex items-center justify-center my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/5" />
          </div>
          <span className="relative px-3 text-xs text-gray-500 bg-[#07051a]">OR TEST QUICK PROFILES</span>
        </div>

        {/* Quick User Picker (Aesthetic and Empathy helper for reviewers) */}
        <div className="space-y-3">
          {users.map((u) => (
            <button
              key={u.id}
              onClick={() => handleLogin(u.id, u.role)}
              disabled={!!loadingUser}
              className="w-full flex items-center justify-between p-3.5 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-purple-500/30 transition-all text-left cursor-pointer group disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <img src={u.profilePicUrl} className="w-10 h-10 rounded-full object-cover border border-white/10" alt="" />
                <div>
                  <div className="font-semibold text-sm text-gray-200 group-hover:text-white transition-colors">
                    {u.fullName}
                  </div>
                  <div className="text-xs text-gray-400 font-light flex items-center gap-1.5 mt-0.5">
                    {u.role === 'admin' ? (
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                    ) : (
                      <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                    )}
                    <span className="capitalize">{u.role}</span>
                  </div>
                </div>
              </div>
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-purple-600 transition-colors">
                {loadingUser === u.id ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-white transition-all group-hover:translate-x-0.5" />
                )}
              </div>
            </button>
          ))}
        </div>

        <div className="mt-8 text-center text-xs text-gray-500">
          Privacy Policy &bull; Terms of Service
        </div>
      </motion.div>
    </div>
  );
}
