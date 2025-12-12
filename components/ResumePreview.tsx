
import React from 'react';
import { ResumeData, TemplateId } from '../types';

interface Props {
  data: ResumeData;
  scale?: number;
  mode?: 'preview' | 'print';
  template?: TemplateId;
}

// --- Helper Components ---

const DescriptionList = ({ text, className = "text-gray-800" }: { text: string, className?: string }) => {
  const safeText = typeof text === 'string' ? text : '';
  if (!safeText) return null;
  const lines = safeText.split(/(?:\r\n|\r|\n|•)/).map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length === 0) return null;

  return (
    <ul className={`list-disc ml-4 space-y-1 mt-1 ${className}`}>
      {lines.map((line, i) => (
        <li key={i} className="text-sm leading-relaxed pl-1 text-justify">
          {line}
        </li>
      ))}
    </ul>
  );
};

const ContactRow = ({ data, separator = "•", className = "" }: { data: ResumeData, separator?: React.ReactNode, className?: string }) => (
  <div className={`flex flex-wrap gap-x-4 gap-y-1 text-sm ${className}`}>
    {data.location && <span>{data.location}</span>}
    {data.location && data.email && <span className="opacity-50">{separator}</span>}
    {data.email && <span>{data.email}</span>}
    {data.email && data.phone && <span className="opacity-50">{separator}</span>}
    {data.phone && <span>{data.phone}</span>}
    {data.phone && data.linkedin && <span className="opacity-50">{separator}</span>}
    {data.linkedin && (
      <a href={data.linkedin} target="_blank" rel="noreferrer" className="hover:underline">
        {data.linkedin.replace(/^https?:\/\//, '').replace(/^www\./, '')}
      </a>
    )}
  </div>
);

const getSkillName = (skill: string | { name: string }) => typeof skill === 'string' ? skill : skill.name;

// --- Templates ---

const ClassicTemplate = ({ data }: { data: ResumeData }) => (
  <div className="p-8 bg-white min-h-[297mm] text-gray-900">
    {/* Header */}
    <header className="mb-6 border-b border-gray-300 pb-6 break-inside-avoid">
      <h1 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight break-words">
        {data.fullName || "Your Name"}
      </h1>
      <ContactRow data={data} className="text-gray-600" />
    </header>

    {/* Summary */}
    {data.summary && (
      <section className="mb-6 break-inside-avoid">
        <h2 className="text-sm font-bold uppercase tracking-wider text-brand-blue mb-2">Summary</h2>
        <p className="text-sm leading-relaxed text-gray-800 text-justify">
          {data.summary}
        </p>
      </section>
    )}

    {/* Experience */}
    {data.experience && data.experience.length > 0 && (
      <section className="mb-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-brand-blue mb-3">Work Experience</h2>
        <div className="space-y-5">
          {data.experience.map((exp) => (
            <div key={exp.id} className="break-inside-avoid">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="font-bold text-base text-gray-900">{exp.role}</h3>
                <span className="text-xs text-gray-600 font-medium whitespace-nowrap">
                  {exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}
                </span>
              </div>
              <div className="text-sm font-semibold text-gray-700 mb-2">{exp.company}</div>
              <DescriptionList text={exp.description} />
            </div>
          ))}
        </div>
      </section>
    )}

    {/* Skills */}
    {data.skills && data.skills.length > 0 && (
      <section className="mb-6 break-inside-avoid">
        <h2 className="text-sm font-bold uppercase tracking-wider text-brand-blue mb-2">Skills</h2>
        <div className="flex flex-wrap gap-2 text-sm leading-6 text-gray-800">
          {data.skills.map((skill, i) => (
            <span key={i} className="bg-gray-100 px-2 py-0.5 rounded text-gray-800 border border-gray-200">
              {getSkillName(skill)}
            </span>
          ))}
        </div>
      </section>
    )}

    {/* Education */}
    {data.education && data.education.length > 0 && (
      <section className="mb-6 break-inside-avoid">
        <h2 className="text-sm font-bold uppercase tracking-wider text-brand-blue mb-3">Education</h2>
        <div className="space-y-3">
          {data.education.map((edu) => (
            <div key={edu.id} className="flex justify-between items-baseline">
              <div>
                <div className="font-bold text-sm text-gray-900">{edu.institution}</div>
                <div className="text-sm text-gray-700">{edu.degree}</div>
              </div>
              <div className="text-xs text-gray-600 font-medium">{edu.year}</div>
            </div>
          ))}
        </div>
      </section>
    )}

    {/* Projects */}
    {data.projects && data.projects.length > 0 && (
      <section className="mb-6 break-inside-avoid">
        <h2 className="text-sm font-bold uppercase tracking-wider text-brand-blue mb-3">Projects</h2>
        <div className="space-y-3">
          {data.projects.map((proj) => (
            <div key={proj.id} className="break-inside-avoid">
              <h3 className="font-bold text-sm text-gray-900 mb-1">{proj.name}</h3>
              <DescriptionList text={proj.description} />
            </div>
          ))}
        </div>
      </section>
    )}
  </div>
);

const ModernTemplate = ({ data }: { data: ResumeData }) => (
  <div className="flex min-h-[297mm] bg-white">
    {/* Left Sidebar */}
    <div 
      className="w-[32%] bg-[#2c3e50] text-white p-6 space-y-8 flex-shrink-0"
      style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}
    >
       {/* Contact (Sidebar) */}
       <div className="break-inside-avoid">
          <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 mb-3 border-b border-white/20 pb-1">Contact</h3>
          <div className="text-sm space-y-2 text-gray-200">
             {data.email && <div className="break-words">{data.email}</div>}
             {data.phone && <div>{data.phone}</div>}
             {data.location && <div>{data.location}</div>}
             {data.linkedin && <div className="break-words text-xs">{data.linkedin.replace(/^https?:\/\//, '')}</div>}
          </div>
       </div>

       {/* Skills (Sidebar) */}
       {data.skills && data.skills.length > 0 && (
        <div className="break-inside-avoid">
          <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 mb-3 border-b border-white/20 pb-1">Skills</h3>
          <div className="flex flex-wrap gap-2">
            {data.skills.map((skill, i) => (
               <span key={i} className="text-xs bg-white/10 px-2 py-1 rounded">{getSkillName(skill)}</span>
            ))}
          </div>
        </div>
       )}

       {/* Education (Sidebar) */}
       {data.education && data.education.length > 0 && (
         <div className="break-inside-avoid">
           <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 mb-3 border-b border-white/20 pb-1">Education</h3>
           <div className="space-y-4">
             {data.education.map((edu) => (
               <div key={edu.id}>
                 <div className="font-bold text-sm">{edu.institution}</div>
                 <div className="text-xs opacity-90">{edu.degree}</div>
                 <div className="text-xs opacity-60 mt-0.5">{edu.year}</div>
               </div>
             ))}
           </div>
         </div>
       )}
    </div>

    {/* Right Content */}
    <div className="flex-1 p-8 text-gray-800">
       <header className="mb-8 break-inside-avoid">
          <h1 className="text-4xl font-extrabold text-[#2c3e50] tracking-tight uppercase leading-none">
            {data.fullName || "Your Name"}
          </h1>
          <p className="text-lg text-gray-500 mt-2 font-medium">{data.experience[0]?.role || ""}</p>
       </header>

       {/* Summary */}
       {data.summary && (
        <section className="mb-8 break-inside-avoid">
          <h2 className="text-lg font-bold text-[#2c3e50] border-b-2 border-[#2c3e50] mb-3 pb-1">Profile</h2>
          <p className="text-sm leading-relaxed text-gray-700 text-justify">
            {data.summary}
          </p>
        </section>
       )}

       {/* Experience */}
       {data.experience && data.experience.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-[#2c3e50] border-b-2 border-[#2c3e50] mb-4 pb-1">Experience</h2>
          <div className="space-y-6">
            {data.experience.map((exp) => (
              <div key={exp.id} className="break-inside-avoid">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-base text-gray-900">{exp.role}</h3>
                  <span className="text-xs text-gray-500 font-bold">
                    {exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#2c3e50] mb-2">{exp.company}</div>
                <DescriptionList text={exp.description} className="text-gray-600" />
              </div>
            ))}
          </div>
        </section>
       )}

       {/* Projects */}
       {data.projects && data.projects.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-[#2c3e50] border-b-2 border-[#2c3e50] mb-4 pb-1">Projects</h2>
          <div className="space-y-4">
            {data.projects.map((proj) => (
              <div key={proj.id} className="break-inside-avoid">
                <h3 className="font-bold text-sm text-gray-900 mb-1">{proj.name}</h3>
                <DescriptionList text={proj.description} className="text-gray-600" />
              </div>
            ))}
          </div>
        </section>
       )}
    </div>
  </div>
);

const MinimalTemplate = ({ data }: { data: ResumeData }) => (
  <div className="p-12 bg-white min-h-[297mm] text-gray-900 font-sans">
    {/* Header */}
    <header className="mb-8 text-center break-inside-avoid">
      <h1 className="text-3xl font-light text-gray-900 mb-3 tracking-[0.2em] uppercase">
        {data.fullName || "Your Name"}
      </h1>
      <div className="flex justify-center gap-3 text-xs text-gray-500 uppercase tracking-widest">
         <ContactRow data={data} separator="|" className="justify-center" />
      </div>
      <div className="w-12 h-0.5 bg-gray-300 mx-auto mt-6"></div>
    </header>

    {/* Summary */}
    {data.summary && (
      <section className="mb-8 break-inside-avoid">
        <p className="text-sm leading-relaxed text-gray-600 text-center max-w-2xl mx-auto italic">
          {data.summary}
        </p>
      </section>
    )}

    {/* Experience */}
    {data.experience && data.experience.length > 0 && (
      <section className="mb-10">
        <h2 className="text-center text-xs font-bold uppercase tracking-[0.2em] text-gray-400 mb-6">Experience</h2>
        <div className="space-y-8 max-w-3xl mx-auto">
          {data.experience.map((exp) => (
            <div key={exp.id} className="break-inside-avoid">
              <div className="flex flex-col md:flex-row md:justify-between md:items-baseline mb-2">
                <div className="flex items-center gap-2">
                   <h3 className="font-semibold text-base text-gray-900">{exp.role}</h3>
                   <span className="text-gray-300">/</span>
                   <span className="text-gray-600 font-medium">{exp.company}</span>
                </div>
                <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                  {exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}
                </span>
              </div>
              <DescriptionList text={exp.description} className="text-gray-600 marker:text-gray-300" />
            </div>
          ))}
        </div>
      </section>
    )}

    {/* Skills */}
    {data.skills && data.skills.length > 0 && (
      <section className="mb-10 break-inside-avoid">
         <h2 className="text-center text-xs font-bold uppercase tracking-[0.2em] text-gray-400 mb-6">Skills</h2>
         <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gray-600 max-w-2xl mx-auto">
            {data.skills.map((skill, i) => (
              <span key={i}>{getSkillName(skill)}</span>
            ))}
         </div>
      </section>
    )}

    {/* Education */}
    {data.education && data.education.length > 0 && (
      <section className="mb-8 break-inside-avoid">
        <h2 className="text-center text-xs font-bold uppercase tracking-[0.2em] text-gray-400 mb-6">Education</h2>
        <div className="space-y-4 max-w-2xl mx-auto text-center">
          {data.education.map((edu) => (
            <div key={edu.id}>
               <div className="font-medium text-gray-800">{edu.institution}</div>
               <div className="text-sm text-gray-500">{edu.degree} <span className="mx-1 text-gray-300">|</span> {edu.year}</div>
            </div>
          ))}
        </div>
      </section>
    )}
  </div>
);

// --- Main Component ---

export const ResumePreview: React.FC<Props> = ({ data, scale = 1, mode = 'preview', template = 'classic' }) => {
  const A4_WIDTH_MM = 210;
  const A4_HEIGHT_MM = 297;

  const renderTemplate = () => {
    switch (template) {
      case 'modern': return <ModernTemplate data={data} />;
      case 'minimal': return <MinimalTemplate data={data} />;
      case 'classic': default: return <ClassicTemplate data={data} />;
    }
  };

  if (mode === 'print') {
    return (
      <div className="w-full h-auto bg-white print:p-0 print:m-0">
        {renderTemplate()}
      </div>
    );
  }

  // Preview Mode
  return (
    <div 
      style={{
        width: `${A4_WIDTH_MM * scale}mm`,
        height: `${A4_HEIGHT_MM * scale}mm`,
        position: 'relative'
      }}
      className="mx-auto my-4 transition-all duration-300 ease-in-out"
    >
      <div 
        className="bg-white text-gray-900 shadow-float origin-top-left absolute top-0 left-0 overflow-hidden"
        style={{ 
          width: `${A4_WIDTH_MM}mm`, 
          minHeight: `${A4_HEIGHT_MM}mm`,
          transform: `scale(${scale})`, 
          boxSizing: 'border-box',
          fontFamily: 'Inter, sans-serif'
        }}
      >
        {renderTemplate()}
      </div>
    </div>
  );
};
