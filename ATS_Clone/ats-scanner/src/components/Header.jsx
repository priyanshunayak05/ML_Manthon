import React from "react";
import { FileText, Sparkles } from "lucide-react";

const Header = () => {
  return (
    <header className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 shadow-lg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">

        {/* Left Section: Logo + Title */}
        <div className="flex items-center gap-3">
          {/* Logo Badge */}
          <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-3 rounded-xl shadow-md shadow-indigo-900/40">
            <FileText className="h-6 w-6 text-white" />
          </div>

          {/* Title */}
          <div className="flex flex-col">
            <h1 className="text-xl font-extrabold bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent tracking-wide">
              ATS Simulator
            </h1>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              AI-Powered Resume Analysis
            </span>
          </div>
        </div>

        {/* Right Tagline */}
        <div className="hidden sm:block">
          <p className="text-sm font-medium text-indigo-300">
            Smart • Fast • Accurate
          </p>
        </div>

      </div>
    </header>
  );
};

export default Header;
