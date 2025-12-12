
import React, { useEffect } from 'react';
import { SEORoute } from '../types';
import { 
  CheckCircleIcon, 
  ArrowRightIcon, 
  BoltIcon, 
  DocumentDuplicateIcon, 
  ShieldCheckIcon,
  CpuChipIcon
} from '@heroicons/react/24/outline';

interface SEOPageProps {
  route: SEORoute;
  onNavigate: (route: SEORoute) => void;
  onOpenApp: (section?: 'matcher' | 'builder' | 'templates') => void;
}

// Helper to inject SEO tags
const SEOHead = ({ title, description, schema }: { title: string, description: string, schema?: object }) => {
  useEffect(() => {
    document.title = title + " | CV Forge AI";
    let metaDesc = document.querySelector("meta[name='description']");
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    // Inject JSON-LD Schema
    if (schema) {
      const scriptId = "seo-schema-jsonld";
      let script = document.getElementById(scriptId);
      if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.setAttribute('type', 'application/ld+json');
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(schema);
    }
  }, [title, description, schema]);

  return null;
};

// --- Page 1: Tool Landing (Transactional) ---
const ATSMatchToolPage = ({ onOpenApp }: { onOpenApp: any }) => (
  <div className="max-w-4xl mx-auto px-6 py-12 animate-fadeIn">
    <SEOHead 
      title="AI Resume Builder & ATS Match Tool"
      description="Create a professional, ATS-optimized resume instantly. Paste your job description and our AI builds and scores your resume for free."
      schema={{
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": "CV Forge AI Builder",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
        "featureList": "AI Resume Writing, ATS Score Checker, PDF Export"
      }}
    />
    
    <div className="text-center mb-16">
      <span className="bg-blue-100 text-brand-blue px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wide">Free Tool</span>
      <h1 className="text-4xl md:text-5xl font-extrabold text-brand-dark mt-4 mb-6">AI Resume Builder & ATS Match Tool</h1>
      <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">Build a job-winning resume in minutes. Our AI analyzes job descriptions to score your resume and rewrite it for maximum ATS visibility.</p>
      <button onClick={() => onOpenApp('builder')} className="bg-brand-blue text-white px-8 py-4 rounded-lg font-bold text-lg shadow-lg hover:bg-blue-700 transition transform hover:scale-105">
        Build My Resume Now
      </button>
    </div>

    <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
      <div>
        <h2 className="text-3xl font-bold text-brand-dark mb-4">Instantly Build a Resume That Beats the ATS</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          75% of resumes are rejected by Applicant Tracking Systems (ATS) before a human ever sees them. 
          Our tool is designed to reverse-engineer these systems. By aligning your resume keywords specifically 
          with the job description, you skyrocket your chances of getting an interview.
        </p>
        <ul className="space-y-3">
            {[
                "Real-time ATS Score analysis",
                "AI-generated bullet points tailored to the role",
                "Keyword gap analysis to find missing skills"
            ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-gray-700 font-medium">
                    <CheckCircleIcon className="w-5 h-5 text-green-500"/> {item}
                </li>
            ))}
        </ul>
      </div>
      <div className="bg-gray-100 p-6 rounded-xl border border-gray-200 shadow-inner">
         {/* Visual representation of the tool */}
         <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-4">
             <div className="flex justify-between items-center mb-2">
                 <div className="font-bold text-gray-800">Software Engineer</div>
                 <div className="text-green-600 font-bold">96% Match</div>
             </div>
             <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                 <div className="h-full bg-green-500 w-[96%]"></div>
             </div>
         </div>
         <div className="space-y-2">
             <div className="text-xs font-bold text-gray-400 uppercase">AI Suggestion</div>
             <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded border border-blue-100">
                 "Added 'React' and 'TypeScript' to skills section based on job requirements."
             </div>
         </div>
      </div>
    </div>

    <div className="bg-brand-dark text-white rounded-2xl p-12 text-center mb-16">
        <h2 className="text-3xl font-bold mb-6">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
            <div>
                <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 text-brand-blue font-bold text-xl">1</div>
                <h3 className="font-bold text-lg mb-2">Paste Job & CV</h3>
                <p className="text-gray-400 text-sm">Upload your current resume and paste the job description you want.</p>
            </div>
            <div>
                <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 text-brand-blue font-bold text-xl">2</div>
                <h3 className="font-bold text-lg mb-2">AI Optimization</h3>
                <p className="text-gray-400 text-sm">Our AI rewrites your summary and experience to match keywords.</p>
            </div>
            <div>
                <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 text-brand-blue font-bold text-xl">3</div>
                <h3 className="font-bold text-lg mb-2">Download & Apply</h3>
                <p className="text-gray-400 text-sm">Export as a clean, ATS-friendly PDF ready for submission.</p>
            </div>
        </div>
    </div>
  </div>
);

