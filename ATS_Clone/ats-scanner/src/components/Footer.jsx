import React from "react";
import { Github, Linkedin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="w-full bg-slate-900 text-slate-300 mt-16 py-6 border-t border-slate-700">
      <div className="max-w-6xl mx-auto px-4 flex flex-col items-center text-center space-y-3">

        {/* Attractive Project Message */}
        <p className="text-lg font-semibold text-indigo-400">
          🚀 ATS Resume Extractor — Smart. Accurate. Built for Real Careers.
        </p>

        {/* Author */}
        <p className="text-sm text-slate-400">
          Made with ❤️ by <span className="text-indigo-400 font-semibold">Priyanshu Nayak</span>
        </p>

        {/* Social Icons */}
        <div className="flex items-center space-x-6 mt-1">
          
          {/* GitHub */}
          <a
            href="https://github.com/priyanshunayak05"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-indigo-400 transition-colors"
          >
            <Github className="w-5 h-5" />
            <span className="text-sm">GitHub</span>
          </a>

          {/* LinkedIn */}
          <a
            href="https://www.linkedin.com/in/priyanshu--nayak/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-indigo-400 transition-colors"
          >
            <Linkedin className="w-5 h-5" />
            <span className="text-sm">LinkedIn</span>
          </a>

        </div>

        {/* Copyright */}
        <p className="text-xs text-slate-500 mt-2">
          © {new Date().getFullYear()} ATS Resume Extractor. All rights reserved.
        </p>

      </div>
    </footer>
  );
};

export default Footer;
