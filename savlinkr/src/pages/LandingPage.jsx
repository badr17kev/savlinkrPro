import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Zap, Shield, Database } from 'lucide-react';

const LandingPage = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 300, damping: 24 }
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfdfd] overflow-hidden font-modern relative">
      {/* Background ambient gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-green-50 rounded-full blur-[120px] opacity-70 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-50 rounded-full blur-[150px] opacity-70 pointer-events-none" />
      
      {/* Navbar */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#27ae60] to-[#2ecc71] rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-200">
             <Layers className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold text-gray-800 tracking-tight">SavLinkr <span className="text-[#27ae60]">Pro</span></span>
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium px-4 py-2 transition-colors">
            Sign In
          </Link>
          <Link to="/register" className="bg-gray-900 text-white hover:bg-gray-800 font-medium px-5 py-2 rounded-xl transition-all shadow-md hover:shadow-lg">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 flex flex-col items-center justify-center min-h-[calc(100vh-100px)]">
        <motion.div 
          className="text-center max-w-4xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-green-200 bg-green-50 text-green-700 text-sm font-bold tracking-wide uppercase mb-8">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Soutenance Final Project
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-6xl md:text-7xl font-extrabold text-gray-900 tracking-tight mb-8 leading-[1.1]">
            Next-Generation <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#27ae60] to-[#025D91]">
              Link Management
            </span>
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-xl md:text-2xl text-gray-500 mb-12 max-w-2xl mx-auto leading-relaxed">
            A professional platform to structure, save, and analyze your digital footprint. Built with modern web architecture.
          </motion.p>
          
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/dashboard" className="w-full sm:w-auto bg-gradient-to-r from-[#27ae60] to-[#2ecc71] hover:from-[#219653] hover:to-[#27ae60] text-white px-8 py-4 rounded-full font-bold text-lg shadow-xl shadow-green-200 hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2 group">
              Enter Dashboard 
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </motion.div>

        {/* Tech Stack Cards */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 w-full max-w-5xl"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 hover:-translate-y-2 transition-transform duration-300">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">React & Tailwind</h3>
            <p className="text-gray-500 leading-relaxed">A lightning-fast frontend leveraging Framer Motion for fluid, app-like transitions.</p>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 hover:-translate-y-2 transition-transform duration-300">
             <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mb-6">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Laravel Backend</h3>
            <p className="text-gray-500 leading-relaxed">Robust REST API architecture routing, built with PHP 8 for reliable data processing.</p>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 hover:-translate-y-2 transition-transform duration-300">
             <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Secure System</h3>
            <p className="text-gray-500 leading-relaxed">Complete with Sanctum Auth, input sanitization, and strict request rate limiting.</p>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
};

export default LandingPage;
