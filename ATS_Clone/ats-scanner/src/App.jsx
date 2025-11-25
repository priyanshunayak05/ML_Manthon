import Footer from './components/Footer';
import Header from './components/Header';
import React, { useState, useEffect, useCallback } from 'react';
import { Upload, FileText, CheckCircle, XCircle, BarChart2, AlertCircle, RefreshCcw, Briefcase, Award, User, Settings } from 'lucide-react';

// --- External Libraries Loader ---
// We need to load PDF.js and Mammoth.js from CDNs dynamically for the parsing to work in this standalone file.

const useScript = (src) => {
  const [status, setStatus] = useState(src ? 'loading' : 'idle');
  useEffect(() => {
    if (!src) {
      setStatus('idle');
      return;
    }
    let script = document.querySelector(`script[src="${src}"]`);
    if (!script) {
      script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.setAttribute('data-status', 'loading');
      document.body.appendChild(script);
      const setAttributeFromEvent = (event) => {
        script.setAttribute('data-status', event.type === 'load' ? 'ready' : 'error');
        setStatus(event.type === 'load' ? 'ready' : 'error');
      };
      script.addEventListener('load', setAttributeFromEvent);
      script.addEventListener('error', setAttributeFromEvent);
    } else {
      setStatus(script.getAttribute('data-status'));
    }
  }, [src]);
  return status;
};

// --- Helper Components (Charts) ---

const CircularProgress = ({ score, size = 180, strokeWidth = 15 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;
  
  let color = 'text-red-500';
  if (score > 40) color = 'text-yellow-500';
  if (score > 70) color = 'text-green-500';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90 w-full h-full">
        <circle
          className="text-gray-200"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className={`${color} transition-all duration-1000 ease-out`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`text-5xl font-bold ${color}`}>{Math.round(score)}%</span>
        <span className="text-gray-500 text-sm font-medium mt-1">Match Rate</span>
      </div>
    </div>
  );
};

const KeywordBar = ({ label, percentage }) => (
  <div className="mb-4">
    <div className="flex justify-between mb-1">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <span className="text-sm font-medium text-slate-500">{percentage}%</span>
    </div>
    <div className="w-full bg-gray-200 rounded-full h-2.5">
      <div 
        className="bg-indigo-600 h-2.5 rounded-full transition-all duration-1000" 
        style={{ width: `${percentage}%` }}
      ></div>
    </div>
  </div>
);

// --- Main Application ---

