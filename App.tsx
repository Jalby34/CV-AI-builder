
import React, { useState, useRef, useEffect } from 'react';
import { ResumeData, AppMode, Experience, JobDescriptionAnalysis, ChatMessage, Education, TailoredResumeAnalysis, JobSearchCriteria, JobPosting, TemplateId, SEORoute, Skill } from './types';
import { ResumePreview } from './components/ResumePreview';
import { VoiceAgent } from './components/VoiceAgent';
import { SEORouter } from './components/SEOPages';
import { parseResume, tailorResume, improveDescription, getExperienceSuggestions, getSkillSuggestions, getProjectSuggestionsFromRole, getProjectDescriptionSuggestions, findJobs } from './services/geminiService';
import { 
  SparklesIcon, 
  BriefcaseIcon, 
  PencilSquareIcon, 
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  UserCircleIcon,
  AcademicCapIcon,
  EyeIcon,
  XMarkIcon,
  ArrowDownTrayIcon,
  BoltIcon,
  FolderIcon,
  PlusCircleIcon,
  LightBulbIcon,
  ArrowUpTrayIcon,
  MicrophoneIcon,
  TagIcon,
  TrashIcon,
  LinkIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  GlobeAltIcon,
  BuildingOfficeIcon,
  SwatchIcon
} from '@heroicons/react/24/outline';

const initialResume: ResumeData = {
  fullName: '',
  email: '',
  phone: '',
  linkedin: '',
  location: '',
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: []
};

// --- Subcomponents ---

const Button = ({ children, variant = 'primary', className = '', ...props }: any) => {
  const baseStyle = "px-4 py-2.5 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 text-sm focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-brand-blue text-white hover:bg-brand-accent focus:ring-brand-blue shadow-sm",
    secondary: "bg-white text-brand-dark border border-gray-300 hover:bg-gray-50 focus:ring-gray-200",
    ghost: "text-brand-dark hover:bg-gray-100",
    ai: "bg-gradient-to-r from-brand-blue to-indigo-600 text-white hover:shadow-lg hover:opacity-90",
    outline: "bg-transparent text-brand-blue border border-brand-blue hover:bg-blue-50",
    success: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
  };
  
  return (
    <button className={`${baseStyle} ${variants[variant as keyof typeof variants]} ${className}`} {...props}>
      {children}
    </button>
  );
};

const InputGroup = ({ label, children, className = '', rightElement }: any) => (
  <div className={`space-y-1.5 ${className}`}>
    <div className="flex justify-between items-center ml-1">
       <label className="block text-xs font-bold uppercase tracking-wide text-gray-500">{label}</label>
       {rightElement}
    </div>
    {children}
  </div>
);

const StyledInput = ({ className = '', ...props }: any) => (
  <input 
    className={`w-full p-3 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 placeholder-gray-400 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all disabled:bg-gray-100 ${className}`}
    {...props} 
  />
);

const StyledTextArea = ({ className = '', ...props }: any) => (
  <textarea 
    className={`w-full p-3 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 placeholder-gray-400 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all resize-none font-sans leading-relaxed ${className}`}
    {...props} 
  />
);

const BulletListEditor = ({ value, onChange, className, placeholder }: any) => {
  // Parse value into lines, stripping existing bullets if present for cleaner editing
  const lines = value 
    ? value.split('\n').map((l: string) => l.replace(/^[•\-\*]\s*/, '')) 
    : [''];
  
  // Ensure there's always at least one line if empty
  if (lines.length === 0) lines.push('');

  const updateLines = (newLines: string[]) => {
    // Reconstruct the string with bullets
    const joined = newLines.map(l => l.startsWith('•') ? l : (l.trim() ? `• ${l}` : '')).join('\n');
    onChange(joined);
  };

  const handleChange = (index: number, val: string) => {
    const newLines = [...lines];
    newLines[index] = val;
    const reconstruct = newLines.map(l => l.trim() ? `• ${l}` : '').join('\n');
    onChange(reconstruct);
  };
  
  const addBullet = () => {
    const newVal = value ? value + '\n• ' : '• ';
    onChange(newVal);
  };

  const removeBullet = (index: number) => {
    const rawLines = value ? value.split('\n') : [];
    const newRawLines = rawLines.filter((_: any, i: number) => i !== index);
    onChange(newRawLines.join('\n'));
  };

  const handleRawChange = (index: number, newVal: string) => {
     const rawLines = value ? value.split('\n') : [''];
     // Ensure we have enough lines
     while (rawLines.length <= index) rawLines.push('');
     
     const cleaned = newVal.replace(/^[•\-\*]\s*/, '');
     rawLines[index] = cleaned ? `• ${cleaned}` : '';
     
     onChange(rawLines.join('\n'));
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {lines.map((line: string, i: number) => (
        <div key={i} className="flex gap-3 items-start group">
           <div className="mt-3 text-brand-blue text-xl leading-none select-none">•</div>
           <StyledTextArea 
             rows={2}
             className="flex-1 min-h-[48px] resize-y shadow-sm"
             value={line}
             onChange={(e: any) => handleRawChange(i, e.target.value)}
             placeholder={placeholder || "Describe an achievement or responsibility..."}
           />
           <button 
             onClick={() => removeBullet(i)} 
             className="mt-3 text-gray-300 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-50 shrink-0"
             title="Remove point"
           >
             <TrashIcon className="w-5 h-5"/>
           </button>
        </div>
      ))}
      <Button variant="ghost" onClick={addBullet} className="text-sm pl-0 text-brand-blue hover:bg-blue-50 w-full justify-start font-semibold">
        <PlusCircleIcon className="w-5 h-5"/> Add Bullet Point
      </Button>
    </div>
  );
};


