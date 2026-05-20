'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDb } from '../context/db-context';
import { Bell, User, Sparkles, ChevronDown, BookOpen, Award, CheckSquare, Users, ShieldAlert, LogOut, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Navbar: React.FC = () => {
  const { currentUser, users, loginAsUser, notifications, markNotificationRead } = useDb();
  const pathname = usePathname();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) return null;

  const unreadNotifs = notifications.filter(n => n.userId === currentUser.id && !n.isRead);

  // Student Links
  const studentLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: BookOpen },
    { href: '/courses', label: 'Catalog', icon: Sparkles },
    { href: '/certificates', label: 'My Certificates', icon: Award },
  ];

  // Admin Links
  const adminLinks = [
    { href: '/dashboard/admin', label: 'Analytics', icon: Sparkles },
    { href: '/dashboard/admin/courses', label: 'Manage Courses', icon: BookOpen },
    { href: '/dashboard/admin/students', label: 'Students', icon: Users },
    { href: '/dashboard/admin/submissions', label: 'Grading Queue', icon: CheckSquare },
  ];

  const links = currentUser.role === 'admin' ? adminLinks : studentLinks;

  const activeLinkStyle = "relative text-white font-medium px-4 py-2 rounded-full transition-all duration-300";
  const inactiveLinkStyle = "text-gray-400 hover:text-white px-4 py-2 transition-all duration-300";

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <Link href={currentUser.role === 'admin' ? '/dashboard/admin' : '/dashboard'} className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center glow-accent transition-transform group-hover:scale-105 duration-300">
                <Sparkles className="w-5 h-5 text-white animate-pulse" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-white via-purple-200 to-purple-400 bg-clip-text text-transparent tracking-wide font-sans">
                Nexiv
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded border border-purple-500/30 bg-purple-500/10 text-purple-300 ml-1">
                {currentUser.role}
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-1">
              {links.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link key={link.href} href={link.href} className={isActive ? activeLinkStyle : inactiveLinkStyle}>
                    <span className="relative z-10 flex items-center gap-2">
                      <link.icon className="w-4 h-4" />
                      {link.label}
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 bg-white/5 border border-white/10 rounded-full"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {/* Quick Role Switcher (User Empathy / QA tool) */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowRoleDropdown(!showRoleDropdown);
                  setShowUserDropdown(false);
                  setShowNotifDropdown(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-purple-500/40 bg-purple-950/20 text-purple-300 hover:bg-purple-950/40 transition-all cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
                <span>Switch Role</span>
                <ChevronDown className="w-3 h-3 text-purple-400" />
              </button>
              
              <AnimatePresence>
                {showRoleDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-2 shadow-2xl z-50"
                  >
                    <div className="px-3 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      Select Actor Profile
                    </div>
                    {users.map(u => (
                      <button
                        key={u.id}
                        onClick={() => {
                          loginAsUser(u.id);
                          setShowRoleDropdown(false);
                          // Redirect to correct dashboard
                          window.location.href = u.role === 'admin' ? '/dashboard/admin' : '/dashboard';
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-xl text-left transition-all ${
                          u.id === currentUser.id
                            ? 'bg-purple-600 text-white font-medium'
                            : 'text-gray-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <img src={u.profilePicUrl} className="w-6 h-6 rounded-full object-cover border border-white/10" alt="" />
                        <div className="flex-1 overflow-hidden">
                          <div className="truncate font-sans font-medium text-xs">{u.fullName}</div>
                          <div className="text-[10px] text-gray-400 capitalize">{u.role}</div>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifDropdown(!showNotifDropdown);
                  setShowUserDropdown(false);
                  setShowRoleDropdown(false);
                }}
                className="relative p-2 text-gray-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 text-[10px] font-extrabold bg-purple-600 text-white rounded-full flex items-center justify-center glow-accent animate-bounce">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-2 shadow-2xl z-50 max-h-96 overflow-y-auto"
                  >
                    <div className="px-3 py-2 text-xs font-bold text-gray-400 border-b border-white/5 flex justify-between items-center">
                      <span>Notifications</span>
                      <span className="text-[10px] bg-purple-500/10 text-purple-400 px-1.5 py-0.5 rounded">
                        {unreadNotifs.length} new
                      </span>
                    </div>
                    {notifications.filter(n => n.userId === currentUser.id).length === 0 ? (
                      <div className="p-4 text-center text-xs text-gray-500">
                        No notifications yet.
                      </div>
                    ) : (
                      <div className="divide-y divide-white/5">
                        {notifications
                          .filter(n => n.userId === currentUser.id)
                          .slice()
                          .reverse()
                          .map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => markNotificationRead(notif.id)}
                              className={`p-3 text-xs text-left cursor-pointer transition-all hover:bg-white/5 ${
                                !notif.isRead ? 'bg-purple-950/15 border-l-2 border-purple-500' : ''
                              }`}
                            >
                              <p className="text-gray-200">{notif.message}</p>
                              <span className="text-[9px] text-gray-500 block mt-1">
                                {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Avatar */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowUserDropdown(!showUserDropdown);
                  setShowRoleDropdown(false);
                  setShowNotifDropdown(false);
                }}
                className="flex items-center gap-2 p-1 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
              >
                <img
                  src={currentUser.profilePicUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                  className="w-8 h-8 rounded-full object-cover border border-white/15"
                  alt={currentUser.fullName}
                />
                <span className="hidden sm:inline-block text-xs font-medium pr-2 pl-0.5 text-gray-200">
                  {currentUser.fullName.split(' ')[0]}
                </span>
                <ChevronDown className="hidden sm:inline-block w-3.5 h-3.5 text-gray-400 mr-1" />
              </button>

              <AnimatePresence>
                {showUserDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-48 rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-2 shadow-2xl z-50"
                  >
                    <Link
                      href="/profile"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2 px-3 py-2.5 text-sm rounded-xl text-gray-300 hover:bg-white/5 hover:text-white transition-all"
                    >
                      <User className="w-4 h-4 text-purple-400" />
                      <span>My Profile</span>
                    </Link>
                    <div className="h-px bg-white/5 my-1" />
                    <button
                      onClick={() => {
                        logout();
                        setShowUserDropdown(false);
                        window.location.href = '/login';
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm rounded-xl text-red-400 hover:bg-red-500/10 transition-all text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile menu toggle */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-gray-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/5 bg-slate-950/95 backdrop-blur-xl"
          >
            <div className="px-2 pt-2 pb-3 space-y-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-all ${
                    pathname === link.href ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
export default Navbar;