const App = () => {
  // Load parsing libraries
  const pdfStatus = useScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
  const pdfWorkerStatus = useScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js');
  const mammothStatus = useScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');

  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState(
    "Software Engineer seeking experience in React, JavaScript, Node.js, and CSS. Must have strong communication skills, problem-solving abilities, and a Bachelor's degree in Computer Science. Experience with Agile methodologies and Git is required."
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  // --- Logic: Text Extraction ---

  const extractTextFromPDF = async (file) => {
    // Configure worker
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item) => item.str).join(' ');
      fullText += pageText + ' ';
    }
    return fullText;
  };

  const extractTextFromDocx = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const result = await window.mammoth.extractRawText({ arrayBuffer: arrayBuffer });
    return result.value;
  };

  const handleFileUpload = async (uploadedFile) => {
    if (!uploadedFile) return;
    setFile(uploadedFile);
    setResults(null);
    setError('');
  };

  // --- Logic: ATS Scoring ---

  const analyzeResume = async () => {
    if (!file || !jobDescription) {
      setError('Please upload a resume and provide a job description.');
      return;
    }

    if (pdfStatus !== 'ready' && mammothStatus !== 'ready') {
      setError('System initializing... please wait a moment and try again.');
      return;
    }

    setIsAnalyzing(true);
    setError('');

    try {
      let resumeText = '';
      const fileType = file.name.split('.').pop().toLowerCase();

      if (fileType === 'pdf') {
        resumeText = await extractTextFromPDF(file);
      } else if (fileType === 'docx') {
        resumeText = await extractTextFromDocx(file);
      } else {
        throw new Error('Unsupported file format. Please use PDF or DOCX.');
      }

      // Simulation of Analysis Delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const analysis = performATSAnalysis(resumeText, jobDescription);
      setResults(analysis);

    } catch (err) {
      console.error(err);
      setError('Failed to parse file. Please try a different file.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const performATSAnalysis = (resumeText, jdText) => {
    const cleanText = (text) => text.toLowerCase().replace(/[^\w\s]/g, '');
    const resumeClean = cleanText(resumeText);
    const jdClean = cleanText(jdText);

    // 1. Keyword Extraction from JD (Simple frequency analysis excluding stop words)
    const stopWords = new Set(['and', 'the', 'is', 'in', 'at', 'of', 'or', 'a', 'to', 'for', 'with', 'on', 'as', 'by', 'an', 'be', 'we', 'are', 'it', 'this', 'that', 'have', 'has', 'will', 'can', 'must', 'should', 'seeking', 'experience', 'skills', 'ability', 'degree']);
    
    const jdWords = jdClean.split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w));
    const uniqueJdKeywords = [...new Set(jdWords)];

    // 2. Keyword Matching
    const foundKeywords = uniqueJdKeywords.filter(word => resumeClean.includes(word));
    const missingKeywords = uniqueJdKeywords.filter(word => !resumeClean.includes(word));
    
    // 3. Section Detection (Heuristic)
    const sections = {
      contact: /email|phone|address|linkedin|github/i.test(resumeText),
      education: /education|university|college|bachelor|master|degree|phd/i.test(resumeText),
      experience: /experience|work history|employment|projects/i.test(resumeText),
      skills: /skills|technologies|proficiencies|languages/i.test(resumeText)
    };

    // 4. Scoring Algorithm
    const keywordScore = (foundKeywords.length / uniqueJdKeywords.length) * 60; // 60% weight
    
    let structureScore = 0; // 20% weight
    if (sections.contact) structureScore += 5;
    if (sections.education) structureScore += 5;
    if (sections.experience) structureScore += 5;
    if (sections.skills) structureScore += 5;

    let formattingScore = 20; // 20% weight
    // Penalize for being too short or too long
    const wordCount = resumeClean.split(/\s+/).length;
    if (wordCount < 100 || wordCount > 2000) formattingScore -= 10;
    
    const totalScore = Math.min(100, Math.round(keywordScore + structureScore + formattingScore));

    // 5. Categorize Missing Keywords (Dummy categorization for UI demo)
    const hardSkillsList = ['react', 'node', 'javascript', 'python', 'java', 'sql', 'aws', 'docker', 'css', 'html', 'git', 'agile', 'scrum'];
    const softSkillsList = ['communication', 'leadership', 'teamwork', 'problem-solving', 'time management', 'adaptability'];

    const importantMissing = missingKeywords.filter(k => hardSkillsList.some(hs => k.includes(hs) || hs.includes(k))).slice(0, 5);
    const softSkillsMissing = missingKeywords.filter(k => softSkillsList.some(ss => k.includes(ss) || ss.includes(k))).slice(0, 5);

    return {
      score: totalScore,
      keywordMatchRate: Math.round((foundKeywords.length / uniqueJdKeywords.length) * 100),
      wordCount,
      sections,
      foundKeywords,
      missingKeywords,
      importantMissing,
      softSkillsMissing,
      topKeywords: foundKeywords.slice(0, 8)
    };
  };

  // --- UI Handlers ---

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const resetScanner = () => {
    setFile(null);
    setResults(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-800 pb-12">
      {/* Header
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              ATS Simulator
            </span>
          </div>
          <div className="text-sm text-slate-500 hidden sm:block">
            Powered by Browser-based AI
          </div>
        </div>
      </header> */}
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-center shadow-sm">
            <AlertCircle className="h-5 w-5 text-red-500 mr-3" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {!results ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Left: Inputs */}
            <div className="space-y-6">
              {/* Job Description Input */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center">
                  <Briefcase className="w-4 h-4 mr-2 text-indigo-500" />
                  Target Job Description
                </label>
                <textarea
                  className="w-full h-48 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm leading-relaxed resize-none bg-slate-50"
                  placeholder="Paste the job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
                <p className="text-xs text-slate-500 mt-2">The ATS compares your resume keywords against this text.</p>
              </div>

              {/* File Upload */}
              <div 
                className={`relative border-2 border-dashed rounded-xl p-8 transition-all duration-200 flex flex-col items-center justify-center text-center h-48 cursor-pointer group
                  ${dragActive ? 'border-indigo-500 bg-indigo-50 scale-[1.02]' : 'border-slate-300 bg-white hover:border-indigo-400'}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-upload').click()}
              >
                <input 
                  id="file-upload" 
                  type="file" 
                  className="hidden" 
                  accept=".pdf,.docx"
                  onChange={(e) => handleFileUpload(e.target.files[0])}
                />
                <div className="bg-indigo-100 p-4 rounded-full mb-4 group-hover:bg-indigo-200 transition-colors">
                  <Upload className={`h-8 w-8 text-indigo-600 ${isAnalyzing ? 'animate-bounce' : ''}`} />
                </div>
                {file ? (
                   <div>
                     <p className="font-semibold text-slate-800">{file.name}</p>
                     <p className="text-sm text-slate-500 mt-1">Ready to analyze</p>
                   </div>
                ) : (
                  <div>
                    <p className="font-medium text-slate-700">Drop your resume here</p>
                    <p className="text-sm text-slate-500 mt-1">Supports PDF & DOCX</p>
                  </div>
                )}
              </div>

              <button
                onClick={analyzeResume}
                disabled={isAnalyzing || !file}
                className={`w-full py-3.5 px-4 rounded-lg font-semibold text-white shadow-lg shadow-indigo-200 transition-all
                  ${isAnalyzing || !file 
                    ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-xl transform hover:-translate-y-0.5'}`}
              >
                {isAnalyzing ? 'Processing Scanner...' : 'Run ATS Scan'}
              </button>
            </div>

            {/* Right: Info / Placeholder */}
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-xl p-8 text-white shadow-xl flex flex-col justify-center relative overflow-hidden">
               {/* Background Patterns */}
               <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-500 opacity-20 blur-3xl"></div>
               <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-violet-500 opacity-20 blur-3xl"></div>
               
               <div className="relative z-10">
                 <h2 className="text-2xl font-bold mb-4">How does an ATS work?</h2>
                 <p className="text-indigo-100 mb-6 leading-relaxed">
                   Applicant Tracking Systems use algorithms to parse your resume and score it against the job description. If your score is too low, a human recruiter may never see your application.
                 </p>
                 
                 <div className="space-y-4">
                   <div className="flex items-center p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                     <CheckCircle className="w-5 h-5 text-green-400 mr-3" />
                     <span className="text-sm">Keyword Matching</span>
                   </div>
                   <div className="flex items-center p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                     <CheckCircle className="w-5 h-5 text-green-400 mr-3" />
                     <span className="text-sm">Formatting & Structure Check</span>
                   </div>
                   <div className="flex items-center p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                     <CheckCircle className="w-5 h-5 text-green-400 mr-3" />
                     <span className="text-sm">Hard & Soft Skills Analysis</span>
                   </div>
                 </div>
               </div>
            </div>
          </div>
        ) : (
          /* Results Dashboard */
          <div className="space-y-8 animate-fade-in">
            {/* Top Bar: Nav Back */}
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-800">Analysis Results</h2>
              <button 
                onClick={resetScanner}
                className="flex items-center text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
              >
                <RefreshCcw className="w-4 h-4 mr-2" />
                Analyze New File
              </button>
            </div>

            {/* Score Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Main Score */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col items-center justify-center col-span-1 md:col-span-1">
                <CircularProgress score={results.score} />
                <div className="mt-4 text-center">
                   <p className="font-semibold text-slate-800">Overall ATS Score</p>
                   <p className="text-xs text-slate-500 mt-1">Based on keywords & format</p>
                </div>
              </div>

              {/* Stats & Structure */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 col-span-1 md:col-span-2">
                <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
                  <Settings className="w-5 h-5 mr-2 text-indigo-500" />
                  Structure Analysis
                </h3>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-3">
                      <KeywordBar label="Keyword Match" percentage={results.keywordMatchRate} />
                      <div className="flex items-center justify-between text-sm p-2 bg-slate-50 rounded">
                        <span className="text-slate-600">Word Count</span>
                        <span className={`font-mono font-medium ${results.wordCount < 100 || results.wordCount > 2000 ? 'text-red-500' : 'text-green-600'}`}>
                          {results.wordCount} words
                        </span>
                      </div>
                   </div>
                   
                   <div className="grid grid-cols-1 gap-2">
                     {Object.entries(results.sections).map(([key, found]) => (
                       <div key={key} className={`flex items-center p-2 rounded border ${found ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                         {found ? <CheckCircle className="w-4 h-4 text-green-500 mr-2" /> : <XCircle className="w-4 h-4 text-red-500 mr-2" />}
                         <span className="capitalize text-sm font-medium text-slate-700">{key} Section</span>
                       </div>
                     ))}
                   </div>
                </div>
              </div>
            </div>

            {/* Deep Dive Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Keywords Found */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-800 flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                    Top Matched Keywords
                  </h3>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">
                    {results.foundKeywords.length} Found
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {results.topKeywords.length > 0 ? (
                    results.topKeywords.map((word, idx) => (
                      <span key={idx} className="bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full text-sm">
                        {word}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 italic">No strong matches found. Try enriching your resume.</p>
                  )}
                </div>
              </div>

              {/* Missing Keywords */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-800 flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2 text-red-500" />
                    Missing Critical Skills
                  </h3>
                  <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full">
                    Action Required
                  </span>
                </div>
                
                {results.importantMissing.length > 0 ? (
                   <div className="space-y-2 mb-4">
                     <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">Technical / Hard Skills</p>
                     <div className="flex flex-wrap gap-2">
                        {results.importantMissing.map((word, idx) => (
                          <span key={idx} className="bg-red-50 text-red-700 border border-red-200 px-3 py-1 rounded-full text-sm line-through decoration-red-300">
                            {word}
                          </span>
                        ))}
                     </div>
                   </div>
                ) : (
                  <p className="text-sm text-green-600 mb-4">Great job! You have most hard skills covered.</p>
                )}

                {results.softSkillsMissing.length > 0 && (
                   <div className="space-y-2">
                     <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">Soft Skills</p>
                     <div className="flex flex-wrap gap-2">
                        {results.softSkillsMissing.map((word, idx) => (
                          <span key={idx} className="bg-orange-50 text-orange-700 border border-orange-200 px-3 py-1 rounded-full text-sm">
                            {word}
                          </span>
                        ))}
                     </div>
                   </div>
                )}
                
                {results.importantMissing.length === 0 && results.softSkillsMissing.length === 0 && (
                  <p className="text-sm text-slate-500 italic">No obvious keywords missing based on our quick scan.</p>
                )}
              </div>
            </div>
            
            {/* Advice Section */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6">
               <h3 className="text-lg font-bold text-indigo-900 mb-2">How to improve your score</h3>
               <ul className="list-disc list-inside space-y-2 text-indigo-800 text-sm">
                 {results.score < 50 && <li>Your match rate is low. Try to include the exact keywords from the "Missing Critical Skills" section into your Experience bullets.</li>}
                 {results.wordCount < 400 && <li>Your resume is quite short. Add more details about your specific contributions in past roles.</li>}
                 {!results.sections.skills && <li>Add a dedicated "Skills" section. ATS parsers look specifically for this header to index your abilities.</li>}
                 <li>Ensure you are using standard headings like "Work Experience" and "Education". Creative headings often confuse parsing algorithms.</li>
                 <li>Avoid using graphics, columns, or complex tables as they can block the ATS from reading text correctly.</li>
               </ul>
            </div>

          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default App;