export default function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.LANDING);
  const [resumeData, setResumeData] = useState<ResumeData>(initialResume);
  const [activeSection, setActiveSection] = useState<'info' | 'experience' | 'education' | 'projects' | 'skills' | 'matcher' | 'jobs' | 'export'>('info');
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [voiceAgentOpen, setVoiceAgentOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('classic');

  // SEO Page State
  const [seoRoute, setSeoRoute] = useState<SEORoute | null>(null);

  // Import State
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importMode, setImportMode] = useState<'text' | 'file'>('file');
  const [isImporting, setIsImporting] = useState(false);
  // Track where to go after import
  const [postImportSection, setPostImportSection] = useState<'matcher' | 'jobs' | null>(null);

  // Matcher State
  const [jobInputMode, setJobInputMode] = useState<'text' | 'url'>('text');
  const [jobDescription, setJobDescription] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [tailoredAnalysis, setTailoredAnalysis] = useState<TailoredResumeAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Job Search State
  const [jobCriteria, setJobCriteria] = useState<JobSearchCriteria>({
    title: '',
    location: '',
    keywords: [],
    type: 'any',
    salaryRange: '',
    experienceLevel: undefined
  });
  const [jobResults, setJobResults] = useState<JobPosting[]>([]);
  const [isSearchingJobs, setIsSearchingJobs] = useState(false);

  // Smart Suggestions
  const [suggestions, setSuggestions] = useState<Record<string, string[]>>({}); // ExpID -> Bullet Points
  const [skillSuggestions, setSkillSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState<Record<string, boolean>>({});
  const [improvingDesc, setImprovingDesc] = useState<Record<string, boolean>>({});
  const [loadingProjectBullets, setLoadingProjectBullets] = useState<Record<string, boolean>>({});

  // Skill Input State
  const [newSkillCategory, setNewSkillCategory] = useState<'Hard' | 'Soft'>('Hard');

  // --- Helpers ---
  const hasResumeData = (data: ResumeData) => {
    return data.experience.length > 0 || data.skills.length > 0 || (data.summary && data.summary.length > 20);
  };

  // --- Handlers ---

  const handleNavigateToSEO = (route: SEORoute) => {
    setSeoRoute(route);
    setMode(AppMode.SEO_PAGE);
    window.scrollTo(0, 0);
  };

  const handleOpenApp = (section: 'matcher' | 'builder' | 'templates' = 'builder') => {
    setMode(AppMode.BUILDER);
    if (section === 'matcher') setActiveSection('matcher');
    else if (section === 'templates') setActiveSection('export');
    else setActiveSection('info');
  };

  const handleInputChange = (field: keyof ResumeData, value: any) => {
    setResumeData(prev => ({ ...prev, [field]: value }));
  };

  // Experience
  const handleExperienceChange = (id: string, field: keyof Experience, value: any) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.map(exp => exp.id === id ? { ...exp, [field]: value } : exp)
    }));
  };
  const addExperience = () => {
    const newExp: Experience = { id: Date.now().toString(), role: '', company: '', startDate: '', endDate: '', isCurrent: false, description: '• ' };
    setResumeData(prev => ({ ...prev, experience: [newExp, ...prev.experience] }));
  };
  const removeExperience = (id: string) => {
    if(confirm("Delete this experience?")) setResumeData(prev => ({ ...prev, experience: prev.experience.filter(e => e.id !== id) }));
  };

  const handleAddKeywordToExperience = (id: string, keyword: string) => {
    const exp = resumeData.experience.find(e => e.id === id);
    if (exp) {
      const cleaned = keyword.replace(/^[•\-\*]\s*/, '');
      const newDesc = exp.description ? `${exp.description}\n• ${cleaned}` : `• ${cleaned}`;
      handleExperienceChange(id, 'description', newDesc);
    }
  };

  // Education
  const handleEducationChange = (id: string, field: keyof Education, value: any) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.map(edu => edu.id === id ? { ...edu, [field]: value } : edu)
    }));
  };
  const addEducation = () => {
    const newEdu: Education = { id: Date.now().toString(), institution: '', degree: '', year: '' };
    setResumeData(prev => ({ ...prev, education: [newEdu, ...prev.education] }));
  };
  const removeEducation = (id: string) => {
    if(confirm("Delete this education?")) setResumeData(prev => ({ ...prev, education: prev.education.filter(e => e.id !== id) }));
  };

  // Projects
  const handleProjectChange = (id: string, field: keyof typeof resumeData.projects[0], value: any) => {
    setResumeData(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === id ? { ...p, [field]: value } : p)
    }));
  };
  const addProject = () => {
    const newProject = { id: Date.now().toString(), name: '', description: '• ' };
    setResumeData(prev => ({ ...prev, projects: [newProject, ...prev.projects] }));
  };
  const removeProject = (id: string) => {
    if(confirm("Delete this project?")) setResumeData(prev => ({ ...prev, projects: prev.projects.filter(p => p.id !== id) }));
  };
  const handleSuggestProjectBullets = async (id: string, name: string) => {
    if (!name.trim()) return;
    
    // Get context from latest role if available
    const role = resumeData.experience[0]?.role || '';
    
    setLoadingProjectBullets(prev => ({ ...prev, [id]: true }));
    const suggestions = await getProjectDescriptionSuggestions(name, role, resumeData.skills.map(s => typeof s === 'string' ? s : s.name));
    
    if (suggestions.length > 0) {
       // Format as newline separated bullets
       const formatted = suggestions.map(s => `• ${s}`).join('\n');
       
       // Append or replace? Let's append if there is content, else replace.
       const currentDesc = resumeData.projects.find(p => p.id === id)?.description || '';
       const newDesc = currentDesc.length > 5 ? `${currentDesc}\n${formatted}` : formatted;
       
       handleProjectChange(id, 'description', newDesc);
    }
    setLoadingProjectBullets(prev => ({ ...prev, [id]: false }));
  };

  // Skills
  const addSkill = (skillName: string, category: 'Hard' | 'Soft' = newSkillCategory) => {
    const name = skillName.trim();
    if (!name) return;
    // Check if exists
    if (resumeData.skills.some(s => (typeof s === 'string' ? s : s.name).toLowerCase() === name.toLowerCase())) return;
    
    const newSkillObj: Skill = { name, category };
    // @ts-ignore
    setResumeData(prev => ({ ...prev, skills: [...prev.skills, newSkillObj] }));
  };
  
  const removeSkill = (skillName: string) => {
    setResumeData(prev => ({ ...prev, skills: prev.skills.filter(s => (typeof s === 'string' ? s : s.name) !== skillName) }));
  };

  // --- AI Features ---

  const processImport = async (content: string, isFile: boolean, mimeType: string = 'text/plain') => {
    setIsImporting(true);
    const parsed = await parseResume(content, isFile, mimeType);
    if (parsed) {
      setResumeData(prev => ({
        ...prev,
        ...parsed,
        experience: parsed.experience?.map((e: any) => ({ ...e, id: Math.random().toString() })) || [],
        education: parsed.education?.map((e: any) => ({ ...e, id: Math.random().toString() })) || [],
        projects: parsed.projects?.map((p: any) => ({ ...p, id: Math.random().toString() })) || [],
        // Ensure skills are objects
        skills: parsed.skills?.map((s: any) => typeof s === 'string' ? { name: s, category: 'Hard' } : s) || []
      }));
      
      setMode(AppMode.BUILDER);
      setImportModalOpen(false);
      setImportText('');

      // Auto redirect if requested
      if (postImportSection === 'matcher') {
        setActiveSection('matcher');
        setPostImportSection(null);
      } else if (postImportSection === 'jobs') {
        setActiveSection('jobs');
        setPostImportSection(null);
      }
    }
    setIsImporting(false);
  };

  const handleParseText = () => { if (importText.trim()) processImport(importText, false); };
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      const result = event.target?.result as string;
      if (file.type === 'application/pdf') {
         const base64 = result.split(',')[1];
         await processImport(base64, true, 'application/pdf');
      } else {
         await processImport(result, false);
      }
    };
    if (file.type === 'application/pdf') reader.readAsDataURL(file); else reader.readAsText(file);
  };

  const handleJobTargetedClick = () => {
    if (hasResumeData(resumeData)) {
      setMode(AppMode.BUILDER);
      setActiveSection('matcher');
    } else {
      setPostImportSection('matcher');
      setImportModalOpen(true);
    }
  };

  // Job Matcher & Tailoring
  const handleTailorResume = async () => {
    const input = jobInputMode === 'url' ? jobUrl : jobDescription;
    if (!input) return;
    
    setIsAnalyzing(true);
    setTailoredAnalysis(null);
    
    const analysis = await tailorResume(resumeData, input);
    setTailoredAnalysis(analysis);
    
    setIsAnalyzing(false);
  };

  const applyTailoredSummary = () => {
    if (tailoredAnalysis?.summarySuggestion) {
      handleInputChange('summary', tailoredAnalysis.summarySuggestion);
    }
  };

  const applyTailoredExperience = (id: string, newDesc: string, mode: 'replace' | 'append') => {
    if (mode === 'replace') {
      handleExperienceChange(id, 'description', newDesc);
    } else {
      const exp = resumeData.experience.find(e => e.id === id);
      if (exp) {
        const appended = `${exp.description}\n${newDesc}`;
        handleExperienceChange(id, 'description', appended);
      }
    }
  };

  // Smart Suggestions: Experience
  const loadExperienceKeywords = async (id: string, role: string, company: string) => {
    if (!role) return;
    setLoadingSuggestions(prev => ({ ...prev, [id]: true }));
    const keywords = await getExperienceSuggestions(role, company);
    setSuggestions(prev => ({ ...prev, [id]: keywords }));
    setLoadingSuggestions(prev => ({ ...prev, [id]: false }));
  };

  const handleRewriteDescription = async (id: string, role: string, company: string, current: string) => {
    if (!current) return;
    setImprovingDesc(prev => ({ ...prev, [id]: true }));
    const improved = await improveDescription(role, company, current);
    handleExperienceChange(id, 'description', improved);
    setImprovingDesc(prev => ({ ...prev, [id]: false }));
  };

  // Smart Suggestions: Projects
  const generateProjects = async (source: 'role' | 'match') => {
    const latestExp = resumeData.experience[0];
    if (!latestExp || !latestExp.role) {
      alert("Please add a role to your work experience first.");
      return;
    }

    let jobContext = '';
    if (source === 'match') {
        jobContext = jobInputMode === 'url' ? jobUrl : jobDescription;
        if (!jobContext) {
            alert("Please enter a Job Description or URL in the Job Matcher section first.");
            setActiveSection('matcher');
            return;
        }
    }
    
    // Updated to pass user skills and optional job context
    const suggestions = await getProjectSuggestionsFromRole(
        latestExp.role, 
        latestExp.company, 
        resumeData.skills.map(s => typeof s === 'string' ? s : s.name), 
        jobContext
    );
    
    const newProjects = suggestions.map(s => ({
      id: Math.random().toString(),
      name: s.name,
      description: s.description // Expecting bullet points string from service
    }));
    setResumeData(prev => ({ ...prev, projects: [...newProjects, ...prev.projects] }));
  };

  // Smart Suggestions: Skills
  useEffect(() => {
    if (activeSection === 'skills' && resumeData.experience.length > 0) {
      const role = resumeData.experience[0].role;
      if (role) {
         getSkillSuggestions(role, resumeData.skills.map(s => typeof s === 'string' ? s : s.name)).then(setSkillSuggestions);
      }
    }
  }, [activeSection, resumeData.experience]);

  // Job Search
  const handleAutoFillSearch = () => {
    if (!hasResumeData(resumeData)) {
      setPostImportSection('jobs');
      setImportModalOpen(true);
      return;
    }
    
    // Infer criteria from resume
    const latestRole = resumeData.experience[0]?.role || '';
    const topSkills = resumeData.skills.slice(0, 3).map(s => typeof s === 'string' ? s : s.name);
    const location = resumeData.location || '';
    
    setJobCriteria(prev => ({
      ...prev,
      title: latestRole,
      location: location,
      keywords: topSkills
    }));
  };

  const handleFindJobs = async () => {
    if (!jobCriteria.title || !jobCriteria.location) return;
    setIsSearchingJobs(true);
    setJobResults([]);
    const results = await findJobs(jobCriteria);
    setJobResults(results);
    setIsSearchingJobs(false);
  };


  // --- Render Sections ---

  const NavItem = ({ id, label, icon: Icon }: any) => (
    <button 
      onClick={() => { setActiveSection(id); setMobilePreviewOpen(false); }}
      className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
        activeSection === id 
          ? 'bg-blue-50 text-brand-blue border-l-4 border-brand-blue' 
          : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </button>
  );

  const ImportModal = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden animate-slideIn">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-xl font-bold text-brand-dark">
            {postImportSection ? 'Import Your Resume' : 'Import Resume'}
          </h3>
          <button onClick={() => { setImportModalOpen(false); setPostImportSection(null); }} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="w-6 h-6"/>
          </button>
        </div>

        {postImportSection && (
          <div className="bg-blue-50 px-6 py-3 border-b border-blue-100 flex items-center gap-3">
             <ShieldCheckIcon className="w-5 h-5 text-brand-blue"/>
             <p className="text-sm text-blue-900">Upload your CV so we can better personalize the experience for you.</p>
          </div>
        )}
        
        <div className="flex border-b border-gray-100">
           <button onClick={() => setImportMode('file')} className={`flex-1 py-3 text-sm font-medium border-b-2 transition ${importMode === 'file' ? 'border-brand-blue text-brand-blue' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Upload File</button>
           <button onClick={() => setImportMode('text')} className={`flex-1 py-3 text-sm font-medium border-b-2 transition ${importMode === 'text' ? 'border-brand-blue text-brand-blue' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Paste Text</button>
        </div>

        <div className="p-8">
          {importMode === 'file' ? (
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-8 hover:bg-gray-50 transition relative group">
              <input type="file" accept=".pdf,.txt" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" disabled={isImporting} />
              <div className="w-12 h-12 bg-blue-50 text-brand-blue rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition"><ArrowUpTrayIcon className="w-6 h-6"/></div>
              <p className="font-bold text-gray-800 mb-1">Click to upload or drag and drop</p>
              <p className="text-sm text-gray-500">PDF or Text files (Max 5MB)</p>
              {isImporting && <p className="mt-4 text-brand-blue text-sm font-medium animate-pulse">Analyzing document...</p>}
            </div>
          ) : (
             <div className="space-y-4">
               <textarea className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue outline-none resize-none text-sm" placeholder="Paste contents here..." value={importText} onChange={(e) => setImportText(e.target.value)} />
                 <div className="flex justify-end">
                    <Button onClick={handleParseText} disabled={isImporting || !importText.trim()}>{isImporting ? <ArrowPathIcon className="w-5 h-5 animate-spin"/> : <BoltIcon className="w-5 h-5"/>} {isImporting ? 'Parsing...' : 'Import Text'}</Button>
                 </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderLanding = () => (
    <div className="min-h-screen bg-brand-gray font-sans no-print flex flex-col">
      {importModalOpen && <ImportModal />}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setMode(AppMode.LANDING)}>
          <div className="bg-brand-blue text-white p-1.5 rounded font-bold text-xl">CV</div>
          <span className="font-bold text-xl text-brand-dark tracking-tight">CV Forge AI</span>
        </div>
      </nav>

      <div className="flex-1">
        <div className="max-w-5xl mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-brand-dark mb-6 tracking-tight">Build a resume that gets you hired.</h1>
          <p className="text-lg text-gray-600 mb-12 max-w-2xl mx-auto">Use our AI-powered builder to create ATS-friendly resumes, uncover hidden achievements, and match your profile to top jobs.</p>

          <div className="grid md:grid-cols-3 gap-6 text-left mb-24">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition cursor-pointer group" onClick={() => { setPostImportSection(null); setImportModalOpen(true); }}>
              <div className="w-12 h-12 bg-blue-50 text-brand-blue rounded-lg flex items-center justify-center mb-4 group-hover:bg-brand-blue group-hover:text-white transition"><BoltIcon className="w-6 h-6"/></div>
              <h3 className="font-bold text-lg mb-2 text-gray-900">Quick Import</h3>
              <p className="text-sm text-gray-500">Upload your PDF resume or paste text. Our AI will reformat and optimize it instantly.</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition cursor-pointer group" onClick={() => setMode(AppMode.BUILDER)}>
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center mb-4 group-hover:bg-emerald-600 group-hover:text-white transition"><PencilSquareIcon className="w-6 h-6"/></div>
              <h3 className="font-bold text-lg mb-2 text-gray-900">Standard Builder</h3>
              <p className="text-sm text-gray-500">Build from scratch. We'll guide you section by section with smart suggestions.</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition cursor-pointer group" onClick={handleJobTargetedClick}>
              <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center mb-4 group-hover:bg-purple-600 group-hover:text-white transition"><BriefcaseIcon className="w-6 h-6"/></div>
              <h3 className="font-bold text-lg mb-2 text-gray-900">Job Targeted</h3>
              <p className="text-sm text-gray-500">Start with a job description. We'll tell you exactly what skills to include.</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* SEO Footer with Internal Links */}
      <footer className="bg-white border-t border-gray-200 py-12 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-4 gap-8 text-sm">
           <div>
              <h4 className="font-bold text-gray-900 mb-4">Tools</h4>
              <ul className="space-y-2 text-gray-600">
                 <li><button onClick={() => setMode(AppMode.BUILDER)} className="hover:text-brand-blue text-left">AI Resume Builder</button></li>
                 <li><button onClick={() => handleNavigateToSEO('ai-resume-builder-ats-match-tool')} className="hover:text-brand-blue text-left">ATS Match Tool</button></li>
                 <li><button onClick={() => handleNavigateToSEO('best-ai-resume-builders-2025')} className="hover:text-brand-blue text-left">Builder Comparison</button></li>
              </ul>
           </div>
           <div>
              <h4 className="font-bold text-gray-900 mb-4">Templates</h4>
              <ul className="space-y-2 text-gray-600">
                 <li><button onClick={() => handleNavigateToSEO('free-ats-friendly-resume-templates')} className="hover:text-brand-blue text-left">Free Templates</button></li>
                 <li><button onClick={() => handleNavigateToSEO('resume-examples-for-job-application')} className="hover:text-brand-blue text-left">Resume Examples</button></li>
              </ul>
           </div>
           <div>
              <h4 className="font-bold text-gray-900 mb-4">Guides</h4>
              <ul className="space-y-2 text-gray-600">
                 <li><button onClick={() => handleNavigateToSEO('how-to-build-resume-in-canva-using-ai')} className="hover:text-brand-blue text-left">Canva + AI Guide</button></li>
                 <li><button className="hover:text-brand-blue text-left">Career Advice</button></li>
              </ul>
           </div>
           <div>
              <h4 className="font-bold text-gray-900 mb-4">CV Forge AI</h4>
              <p className="text-gray-500 mb-4">The #1 AI-powered resume builder designed to beat the ATS and get you hired.</p>
              <div className="flex gap-2">
                 {/* Social placeholders */}
                 <div className="w-8 h-8 bg-gray-100 rounded-full"></div>
                 <div className="w-8 h-8 bg-gray-100 rounded-full"></div>
                 <div className="w-8 h-8 bg-gray-100 rounded-full"></div>
              </div>
           </div>
        </div>
        <div className="max-w-5xl mx-auto mt-12 pt-8 border-t border-gray-100 text-center text-gray-400 text-xs">
           © 2025 CV Forge AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
  
  const renderSEOPage = () => (
      <div className="min-h-screen bg-brand-gray font-sans no-print flex flex-col">
          {importModalOpen && <ImportModal />}
          <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shrink-0 sticky top-0 z-50">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setMode(AppMode.LANDING)}>
              <div className="bg-brand-blue text-white p-1.5 rounded font-bold text-xl">CV</div>
              <span className="font-bold text-xl text-brand-dark tracking-tight">CV Forge AI</span>
            </div>
            <button onClick={() => setMode(AppMode.BUILDER)} className="text-sm font-bold text-brand-blue hover:underline">
                Go to App
            </button>
          </nav>
          
          <div className="flex-1 bg-white">
             {seoRoute && <SEORouter route={seoRoute} onNavigate={handleNavigateToSEO} onOpenApp={handleOpenApp} />}
          </div>

          <footer className="bg-gray-50 border-t border-gray-200 py-12 px-6">
             <div className="max-w-5xl mx-auto text-center">
                <h4 className="font-bold text-gray-900 mb-6">Explore More</h4>
                <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
                    <button onClick={() => handleNavigateToSEO('ai-resume-builder-ats-match-tool')} className="hover:text-brand-blue">ATS Matcher</button>
                    <button onClick={() => handleNavigateToSEO('free-ats-friendly-resume-templates')} className="hover:text-brand-blue">Templates</button>
                    <button onClick={() => handleNavigateToSEO('how-to-build-resume-in-canva-using-ai')} className="hover:text-brand-blue">Canva Guide</button>
                    <button onClick={() => handleNavigateToSEO('best-ai-resume-builders-2025')} className="hover:text-brand-blue">Comparison</button>
                </div>
             </div>
          </footer>
      </div>
  );

  const renderBuilder = () => (
    <div className="h-screen flex flex-col bg-brand-gray overflow-hidden no-print">
      {importModalOpen && <ImportModal />}
      {/* Header */}
      <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 z-20 shrink-0 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => setMode(AppMode.LANDING)} className="text-gray-500 hover:text-brand-dark flex items-center gap-1 font-bold text-xl">
             <div className="bg-brand-blue text-white px-2 rounded">CV</div>
          </button>
          <div className="h-6 w-px bg-gray-300 mx-2 hidden md:block"></div>
          <h2 className="font-bold text-gray-700 hidden sm:block">
            {activeSection === 'matcher' ? 'Job Matcher' : activeSection === 'jobs' ? 'Find Jobs' : activeSection === 'export' ? 'Download PDF' : 'Resume Editor'}
          </h2>
        </div>
        
        <div className="flex items-center gap-3">
           <button onClick={() => setMobilePreviewOpen(true)} className="md:hidden flex items-center gap-2 text-sm font-medium text-brand-blue bg-blue-50 px-3 py-2 rounded-lg">
            <EyeIcon className="w-4 h-4"/>
            Preview
          </button>
          <Button variant="secondary" onClick={() => setActiveSection('export')} className="hidden md:flex"><ArrowDownTrayIcon className="w-4 h-4" /> Export PDF</Button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Nav (Desktop) */}
        <div className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col py-4 shrink-0">
          <div className="px-6 mb-4"><h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Builder</h3></div>
          <nav className="space-y-1 px-2">
            <NavItem id="info" label="Personal Info" icon={UserCircleIcon} />
            <NavItem id="experience" label="Work Experience" icon={BriefcaseIcon} />
            <NavItem id="education" label="Education" icon={AcademicCapIcon} />
            <NavItem id="projects" label="Projects" icon={FolderIcon} />
            <NavItem id="skills" label="Skills & Summary" icon={SparklesIcon} />
          </nav>
          <div className="my-4 border-t border-gray-100 mx-4"></div>
          <div className="px-6 mb-2"><h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Optimize</h3></div>
          <nav className="space-y-1 px-2">
            <NavItem id="matcher" label="Job Matcher" icon={BoltIcon} />
            <NavItem id="jobs" label="Find Jobs" icon={MagnifyingGlassIcon} />
            <NavItem id="export" label="Download PDF" icon={ArrowDownTrayIcon} />
          </nav>
        </div>

        {/* Center Workspace */}
        <div className="flex-1 overflow-y-auto bg-gray-50 p-4 pb-32 md:p-8 md:pb-8 relative">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {activeSection === 'info' && (
              <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Personal Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputGroup label="Full Name"><StyledInput value={resumeData.fullName} onChange={(e: any) => handleInputChange('fullName', e.target.value)} placeholder="Jane Doe" /></InputGroup>
                  <InputGroup label="Job Title"><StyledInput value={resumeData.summary} onChange={(e: any) => handleInputChange('summary', e.target.value)} placeholder="Software Engineer" /></InputGroup>
                  <InputGroup label="Email"><StyledInput value={resumeData.email} onChange={(e: any) => handleInputChange('email', e.target.value)} placeholder="jane@example.com" /></InputGroup>
                  <InputGroup label="Phone"><StyledInput value={resumeData.phone} onChange={(e: any) => handleInputChange('phone', e.target.value)} placeholder="+1 234 567 890" /></InputGroup>
                   <InputGroup label="Location"><StyledInput value={resumeData.location} onChange={(e: any) => handleInputChange('location', e.target.value)} placeholder="New York, NY" /></InputGroup>
                  <InputGroup label="LinkedIn"><StyledInput value={resumeData.linkedin} onChange={(e: any) => handleInputChange('linkedin', e.target.value)} placeholder="linkedin.com/in/jane" /></InputGroup>
                </div>
              </div>
            )}

            {activeSection === 'skills' && (
              <div className="space-y-6">
                <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                   <h3 className="text-xl font-bold text-gray-900 mb-4">Professional Summary</h3>
                   <StyledTextArea rows={5} placeholder="Summarize your professional experience..." value={resumeData.summary} onChange={(e: any) => handleInputChange('summary', e.target.value)}/>
                </div>
                <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                   <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-gray-900">Skills</h3>
                      <div className="flex bg-gray-100 rounded-lg p-1">
                        <button onClick={() => setNewSkillCategory('Hard')} className={`px-3 py-1 text-xs font-bold rounded-md transition ${newSkillCategory === 'Hard' ? 'bg-white shadow text-brand-blue' : 'text-gray-500'}`}>Hard Skills</button>
                        <button onClick={() => setNewSkillCategory('Soft')} className={`px-3 py-1 text-xs font-bold rounded-md transition ${newSkillCategory === 'Soft' ? 'bg-white shadow text-brand-blue' : 'text-gray-500'}`}>Soft Skills</button>
                      </div>
                   </div>
                   
                   {/* Tag Input Area */}
                   <div className="flex flex-wrap gap-2 mb-4 p-3 border border-gray-300 rounded-lg min-h-[50px] bg-white focus-within:ring-2 focus-within:ring-brand-blue/20 focus-within:border-brand-blue">
                      <input 
                        className="flex-1 outline-none min-w-[120px] bg-transparent text-sm p-1.5" 
                        placeholder={`Type a ${newSkillCategory.toLowerCase()} skill & hit Enter...`} 
                        onKeyDown={(e: any) => { if (e.key === 'Enter') { addSkill(e.target.value); e.target.value = ''; } }}
                      />
                   </div>

                   {/* Display Skills Grouped */}
                   <div className="space-y-4">
                      {['Hard', 'Soft'].map(cat => {
                        const catSkills = resumeData.skills.filter(s => (typeof s === 'string' ? 'Hard' : s.category) === cat);
                        if (catSkills.length === 0) return null;
                        return (
                          <div key={cat}>
                             <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{cat} Skills</h4>
                             <div className="flex flex-wrap gap-2">
                               {catSkills.map((skill, i) => {
                                 const skillName = typeof skill === 'string' ? skill : skill.name;
                                 return (
                                  <span key={i} className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 ${cat === 'Hard' ? 'bg-blue-50 text-brand-blue' : 'bg-purple-50 text-purple-700'}`}>
                                    {skillName}
                                    <button onClick={() => removeSkill(skillName)} className="hover:opacity-70"><XMarkIcon className="w-4 h-4"/></button>
                                  </span>
                                 );
                               })}
                             </div>
                          </div>
                        );
                      })}
                   </div>

                   {/* AI Recommendations */}
                   {skillSuggestions.length > 0 && (
                     <div className="animate-fadeIn mt-6 pt-6 border-t border-gray-100">
                       <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2"><SparklesIcon className="w-4 h-4 text-brand-blue"/> Recommended for your Role</p>
                       <div className="flex flex-wrap gap-2">
                         {skillSuggestions.map(s => (
                           <button 
                              key={s} 
                              onClick={() => addSkill(s)} 
                              className="px-3 py-1.5 border border-dashed border-gray-300 rounded-full text-sm text-gray-600 hover:border-brand-blue hover:text-brand-blue hover:bg-blue-50 transition flex items-center gap-1"
                           >
                             <PlusCircleIcon className="w-4 h-4"/> {s}
                           </button>
                         ))}
                       </div>
                     </div>
                   )}
                </div>
              </div>
            )}

            {activeSection === 'education' && (
               <div className="space-y-6">
                  <div className="flex justify-between items-center mb-2">
                     <h3 className="text-2xl font-bold text-gray-900">Education</h3>
                     <Button onClick={addEducation} className="shadow-none"><PlusCircleIcon className="w-5 h-5" /> Add School</Button>
                  </div>
                  {resumeData.education.map((edu) => (
                    <div key={edu.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all hover:shadow-md">
                      <div className="bg-white px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                         <div className="font-bold text-gray-800 text-lg">{edu.institution || '(No School)'}</div>
                         <button onClick={() => removeEducation(edu.id)} className="text-gray-300 hover:text-red-500 p-2"><XMarkIcon className="w-5 h-5" /></button>
                      </div>
                      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                         <InputGroup label="Institution"><StyledInput value={edu.institution} onChange={(e: any) => handleEducationChange(edu.id, 'institution', e.target.value)} placeholder="University of X" /></InputGroup>
                         <InputGroup label="Degree"><StyledInput value={edu.degree} onChange={(e: any) => handleEducationChange(edu.id, 'degree', e.target.value)} placeholder="BSc Computer Science" /></InputGroup>
                         <InputGroup label="Year"><StyledInput value={edu.year} onChange={(e: any) => handleEducationChange(edu.id, 'year', e.target.value)} placeholder="2020 - 2024" /></InputGroup>
                      </div>
                    </div>
                  ))}
               </div>
            )}

            {activeSection === 'experience' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center mb-2">
                   <h3 className="text-2xl font-bold text-gray-900">Work Experience</h3>
                   <Button onClick={addExperience} className="shadow-none"><PlusCircleIcon className="w-5 h-5" /> Add Position</Button>
                </div>
                {resumeData.experience.map((exp, index) => (
                  <div key={exp.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all hover:shadow-md">
                    <div className="bg-white px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                       <div><div className="font-bold text-gray-800 text-lg">{exp.role || '(No Role)'}</div><div className="text-sm text-gray-500">{exp.company || '(No Company)'}</div></div>
                       <button onClick={() => removeExperience(exp.id)} className="text-gray-300 hover:text-red-500 p-2"><XMarkIcon className="w-5 h-5" /></button>
                    </div>
                    
                    {/* Editor Layout */}
                    <div className="p-6">
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <InputGroup label="Job Title"><StyledInput value={exp.role} onChange={(e: any) => handleExperienceChange(exp.id, 'role', e.target.value)} /></InputGroup>
                        <InputGroup label="Company"><StyledInput value={exp.company} onChange={(e: any) => handleExperienceChange(exp.id, 'company', e.target.value)} /></InputGroup>
                        <InputGroup label="Start"><StyledInput value={exp.startDate} onChange={(e: any) => handleExperienceChange(exp.id, 'startDate', e.target.value)} placeholder="MM/YYYY" /></InputGroup>
                        <InputGroup label="End"><StyledInput value={exp.endDate} onChange={(e: any) => handleExperienceChange(exp.id, 'endDate', e.target.value)} placeholder="MM/YYYY" disabled={exp.isCurrent} /></InputGroup>
                      </div>
                      
                      <div className="border-t border-gray-100 pt-6 flex flex-col md:flex-row gap-6">
                          {/* Smart Suggestion Panel (Left) */}
                          <div className="md:w-1/3 space-y-4">
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                               <h4 className="font-bold text-brand-blue text-sm mb-2 flex items-center gap-2"><LightBulbIcon className="w-4 h-4"/> Smart Suggestions</h4>
                               <p className="text-xs text-blue-800 mb-3">Click to add relevant points:</p>
                               {(!suggestions[exp.id] || suggestions[exp.id].length === 0) ? (
                                 <button onClick={() => loadExperienceKeywords(exp.id, exp.role, exp.company)} className="w-full text-xs bg-white border border-blue-200 text-brand-blue font-bold py-2 rounded shadow-sm hover:bg-blue-50 transition">
                                    {loadingSuggestions[exp.id] ? "Loading..." : "Get Suggested Bullet Points"}
                                 </button>
                               ) : (
                                  <div className="flex flex-col gap-2">
                                    {suggestions[exp.id].map((k, i) => (
                                      <button 
                                        key={i} 
                                        onClick={() => handleAddKeywordToExperience(exp.id, k)}
                                        className="text-xs bg-white text-gray-700 p-2 rounded border border-blue-100 shadow-sm hover:border-brand-blue hover:text-brand-blue transition text-left leading-snug"
                                      >
                                        + {k}
                                      </button>
                                    ))}
                                  </div>
                               )}
                            </div>
                            
                            <Button 
                              variant="ai" 
                              className="w-full justify-center text-xs" 
                              onClick={() => handleRewriteDescription(exp.id, exp.role, exp.company, exp.description)}
                              disabled={improvingDesc[exp.id] || !exp.description}
                            >
                               {improvingDesc[exp.id] ? <ArrowPathIcon className="w-4 h-4 animate-spin"/> : <SparklesIcon className="w-4 h-4"/>}
                               Rewrite & Optimize Bullet Points
                            </Button>
                          </div>

                          {/* Editor (Right) */}
                          <div className="flex-1">
                             <InputGroup label="Key Responsibilities (Bullet Points)">
                               <BulletListEditor 
                                 value={exp.description}
                                 onChange={(val: string) => handleExperienceChange(exp.id, 'description', val)}
                               />
                             </InputGroup>
                          </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeSection === 'projects' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 gap-3">
                    <h3 className="text-2xl font-bold text-gray-900">Projects</h3>
                    <div className="flex flex-wrap gap-2">
                      <Button onClick={() => generateProjects('role')} variant="ai" className="shadow-none text-xs">
                        <SparklesIcon className="w-4 h-4"/> From Experience
                      </Button>
                       <Button onClick={() => generateProjects('match')} variant="ai" className="shadow-none text-xs from-purple-600 to-pink-600">
                        <BoltIcon className="w-4 h-4"/> From Job Match
                      </Button>
                      <Button onClick={addProject} className="shadow-none text-xs"><PlusCircleIcon className="w-4 h-4" /> Add Manual</Button>
                    </div>
                </div>
                {resumeData.projects.map((proj) => (
                  <div key={proj.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all hover:shadow-md">
                    <div className="bg-white px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                        <div className="font-bold text-gray-800 text-lg">{proj.name || '(No Name)'}</div>
                        <button onClick={() => removeProject(proj.id)} className="text-gray-300 hover:text-red-500 p-2"><XMarkIcon className="w-5 h-5" /></button>
                    </div>
                    <div className="p-6 space-y-5">
                        <InputGroup label="Project Name"><StyledInput value={proj.name} onChange={(e: any) => handleProjectChange(proj.id, 'name', e.target.value)} /></InputGroup>
                        <InputGroup 
                          label="Description" 
                          rightElement={
                            <button 
                              onClick={() => handleSuggestProjectBullets(proj.id, proj.name)}
                              disabled={loadingProjectBullets[proj.id] || !proj.name}
                              className="text-xs font-bold text-brand-blue flex items-center gap-1 hover:text-indigo-600 disabled:opacity-50"
                              title="Generate bullet points based on project name"
                            >
                              {loadingProjectBullets[proj.id] ? <ArrowPathIcon className="w-3 h-3 animate-spin"/> : <SparklesIcon className="w-3 h-3"/>}
                              Suggest Description
                            </button>
                          }
                        >
                          <BulletListEditor
                             value={proj.description} 
                             onChange={(val: string) => handleProjectChange(proj.id, 'description', val)} 
                             placeholder="Describe your project contribution..."
                          />
                        </InputGroup>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeSection === 'matcher' && (
               <div className="space-y-6">
                 
                 {/* Empty State Check */}
                 {!hasResumeData(resumeData) ? (
                    <div className="bg-white p-12 rounded-xl shadow-sm border border-gray-200 text-center flex flex-col items-center">
                        <div className="w-20 h-20 bg-blue-50 text-brand-blue rounded-full flex items-center justify-center mb-6">
                           <BoltIcon className="w-10 h-10"/>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Unlock Job Matching</h3>
                        <p className="text-gray-500 mb-8 max-w-md">To match your skills against a job description, we first need your resume. Upload it now to get started.</p>
                        <Button onClick={() => { setPostImportSection('matcher'); setImportModalOpen(true); }} className="px-8 py-3 text-lg shadow-md hover:scale-105 transform transition">
                           <ArrowUpTrayIcon className="w-5 h-5"/> Upload Resume
                        </Button>
                    </div>
                 ) : (
                    <>
                      {/* 1. Job Input Section */}
                      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="bg-brand-blue text-white p-2 rounded-lg"><SparklesIcon className="w-6 h-6"/></div>
                            <div>
                              <h3 className="text-xl font-bold text-gray-900">Optimization & Matching</h3>
                              <p className="text-sm text-gray-500">Tailor your resume for a specific job in seconds.</p>
                            </div>
                          </div>
                          
                          <div className="flex border-b border-gray-200 mb-4">
                            <button onClick={() => setJobInputMode('text')} className={`pb-2 px-4 text-sm font-medium transition-all ${jobInputMode === 'text' ? 'border-b-2 border-brand-blue text-brand-blue' : 'text-gray-500 hover:text-gray-800'}`}>Paste Description</button>
                            <button onClick={() => setJobInputMode('url')} className={`pb-2 px-4 text-sm font-medium transition-all ${jobInputMode === 'url' ? 'border-b-2 border-brand-blue text-brand-blue' : 'text-gray-500 hover:text-gray-800'}`}>Job URL</button>
                          </div>

                          {jobInputMode === 'text' ? (
                            <div className="mb-6 animate-fadeIn">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Job Description</label>
                                <StyledTextArea rows={6} placeholder="Paste the full job description here..." value={jobDescription} onChange={(e: any) => setJobDescription(e.target.value)}/>
                            </div>
                          ) : (
                            <div className="mb-6 animate-fadeIn">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Job URL</label>
                                <div className="flex gap-2">
                                  <div className="bg-gray-100 flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 text-gray-500"><LinkIcon className="w-5 h-5"/></div>
                                  <StyledInput className="rounded-l-none" placeholder="https://indeed.com/viewjob..." value={jobUrl} onChange={(e: any) => setJobUrl(e.target.value)}/>
                                </div>
                                <p className="text-xs text-orange-600 mt-2 flex items-center gap-1">
                                  <ExclamationCircleIcon className="w-4 h-4"/> 
                                  For best accuracy, we recommend pasting the text directly, as some sites block access.
                                </p>
                            </div>
                          )}

                          <Button onClick={handleTailorResume} variant="ai" className="w-full justify-center py-3" disabled={isAnalyzing || (jobInputMode === 'text' && !jobDescription) || (jobInputMode === 'url' && !jobUrl)}>
                            {isAnalyzing ? <ArrowPathIcon className="w-5 h-5 animate-spin"/> : <BoltIcon className="w-5 h-5"/>} 
                            Analyze & Tailor My Resume
                          </Button>
                      </div>

                      {/* 2. Analysis Dashboard */}
                      {tailoredAnalysis && (
                        <div className="grid grid-cols-1 gap-6 animate-slideIn">
                            
                            {/* Score & Missing */}
                            <div className="grid md:grid-cols-2 gap-6">
                              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
                                <div className="relative w-32 h-32 flex items-center justify-center">
                                    <svg className="w-full h-full" viewBox="0 0 36 36">
                                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#2563eb" strokeWidth="3" strokeDasharray={`${tailoredAnalysis.matchScore}, 100`} className="animate-[progress_1s_ease-out_forwards]" />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center text-4xl font-black text-brand-blue">{tailoredAnalysis.matchScore}%</div>
                                </div>
                                <div className="text-sm font-bold text-gray-500 uppercase tracking-wide mt-2">Match Score</div>
                              </div>
                              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h4 className="font-bold text-red-600 flex items-center gap-2 mb-3"><ExclamationCircleIcon className="w-5 h-5"/> Skill Gaps</h4>
                                <div className="flex flex-wrap gap-2">
                                  {tailoredAnalysis.missingKeywords.length > 0 ? tailoredAnalysis.missingKeywords.map((s, i) => {
                                      const skillName = typeof s === 'string' ? s : s.name;
                                      const isAdded = resumeData.skills.some(existing => (typeof existing === 'string' ? existing : existing.name).toLowerCase() === skillName.toLowerCase());
                                      return (
                                        <button 
                                            key={i} 
                                            onClick={() => !isAdded && addSkill(skillName, (s as any).category || 'Hard')}
                                            disabled={isAdded}
                                            className={`px-3 py-1.5 text-xs rounded-full border font-medium transition flex items-center gap-1.5 ${
                                                isAdded 
                                                ? 'bg-green-50 text-green-700 border-green-200 opacity-75 cursor-default'
                                                : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100 hover:border-red-300 hover:shadow-sm'
                                            }`}
                                            title={isAdded ? "Already in your skills" : "Click to add to your skills"}
                                        >
                                            {isAdded ? <CheckCircleIcon className="w-4 h-4"/> : <PlusCircleIcon className="w-4 h-4"/>}
                                            {skillName}
                                        </button>
                                      );
                                  }) : <span className="text-green-600 text-sm italic">Great job! No major skill gaps found.</span>}
                                </div>
                                <p className="text-xs text-gray-500 mt-4">Click a skill to instantly add it to your profile if you possess it.</p>
                              </div>
                            </div>

                            {/* Tailored Summary */}
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                              <div className="bg-blue-50 p-4 border-b border-blue-100 flex justify-between items-center">
                                <h4 className="font-bold text-brand-blue flex items-center gap-2"><SparklesIcon className="w-5 h-5"/> Optimized Summary</h4>
                                <span className="text-xs bg-white text-blue-800 px-2 py-1 rounded font-medium border border-blue-200">Recommended</span>
                              </div>
                              <div className="p-6">
                                <p className="text-sm text-gray-600 italic mb-4">"{tailoredAnalysis.summaryReasoning}"</p>
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4 text-sm text-gray-800 leading-relaxed">
                                    {tailoredAnalysis.summarySuggestion}
                                </div>
                                <Button onClick={applyTailoredSummary} variant="primary" className="w-full sm:w-auto"><CheckCircleIcon className="w-5 h-5"/> Replace Current Summary</Button>
                              </div>
                            </div>

                            {/* Experience Optimizations */}
                            {tailoredAnalysis.experienceImprovements.map((imp) => (
                              <div key={imp.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                <div className="bg-emerald-50 p-4 border-b border-emerald-100 flex justify-between items-center">
                                    <h4 className="font-bold text-emerald-800 flex items-center gap-2"><BriefcaseIcon className="w-5 h-5"/> Fix: {imp.originalRole}</h4>
                                    <span className="text-xs bg-white text-emerald-800 px-2 py-1 rounded font-medium border border-emerald-200">High Impact</span>
                                </div>
                                <div className="p-6">
                                    <p className="text-sm text-gray-600 italic mb-4">"{imp.reasoning}"</p>
                                    
                                    {/* Diff View */}
                                    <div className="flex flex-col md:flex-row gap-4 mb-6">
                                      <div className="flex-1">
                                        <p className="text-xs font-bold text-red-400 uppercase mb-1 flex items-center gap-1"><XMarkIcon className="w-3 h-3"/> Original</p>
                                        <div className="bg-red-50 p-3 rounded text-xs text-gray-600 h-48 overflow-y-auto border border-red-100 opacity-80 leading-relaxed whitespace-pre-wrap">
                                            {resumeData.experience.find(e => e.id === imp.id)?.description || "No description."}
                                        </div>
                                      </div>
                                      <div className="hidden md:flex items-center justify-center text-gray-300">
                                          <ArrowRightIcon className="w-6 h-6"/>
                                      </div>
                                      <div className="flex-1">
                                        <p className="text-xs font-bold text-green-600 uppercase mb-1 flex items-center gap-1"><CheckCircleIcon className="w-3 h-3"/> Tailored</p>
                                        <div className="bg-green-50 p-3 rounded text-xs text-gray-800 h-48 overflow-y-auto border border-green-200 shadow-inner leading-relaxed whitespace-pre-wrap">
                                            {imp.tailoredDescription}
                                        </div>
                                      </div>
                                    </div>
                                    
                                    <div className="flex flex-col sm:flex-row gap-3 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                      <Button onClick={() => applyTailoredExperience(imp.id, imp.tailoredDescription, 'replace')} variant="success" className="flex-1 shadow-sm"><ArrowPathIcon className="w-5 h-5"/> Replace Entirely</Button>
                                      <Button onClick={() => applyTailoredExperience(imp.id, imp.tailoredDescription, 'append')} variant="secondary" className="flex-1"><PlusCircleIcon className="w-5 h-5"/> Append to Existing</Button>
                                    </div>
                                </div>
                              </div>
                            ))}

                        </div>
                      )}
                    </>
                 )}
               </div>
            )}

            {activeSection === 'jobs' && (
              <div className="flex flex-col md:flex-row gap-6 h-full min-h-[500px]">
                {/* Filters Sidebar */}
                <div className="md:w-1/3 space-y-4">
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm sticky top-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-gray-900 flex items-center gap-2"><FunnelIcon className="w-5 h-5"/> Filters</h3>
                      <button 
                        onClick={handleAutoFillSearch} 
                        className="text-xs text-brand-blue font-bold hover:underline"
                        title="Fill filters from your CV"
                      >
                        Auto-fill from CV
                      </button>
                    </div>

                    <div className="space-y-4">
                       <InputGroup label="Job Title">
                         <StyledInput 
                           value={jobCriteria.title} 
                           onChange={(e: any) => setJobCriteria(prev => ({...prev, title: e.target.value}))}
                           placeholder="e.g. Product Manager" 
                         />
                       </InputGroup>
                       <InputGroup label="Location">
                         <StyledInput 
                           value={jobCriteria.location} 
                           onChange={(e: any) => setJobCriteria(prev => ({...prev, location: e.target.value}))}
                           placeholder="e.g. Remote, London" 
                         />
                       </InputGroup>
                       <InputGroup label="Job Type">
                         <select 
                           className="w-full p-3 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 outline-none focus:ring-2 focus:ring-brand-blue/20"
                           value={jobCriteria.type}
                           onChange={(e) => setJobCriteria(prev => ({...prev, type: e.target.value as any}))}
                         >
                           <option value="any">Any Type</option>
                           <option value="remote">Remote</option>
                           <option value="hybrid">Hybrid</option>
                           <option value="onsite">On-site</option>
                         </select>
                       </InputGroup>
                       <InputGroup label="Experience Level">
                         <select 
                           className="w-full p-3 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 outline-none focus:ring-2 focus:ring-brand-blue/20"
                           value={jobCriteria.experienceLevel || ''}
                           onChange={(e) => setJobCriteria(prev => ({...prev, experienceLevel: e.target.value as any}))}
                         >
                           <option value="">Any Level</option>
                           <option value="entry">Entry Level</option>
                           <option value="mid">Mid Level</option>
                           <option value="senior">Senior</option>
                           <option value="lead">Lead / Manager</option>
                         </select>
                       </InputGroup>
                       <InputGroup label="Keywords (Comma separated)">
                         <StyledInput 
                           value={jobCriteria.keywords.join(', ')} 
                           onChange={(e: any) => setJobCriteria(prev => ({...prev, keywords: e.target.value.split(',').map((s: string) => s.trim())}))}
                           placeholder="React, Python, Agile" 
                         />
                       </InputGroup>
                       <InputGroup label="Salary Range">
                         <StyledInput 
                           value={jobCriteria.salaryRange || ''} 
                           onChange={(e: any) => setJobCriteria(prev => ({...prev, salaryRange: e.target.value}))}
                           placeholder="e.g. $80k - $120k" 
                         />
                       </InputGroup>
                       
                       <Button onClick={handleFindJobs} variant="ai" className="w-full justify-center mt-4" disabled={isSearchingJobs}>
                          {isSearchingJobs ? <ArrowPathIcon className="w-5 h-5 animate-spin"/> : <MagnifyingGlassIcon className="w-5 h-5"/>}
                          Find Jobs
                       </Button>
                    </div>
                  </div>
                </div>

                {/* Results Area */}
                <div className="flex-1 space-y-4">
                   {isSearchingJobs ? (
                     <div className="flex flex-col items-center justify-center h-64 text-gray-400 animate-pulse">
                        <MagnifyingGlassIcon className="w-12 h-12 mb-4 text-brand-blue opacity-50"/>
                        <p>Searching the web for relevant opportunities...</p>
                     </div>
                   ) : jobResults.length > 0 ? (
                      <div className="space-y-4 animate-slideIn">
                        <h3 className="font-bold text-gray-800 mb-2">Found {jobResults.length} Opportunities</h3>
                        {jobResults.map((job) => (
                           <div key={job.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition group relative">
                              <div className="flex justify-between items-start mb-2">
                                 <div>
                                    <h4 className="font-bold text-lg text-brand-blue group-hover:underline">{job.title}</h4>
                                    <div className="flex items-center gap-2 text-gray-700 font-medium text-sm mt-1">
                                      <BuildingOfficeIcon className="w-4 h-4"/> {job.company}
                                    </div>
                                 </div>
                                 {job.type && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-bold uppercase tracking-wide">{job.type}</span>}
                              </div>
                              
                              <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
                                <span className="flex items-center gap-1"><MapPinIcon className="w-4 h-4"/> {job.location}</span>
                                {job.salary && <span className="flex items-center gap-1"><CurrencyDollarIcon className="w-4 h-4"/> {job.salary}</span>}
                              </div>

                              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{job.summary}</p>

                              <div className="flex gap-3">
                                <a 
                                  href={job.link || '#'} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="flex-1 bg-brand-blue text-white text-sm font-bold py-2 rounded-lg text-center hover:bg-brand-accent transition shadow-sm"
                                >
                                  Apply Now
                                </a>
                                <button onClick={() => { setJobDescription(job.summary); setJobUrl(job.link); setActiveSection('matcher'); }} className="px-4 py-2 border border-brand-blue text-brand-blue rounded-lg text-sm font-bold hover:bg-blue-50 transition">
                                  Tailor CV
                                </button>
                              </div>
                           </div>
                        ))}
                      </div>
                   ) : (
                      <div className="flex flex-col items-center justify-center h-64 text-gray-400 bg-white rounded-xl border border-dashed border-gray-300">
                        <GlobeAltIcon className="w-12 h-12 mb-4"/>
                        <p className="mb-2">No jobs found yet.</p>
                        <p className="text-sm">Try adjusting your filters or use "Auto-fill from CV".</p>
                      </div>
                   )}
                </div>
              </div>
            )}

            {activeSection === 'export' && (
              <div className="max-w-4xl mx-auto space-y-8">
                {/* Template Selection */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                   <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                     <SwatchIcon className="w-5 h-5 text-brand-blue"/> Choose Template
                   </h3>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(['classic', 'modern', 'minimal'] as TemplateId[]).map((t) => (
                        <button
                          key={t}
                          onClick={() => setSelectedTemplate(t)}
                          className={`p-4 rounded-lg border-2 text-left transition-all relative overflow-hidden group ${
                            selectedTemplate === t 
                              ? 'border-brand-blue bg-blue-50 ring-2 ring-brand-blue/20' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className={`w-full h-24 mb-3 rounded border shadow-sm ${
                             t === 'modern' ? 'bg-gray-100 border-l-[10px] border-l-slate-700' :
                             t === 'minimal' ? 'bg-white border-gray-200' : 'bg-white border-t-4 border-t-gray-800'
                          }`}></div>
                          <span className={`font-bold capitalize block ${selectedTemplate === t ? 'text-brand-blue' : 'text-gray-700'}`}>
                            {t}
                          </span>
                          {selectedTemplate === t && <CheckCircleIcon className="w-6 h-6 text-brand-blue absolute top-3 right-3 bg-white rounded-full"/>}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
                   <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-green-100">
                      <CheckCircleIcon className="w-10 h-10"/>
                   </div>
                   <h3 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">Ready to Export?</h3>
                   <p className="text-gray-500 mb-8 max-w-md mx-auto">Your resume is ready for the world. Review it one last time below, then click to save as a PDF.</p>
                   
                   <Button onClick={() => window.print()} className="px-8 py-4 text-lg shadow-lg hover:shadow-xl hover:scale-105 transform transition mx-auto flex items-center gap-3">
                      <ArrowDownTrayIcon className="w-6 h-6"/> Download PDF
                   </Button>
                   
                   <div className="mt-8 p-5 bg-amber-50 rounded-xl border border-amber-100 text-sm text-gray-700 text-left max-w-lg mx-auto shadow-sm">
                      <h4 className="font-bold mb-3 flex items-center gap-2 text-amber-800"><LightBulbIcon className="w-5 h-5"/> Export Tips for Best Results:</h4>
                      <ul className="space-y-2 list-none">
                         <li className="flex gap-2"><span className="text-amber-500 font-bold">•</span> Change <strong>Destination</strong> to "Save as PDF".</li>
                         <li className="flex gap-2"><span className="text-amber-500 font-bold">•</span> Set <strong>Margins</strong> to "None" or "Default".</li>
                         <li className="flex gap-2"><span className="text-amber-500 font-bold">•</span> Check <strong>Background Graphics</strong> to see colors (especially for Modern template).</li>
                      </ul>
                   </div>
                </div>
                
                {/* Live Preview for Export */}
                <div className="bg-gray-100 p-8 rounded-xl border border-gray-200 flex justify-center overflow-hidden relative group">
                    <div className="absolute top-4 left-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Document Preview</div>
                    <div className="scale-75 origin-top shadow-2xl">
                         <ResumePreview data={resumeData} template={selectedTemplate} />
                    </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Preview (Desktop) */}
        {activeSection !== 'export' && (
            <div className="hidden md:flex w-1/2 lg:w-[45%] bg-gray-200 border-l border-gray-300 relative items-start justify-center overflow-y-auto p-8 custom-scrollbar">
              <ResumePreview data={resumeData} scale={0.8} template={selectedTemplate} />
            </div>
        )}

        {/* Floating Voice Agent Button */}
        {!voiceAgentOpen && activeSection !== 'export' && (
          <button 
            onClick={() => setVoiceAgentOpen(true)}
            className="fixed bottom-20 right-6 z-40 bg-brand-blue text-white p-4 rounded-full shadow-lg hover:bg-brand-accent transition hover:scale-105 active:scale-95 flex items-center gap-2"
          >
             <MicrophoneIcon className="w-6 h-6"/>
             <span className="font-bold hidden md:inline">Ask AI Agent</span>
          </button>
        )}
        
        {/* Voice Agent Widget */}
        <VoiceAgent resumeData={resumeData} isOpen={voiceAgentOpen} onClose={() => setVoiceAgentOpen(false)} />

        {/* Mobile Preview Overlay */}
        {mobilePreviewOpen && (
          <div className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 md:hidden">
            <div className="bg-gray-100 w-full h-full rounded-xl overflow-hidden flex flex-col relative shadow-2xl">
               <div className="absolute top-4 right-4 z-20"><button onClick={() => setMobilePreviewOpen(false)} className="bg-white rounded-full p-2 shadow-lg hover:bg-gray-100"><XMarkIcon className="w-6 h-6 text-gray-800"/></button></div>
               <div className="flex-1 overflow-y-auto p-4 custom-scrollbar flex justify-center">
                  <ResumePreview data={resumeData} scale={0.6} template={selectedTemplate} />
               </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden bg-white border-t border-gray-200 flex justify-around p-2 pb-safe z-40 shrink-0">
        <button onClick={() => { setActiveSection('info'); setMobilePreviewOpen(false); }} className={`p-2 flex flex-col items-center ${activeSection === 'info' ? 'text-brand-blue' : 'text-gray-400'}`}><UserCircleIcon className="w-6 h-6" /><span className="text-[10px] font-medium">Info</span></button>
        <button onClick={() => { setActiveSection('experience'); setMobilePreviewOpen(false); }} className={`p-2 flex flex-col items-center ${activeSection === 'experience' ? 'text-brand-blue' : 'text-gray-400'}`}><BriefcaseIcon className="w-6 h-6" /><span className="text-[10px] font-medium">Work</span></button>
         <button onClick={() => { setActiveSection('jobs'); setMobilePreviewOpen(false); }} className={`p-2 flex flex-col items-center ${activeSection === 'jobs' ? 'text-brand-blue' : 'text-gray-400'}`}><MagnifyingGlassIcon className="w-6 h-6" /><span className="text-[10px] font-medium">Jobs</span></button>
        <button onClick={() => { setActiveSection('projects'); setMobilePreviewOpen(false); }} className={`p-2 flex flex-col items-center ${activeSection === 'projects' ? 'text-brand-blue' : 'text-gray-400'}`}><FolderIcon className="w-6 h-6" /><span className="text-[10px] font-medium">Projects</span></button>
        <button onClick={() => { setActiveSection('export'); setMobilePreviewOpen(false); }} className={`p-2 flex flex-col items-center ${activeSection === 'export' ? 'text-brand-blue' : 'text-gray-400'}`}><ArrowDownTrayIcon className="w-6 h-6" /><span className="text-[10px] font-medium">Export</span></button>
      </div>
    </div>
  );

  return (
    <>
      {/* App Router Logic */}
      {mode === AppMode.LANDING && renderLanding()}
      {mode === AppMode.SEO_PAGE && renderSEOPage()}
      {mode === AppMode.BUILDER && renderBuilder()}

      {/* Print Only View */}
      <div className="print-only hidden">
        <ResumePreview data={resumeData} mode="print" template={selectedTemplate} />
      </div>
    </>
  );
}
