import React from 'react';
import type { CVData, Template } from '../types';

// A simple utility to format dates from YYYY-MM to Month Year
const formatDate = (dateString: string) => {
    if (!dateString) return 'Present';
    try {
        const [year, month] = dateString.split('-');
        if (!year || !month) return dateString;
        const date = new Date(parseInt(year), parseInt(month) - 1);
        return date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
    } catch (e) {
        return dateString;
    }
};


const ModernTemplate: React.FC<{ cvData: CVData }> = ({ cvData }) => {
    const { personalInfo, summary, experience, education, skills, referees, design, customSections } = cvData;

    const SidebarSection: React.FC<React.PropsWithChildren<{ title: string }>> = ({ title, children }) => (
        <div className="mb-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/80 mb-2">{title}</h3>
            <div className="text-white/90 text-xs md:text-[10px] leading-relaxed">{children}</div>
        </div>
    );
    
    const MainSection: React.FC<React.PropsWithChildren<{ title: string }>> = ({ title, children }) => (
        <div className="mb-4">
            <h3 className="text-base font-bold uppercase tracking-wider mb-2" style={{ color: design.accentColor }}>{title}</h3>
            {children}
        </div>
    );

    return (
        <div className="flex h-full font-sans text-gray-800">
            {/* Sidebar */}
            <aside className="w-[35%] p-4 text-white flex flex-col" style={{ backgroundColor: design.primaryColor }}>
                {personalInfo.photo && (
                    <img src={personalInfo.photo} alt="Profile" className="w-24 h-24 rounded-full mx-auto mb-3 border-4 border-white/50 object-cover" />
                )}
                <div className="text-center mb-4">
                    <h1 className="text-xl font-bold">{personalInfo.fullName || 'Full Name'}</h1>
                    <h2 className="text-sm font-light">{personalInfo.professionalTitle || 'Professional Title'}</h2>
                </div>
                
                <div className="space-y-3 text-xs">
                    <SidebarSection title="Contact">
                        {personalInfo.phone && <p className="flex items-start gap-2"><span>📞</span><span className="break-all">{personalInfo.phone}</span></p>}
                        {personalInfo.email && <p className="flex items-start gap-2"><span>✉️</span><span className="break-all">{personalInfo.email}</span></p>}
                        {personalInfo.address && <p className="flex items-start gap-2"><span>📍</span><span>{personalInfo.address}</span></p>}
                        {personalInfo.linkedin && <p className="flex items-start gap-2"><span>🔗</span><span className="break-all">{personalInfo.linkedin}</span></p>}
                    </SidebarSection>
                    
                    {skills.length > 0 && (
                        <SidebarSection title="Skills">
                            <ul className="list-none flex flex-wrap gap-1">
                                {skills.map(skill => <li key={skill.id} className="bg-white/20 rounded-full px-2 py-0.5 text-center text-[11px] md:text-[9px]">{skill.name}</li>)}
                            </ul>
                        </SidebarSection>
                    )}
                    
                    {education.length > 0 && (
                        <SidebarSection title="Education">
                            {education.map(edu => (
                                <div key={edu.id} className="mb-2">
                                    <p className="font-bold">{edu.degree}</p>
                                    <p className="italic text-white/80 text-xs md:text-[10px]">{edu.institution}</p>
                                    <p className="text-white/70 text-[11px] md:text-[9px]">{edu.gradYear}</p>
                                </div>
                            ))}
                        </SidebarSection>
                    )}
                </div>
            </aside>
            
            {/* Main Content */}
            <main className="w-[65%] p-4 overflow-y-auto">
                {summary && (
                    <MainSection title="Summary">
                        <p className="text-[13px] md:text-[11px] leading-relaxed">{summary}</p>
                    </MainSection>
                )}
                
                {experience.length > 0 && (
                    <MainSection title="Experience">
                        {experience.map(exp => (
                            <div key={exp.id} className="mb-3">
                                <div className="flex justify-between items-baseline">
                                    <h3 className="text-sm font-bold">{exp.jobTitle}</h3>
                                    <p className="text-xs md:text-[10px] text-gray-500 md:whitespace-nowrap pl-2 text-right">{formatDate(exp.startDate)} - {formatDate(exp.endDate)}</p>
                                </div>
                                <p className="text-xs italic text-gray-600 mb-1">{exp.company}, {exp.location}</p>
                                <ul className="list-disc list-inside text-[13px] md:text-[11px] space-y-1 text-gray-700">
                                    {exp.responsibilities.split('\n').map((line, i) => line.trim() && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                </ul>
                            </div>
                        ))}
                    </MainSection>
                )}

                {customSections.length > 0 && customSections.map(section => (
                    <MainSection title={section.title} key={section.id}>
                        <div className="text-[13px] md:text-[11px] leading-relaxed whitespace-pre-wrap">{section.content}</div>
                    </MainSection>
                ))}
                
                {referees.length > 0 && (
                     <MainSection title="Referees">
                         <div className="grid grid-cols-2 gap-3 text-xs md:text-[10px]">
                            {referees.map(ref => (
                                <div key={ref.id}>
                                    <p className="font-bold">{ref.name}</p>
                                    <p className="italic">{ref.title}{ref.company && `, ${ref.company}`}</p>
                                    <p>{ref.phone}</p>
                                    <p className="break-all">{ref.email}</p>
                                </div>
                            ))}
                         </div>
                    </MainSection>
                )}
            </main>
        </div>
    );
};


const ClassicTemplate: React.FC<{ cvData: CVData }> = ({ cvData }) => {
    const { personalInfo, summary, experience, education, skills, referees, design, customSections } = cvData;
    
    const Section: React.FC<React.PropsWithChildren<{ title: string }>> = ({ title, children }) => (
        <div className="mb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider border-b pb-1 mb-2" style={{ color: design.primaryColor, borderColor: design.accentColor }}>{title}</h3>
            {children}
        </div>
    );
    
    return (
        <div className="p-6 font-serif text-gray-800">
            <header className="text-center mb-4 border-b-2 pb-2" style={{ borderColor: design.primaryColor }}>
                <h1 className="text-2xl font-bold" style={{ color: design.primaryColor }}>{personalInfo.fullName || 'Full Name'}</h1>
                <h2 className="text-base font-light">{personalInfo.professionalTitle || 'Professional Title'}</h2>
                <div className="flex justify-center flex-wrap gap-x-3 mt-1 text-xs md:text-[10px] text-gray-600">
                    {personalInfo.phone && <span>{personalInfo.phone}</span>}
                    {personalInfo.email && <span>{personalInfo.email}</span>}
                    {personalInfo.address && <span>{personalInfo.address}</span>}
                    {personalInfo.linkedin && <span className="break-all">{personalInfo.linkedin}</span>}
                </div>
            </header>
            
            <main>
                {summary && (
                    <Section title="Summary">
                        <p className="text-[13px] md:text-[11px] leading-relaxed">{summary}</p>
                    </Section>
                )}
                
                {experience.length > 0 && (
                    <Section title="Experience">
                        {experience.map(exp => (
                            <div key={exp.id} className="mb-3">
                                <div className="flex justify-between items-baseline">
                                    <h3 className="text-sm font-bold">{exp.jobTitle} at {exp.company}, {exp.location}</h3>
                                    <p className="text-xs md:text-[10px] text-gray-500 md:whitespace-nowrap pl-2 text-right">{formatDate(exp.startDate)} - {formatDate(exp.endDate)}</p>
                                </div>
                                <ul className="list-disc list-inside text-[13px] md:text-[11px] mt-1 space-y-1 text-gray-700">
                                    {exp.responsibilities.split('\n').map((line, i) => line.trim() && <li key={i}>{line.replace(/^- /, '')}</li>)}
                                </ul>
                            </div>
                        ))}
                    </Section>
                )}

                {customSections.length > 0 && customSections.map(section => (
                     <Section title={section.title} key={section.id}>
                        <div className="text-[13px] md:text-[11px] leading-relaxed whitespace-pre-wrap">{section.content}</div>
                    </Section>
                ))}
                
                {education.length > 0 && (
                    <Section title="Education">
                         {education.map(edu => (
                            <div key={edu.id} className="mb-2 flex justify-between items-baseline">
                                <div>
                                    <p className="font-bold text-sm">{edu.degree}, {edu.fieldOfStudy}</p>
                                    <p className="italic text-xs">{edu.institution}</p>
                                </div>
                                <p className="text-xs md:text-[10px] text-gray-500">{edu.gradYear}</p>
                            </div>
                        ))}
                    </Section>
                )}
                
                {skills.length > 0 && (
                     <Section title="Skills">
                        <p className="text-[13px] md:text-[11px]">{skills.map(s => s.name).join(' • ')}</p>
                    </Section>
                )}

                {referees.length > 0 && (
                     <Section title="Referees">
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[13px] md:text-[11px]">
                            {referees.map(ref => (
                                <div key={ref.id}>
                                    <p className="font-bold">{ref.name}</p>
                                    <p className="italic">{ref.title}{ref.company && `, ${ref.company}`}</p>
                                    <p>{ref.phone}</p>
                                    <p className="break-all">{ref.email}</p>
                                </div>
                            ))}
                        </div>
                    </Section>
                )}
            </main>
        </div>
    );
};


interface CVPreviewProps {
  cvData: CVData;
  template: Template;
}

const CVPreview: React.FC<CVPreviewProps> = ({ cvData, template }) => {
  return (
    // This div has the id used by html2canvas in App.tsx
    <div id="cv-preview" className="w-full h-full bg-white overflow-hidden shadow-lg">
      {template === 'modern' ? <ModernTemplate cvData={cvData} /> : <ClassicTemplate cvData={cvData} />}
    </div>
  );
};

export default CVPreview;