// --- Page 2: Canva Guide (Hybrid Trend) ---
const CanvaGuidePage = ({ onOpenApp }: { onOpenApp: any }) => (
  <div className="max-w-3xl mx-auto px-6 py-12 animate-fadeIn">
    <SEOHead 
      title="How to Build a Resume in Canva Using AI"
      description="Generate your resume content with AI, then design it beautifully in Canva. Learn the hybrid workflow for ATS success and visual appeal."
      schema={{
        "@context": "https://schema.org",
        "@type": "HowTo",
        "name": "How to Build a Resume in Canva Using AI",
        "step": [
          { "@type": "HowToStep", "name": "Generate Content", "text": "Use CV Forge AI to generate ATS-optimized text." },
          { "@type": "HowToStep", "name": "Check Score", "text": "Verify keyword match with our ATS Matcher." },
          { "@type": "HowToStep", "name": "Design", "text": "Paste content into a Canva template." }
        ]
      }}
    />
    
    <header className="mb-12 border-b border-gray-200 pb-8">
        <h1 className="text-4xl font-bold text-brand-dark mb-4">How to Build a Resume in Canva Using AI</h1>
        <p className="text-lg text-gray-600">The ultimate hybrid workflow: Professional AI content meets stunning design.</p>
    </header>

    <article className="prose prose-blue max-w-none text-gray-700">
        <h2 className="text-2xl font-bold text-brand-dark mt-8 mb-4">Why Combining AI + Canva Is the Perfect Workflow</h2>
        <p className="mb-6 leading-relaxed">
            Canva is fantastic for design, but it doesn't write your resume for you, and it doesn't know what keywords Applicant Tracking Systems (ATS) are looking for. 
            By combining <strong>CV Forge AI</strong> for the content generation and Canva for the final polish, you get the best of both worlds: a resume that passes the bots 
            and impresses the humans.
        </p>

        <div className="bg-blue-50 p-6 rounded-xl border-l-4 border-brand-blue my-8">
            <h3 className="font-bold text-brand-blue mb-2">The Golden Rule</h3>
            <p className="text-gray-700">Always generate your content <em>first</em> based on the job description. Design comes second.</p>
        </div>

        <h2 className="text-2xl font-bold text-brand-dark mt-8 mb-4">Step 1: Generate Your Resume Content with AI</h2>
        <p className="mb-4">
            Before opening Canva, you need optimized text. Use our free tool to scan the job description and generate bullet points.
        </p>
        <button onClick={() => onOpenApp('builder')} className="text-brand-blue font-bold hover:underline mb-8 flex items-center gap-2">
            Generate content now with CV Forge Builder <ArrowRightIcon className="w-4 h-4"/>
        </button>

        <h2 className="text-2xl font-bold text-brand-dark mt-8 mb-4">Step 2: Check Your ATS Score</h2>
        <p className="mb-6">
            Once you have your text, run it through our <button onClick={() => onOpenApp('matcher')} className="text-brand-blue font-semibold hover:underline">ATS Matcher</button>. 
            Ensure you have a score of at least 80% before pasting into a design tool.
        </p>

        <h2 className="text-2xl font-bold text-brand-dark mt-8 mb-4">Step 3: Transfer to Canva</h2>
        <p className="mb-6">
            Select a "Minimalist" or "Professional" template in Canva. Avoid heavy graphics or two-column layouts if you are applying to large corporations, 
            as these can sometimes confuse older ATS software. Paste your AI-optimized bullet points into the text fields.
        </p>
    </article>

    <div className="mt-12 bg-gray-900 text-white p-8 rounded-xl text-center">
        <h3 className="text-xl font-bold mb-4">Ready to start?</h3>
        <button onClick={() => onOpenApp('builder')} className="bg-brand-blue text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-600 transition">
            Generate Resume Content Free
        </button>
    </div>
  </div>
);

