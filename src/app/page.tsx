'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight, ShieldCheck, Cpu, BarChart3, Palette, GraduationCap, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="min-h-screen relative flex flex-col items-center justify-between overflow-hidden">
      {/* Background Decorative Rings/Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center glow-accent">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white to-purple-300 bg-clip-text text-transparent">
            Nexiv
          </span>
        </div>
        <Link
          href="/login"
          className="px-5 py-2 text-sm font-semibold rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all duration-300 flex items-center gap-2 cursor-pointer"
        >
          <span>Portal Login</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </header>

      {/* Hero Section */}
      <main className="w-full max-w-7xl mx-auto px-6 py-12 md:py-24 flex flex-col items-center text-center relative z-10 flex-1 justify-center">
        {/* Animated Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-xs font-semibold mb-6 uppercase tracking-wider"
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>V1.0 Approved Platform</span>
        </motion.div>

        {/* Hero Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 max-w-4xl leading-[1.1] font-sans"
        >
          Bridging Education and{' '}
          <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-sky-300 bg-clip-text text-transparent">
            Industry Skill Demands
          </span>
        </motion.h1>

        {/* Hero Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-gray-400 text-base sm:text-xl mb-10 max-w-2xl font-light"
        >
          A comprehensive learning management system tailormade for ECE students and design enthusiasts. Master UI/UX, Power BI, and Smart Electronics with task-based grading and verified credentials.
        </motion.p>

        {/* Action Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full"
        >
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl font-bold text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3 cursor-pointer"
          >
            <span>Enter Student & Admin Portal</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-24">
          {/* UI/UX Track Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="glass-card rounded-3xl p-8 text-left relative overflow-hidden group"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-6 text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-all duration-300">
              <Palette className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-white">UI/UX Design</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Master wireframing, component variables, auto-layouts, and user workflows. Build high-fidelity visual products.
            </p>
            <div className="flex items-center text-xs font-semibold text-purple-400 group-hover:text-purple-300 transition-colors">
              <span>EXPLORE path</span>
              <ArrowUpRight className="w-4 h-4 ml-1" />
            </div>
          </motion.div>

          {/* Power BI Track Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="glass-card rounded-3xl p-8 text-left relative overflow-hidden group"
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-white">Power BI Analytics</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Connect raw datasets, build relation schemas, model formulas with DAX, and construct dynamic corporate dashboards.
            </p>
            <div className="flex items-center text-xs font-semibold text-indigo-400 group-hover:text-indigo-300 transition-colors">
              <span>EXPLORE path</span>
              <ArrowUpRight className="w-4 h-4 ml-1" />
            </div>
          </motion.div>

          {/* Electronics Track Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="glass-card rounded-3xl p-8 text-left relative overflow-hidden group"
          >
            <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mb-6 text-sky-400 group-hover:bg-sky-600 group-hover:text-white transition-all duration-300">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-white">Electronics & IoT</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Learn basic circuit theory, embedded microcontroller programming, and simulated sensor integration.
            </p>
            <div className="flex items-center text-xs font-semibold text-sky-400 group-hover:text-sky-300 transition-colors">
              <span>EXPLORE path</span>
              <ArrowUpRight className="w-4 h-4 ml-1" />
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-white/5 bg-slate-950/20 py-8 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-500/80" />
            <span>Secure QR-verified certification system</span>
          </div>
          <span>&copy; {new Date().getFullYear()} Nexiv Learning Systems. All Rights Reserved.</span>
        </div>
      </footer>
    </div>
  );
}