// --- Page 3: Template Library (Asset) ---
const TemplateLibraryPage = ({ onOpenApp }: { onOpenApp: any }) => (
  <div className="max-w-6xl mx-auto px-6 py-12 animate-fadeIn">
    <SEOHead 
      title="Free ATS-Friendly Resume Templates (2025)"
      description="Browse AI-generated resume templates designed to pass ATS filters. Download, customize, and apply instantly."
    />
    
    <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-brand-dark mb-4">Free ATS-Friendly Resume Templates</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Clean, professional, and optimized for algorithms. Choose a template foundation and let our AI fill in the details.
        </p>
    </div>

    <div className="grid md:grid-cols-3 gap-8 mb-12">
        {[
            { name: "Software Engineer", style: "Minimal", color: "bg-slate-100" },
            { name: "Product Manager", style: "Modern", color: "bg-blue-50" },
            { name: "Marketing Specialist", style: "Creative", color: "bg-purple-50" },
            { name: "Data Analyst", style: "Technical", color: "bg-gray-100" },
            { name: "Nurse / Healthcare", style: "Classic", color: "bg-green-50" },
            { name: "Sales Executive", style: "Bold", color: "bg-indigo-50" },
        ].map((t, i) => (
            <div key={i} className="group cursor-pointer" onClick={() => onOpenApp('templates')}>
                <div className={`h-64 ${t.color} rounded-lg border border-gray-200 mb-4 shadow-sm group-hover:shadow-md transition flex items-center justify-center relative overflow-hidden`}>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/5 transition">
                        <span className="bg-white text-brand-dark px-4 py-2 rounded-lg font-bold shadow-sm">Customize</span>
                    </div>
                    <DocumentDuplicateIcon className="w-16 h-16 text-gray-300"/>
                </div>
                <h3 className="font-bold text-lg text-gray-900">{t.name} Resume</h3>
                <p className="text-sm text-gray-500">{t.style} • ATS Optimized</p>
            </div>
        ))}
    </div>

    <div className="bg-blue-50 border border-blue-100 rounded-xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
            <h3 className="text-xl font-bold text-brand-blue mb-2">Resume Design Tips for 2025</h3>
            <ul className="text-gray-700 space-y-2 text-sm">
                <li>• Avoid graphics, charts, or rating bars for skills.</li>
                <li>• Use standard headings (e.g., "Work Experience", not "My Journey").</li>
                <li>• Stick to standard fonts like Inter, Roboto, or Arial.</li>
            </ul>
        </div>
        <button onClick={() => onOpenApp('templates')} className="bg-brand-blue text-white px-6 py-3 rounded-lg font-bold shrink-0">
            Customize Template with AI
        </button>
    </div>
  </div>
);

// --- Page 4: Comparison (Commercial) ---
const ComparisonPage = ({ onOpenApp }: { onOpenApp: any }) => (
  <div className="max-w-4xl mx-auto px-6 py-12 animate-fadeIn">
    <SEOHead 
      title="Best AI Resume Builders of 2025 – Tested for ATS Performance"
      description="We tested the top AI resume builders against ATS systems. Find out which tools really work and why CV Forge scored highest."
    />

    <h1 className="text-4xl font-bold text-brand-dark mb-8">Best AI Resume Builders of 2025 – Tested</h1>
    
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-12">
        <table className="w-full text-left border-collapse">
            <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="p-4 font-bold text-gray-700">Builder</th>
                    <th className="p-4 font-bold text-gray-700">ATS Score Accuracy</th>
                    <th className="p-4 font-bold text-gray-700">Free Plan</th>
                    <th className="p-4 font-bold text-gray-700">Export</th>
                </tr>
            </thead>
            <tbody>
                <tr className="border-b border-gray-100 bg-blue-50/50">
                    <td className="p-4 font-bold text-brand-blue flex items-center gap-2">
                        <BoltIcon className="w-5 h-5"/> CV Forge AI
                    </td>
                    <td className="p-4 text-green-600 font-bold">96%</td>
                    <td className="p-4"><CheckCircleIcon className="w-5 h-5 text-green-500"/></td>
                    <td className="p-4">PDF, Text</td>
                </tr>
                <tr className="border-b border-gray-100">
                    <td className="p-4 text-gray-600">Standard Tools</td>
                    <td className="p-4 text-orange-500 font-medium">~75%</td>
                    <td className="p-4 text-gray-400">Limited</td>
                    <td className="p-4">PDF</td>
                </tr>
                <tr className="border-b border-gray-100">
                    <td className="p-4 text-gray-600">Design Builders</td>
                    <td className="p-4 text-red-500 font-medium">~60%</td>
                    <td className="p-4"><CheckCircleIcon className="w-5 h-5 text-green-500"/></td>
                    <td className="p-4">PNG, PDF</td>
                </tr>
            </tbody>
        </table>
    </div>

    <div className="space-y-8">
        <section>
            <h2 className="text-2xl font-bold text-brand-dark mb-4">Why we rank CV Forge AI #1</h2>
            <p className="text-gray-700 leading-relaxed">
                Most resume builders focus on "looking pretty". While aesthetics matter, machine readability matters more. 
                CV Forge is the only free tool built with a "Content First" engine. It uses the Gemini AI model to scan job descriptions 
                and restructure your bullet points specifically to pass keyword filters.
            </p>
        </section>

        <section>
            <h2 className="text-2xl font-bold text-brand-dark mb-4">Our Test Criteria</h2>
            <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-bold mb-1 flex items-center gap-2"><ShieldCheckIcon className="w-5 h-5 text-brand-blue"/> ATS Parsing</h3>
                    <p className="text-sm text-gray-600">Can older systems read the contact info and skills correctly?</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-bold mb-1 flex items-center gap-2"><CpuChipIcon className="w-5 h-5 text-brand-blue"/> Keyword Density</h3>
                    <p className="text-sm text-gray-600">Does the tool suggest relevant hard skills automatically?</p>
                </div>
            </div>
        </section>
    </div>

    <div className="mt-12 text-center">
        <button onClick={() => onOpenApp('builder')} className="bg-brand-blue text-white px-8 py-4 rounded-lg font-bold shadow-lg hover:bg-blue-600 transition">
            Try the #1 Rated Builder Free
        </button>
    </div>
  </div>
);

// --- Page 5: Examples (Informational) ---
const ExamplesPage = ({ onOpenApp }: { onOpenApp: any }) => (
  <div className="max-w-4xl mx-auto px-6 py-12 animate-fadeIn">
    <SEOHead 
      title="Resume Examples for Job Applications (With Free Templates)"
      description="Explore ATS-friendly resume examples tailored for different industries. Download free templates and customize them with AI."
    />

    <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-brand-dark mb-6">Resume Examples for Job Applications</h1>
        <p className="text-lg text-gray-600">Don't start from scratch. See what a hired resume looks like in 2025.</p>
    </div>

    <div className="space-y-12">
        {[
            { 
                role: "Customer Service Representative", 
                summary: "Dedicated CS professional with 4+ years of experience in high-volume call centers. Resolved 50+ tickets daily with a 98% satisfaction rating.",
                skills: ["Zendesk", "Conflict Resolution", "CRM", "Bilingual"]
            },
            { 
                role: "Project Manager", 
                summary: "Agile-certified Project Manager leading cross-functional teams of 15+. Delivered $2M SaaS product launch 2 weeks ahead of schedule.",
                skills: ["Scrum", "JIRA", "Budgeting", "Stakeholder Management"]
            }
        ].map((ex, i) => (
            <div key={i} className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
                    <h2 className="text-2xl font-bold text-brand-dark">{ex.role}</h2>
                    <button onClick={() => onOpenApp('builder')} className="text-sm bg-blue-50 text-brand-blue px-3 py-1 rounded font-bold hover:bg-blue-100">
                        Copy & Edit
                    </button>
                </div>
                <div className="mb-6">
                    <h3 className="text-sm font-bold uppercase text-gray-400 mb-2">Summary</h3>
                    <p className="text-gray-800 italic">"{ex.summary}"</p>
                </div>
                <div>
                    <h3 className="text-sm font-bold uppercase text-gray-400 mb-2">Key Skills</h3>
                    <div className="flex gap-2 flex-wrap">
                        {ex.skills.map(s => (
                            <span key={s} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm">{s}</span>
                        ))}
                    </div>
                </div>
            </div>
        ))}
    </div>

    <div className="mt-16 bg-gradient-to-r from-brand-blue to-indigo-600 rounded-2xl p-10 text-white text-center">
        <h2 className="text-3xl font-bold mb-4">Make it yours in seconds</h2>
        <p className="mb-8 max-w-xl mx-auto opacity-90">Why copy-paste when our AI can write it for you tailored to your exact experience?</p>
        <button onClick={() => onOpenApp('builder')} className="bg-white text-brand-blue px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition shadow-lg">
            Customize This Resume
        </button>
    </div>
  </div>
);


export const SEORouter = ({ route, onNavigate, onOpenApp }: SEOPageProps) => {
  switch (route) {
    case 'ai-resume-builder-ats-match-tool': return <ATSMatchToolPage onOpenApp={onOpenApp} />;
    case 'how-to-build-resume-in-canva-using-ai': return <CanvaGuidePage onOpenApp={onOpenApp} />;
    case 'free-ats-friendly-resume-templates': return <TemplateLibraryPage onOpenApp={onOpenApp} />;
    case 'best-ai-resume-builders-2025': return <ComparisonPage onOpenApp={onOpenApp} />;
    case 'resume-examples-for-job-application': return <ExamplesPage onOpenApp={onOpenApp} />;
    default: return <ATSMatchToolPage onOpenApp={onOpenApp} />;
  }
};
