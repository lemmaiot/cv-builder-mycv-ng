import React, { useState } from 'react';
import type { CVData, WorkExperience, Education, Skill, Referee, CustomSection } from '../types';
import { SparklesIcon, TrashIcon, PlusIcon, SpinnerIcon, UploadIcon } from './icons';
import { generateAISummary, enhanceExperience } from '../services/geminiService';

const Section: React.FC<React.PropsWithChildren<{ title: string }>> = ({ title, children }) => (
  <div className="bg-white rounded-lg shadow-sm mb-6">
    <h2 className="text-lg font-bold text-slate-800 p-4 border-b border-slate-200">{title}</h2>
    <div className="p-4 space-y-4">
      {children}
    </div>
  </div>
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
    <input
      {...props}
      className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-brand-blue focus:border-brand-blue sm:text-sm"
    />
  </div>
);

const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }> = ({ label, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
    <textarea
      {...props}
      rows={5}
      className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-brand-blue focus:border-brand-blue sm:text-sm"
    />
  </div>
);

interface CVFormProps {
  cvData: CVData;
  setCvData: React.Dispatch<React.SetStateAction<CVData>>;
  onFileUpload: (file: File) => void;
  isParsing: boolean;
}

const CVForm: React.FC<CVFormProps> = ({ cvData, setCvData, onFileUpload, isParsing }) => {
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [experienceLoading, setExperienceLoading] =useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  const handlePersonalInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCvData(prev => ({ ...prev, personalInfo: { ...prev.personalInfo, [name]: value } }));
  };
  
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCvData(prev => ({...prev, personalInfo: {...prev.personalInfo, photo: event.target?.result as string}}));
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSummaryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCvData(prev => ({ ...prev, summary: e.target.value }));
  };

  const handleAIsummary = async () => {
    setSummaryLoading(true);
    const generatedSummary = await generateAISummary(cvData);
    setCvData(prev => ({...prev, summary: generatedSummary}));
    setSummaryLoading(false);
  };

  const handleItemChange = <T,>(section: keyof CVData, index: number, e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCvData(prev => {
      const newItems = [...(prev[section] as T[])];
      newItems[index] = { ...newItems[index], [name]: value };
      return { ...prev, [section]: newItems };
    });
  };
  
  const addItem = <T,>(section: keyof CVData, newItem: T) => {
      setCvData(prev => ({
          ...prev,
          [section]: [...(prev[section] as T[]), newItem]
      }));
  };

  const removeItem = (section: keyof CVData, index: number) => {
      setCvData(prev => ({
          ...prev,
          [section]: (prev[section] as any[]).filter((_, i) => i !== index)
      }));
  };
  
  const handleEnhanceExperience = async (exp: WorkExperience, index: number) => {
    setExperienceLoading(exp.id);
    const enhancedResponsibilities = await enhanceExperience(exp);
    const e = { target: { name: 'responsibilities', value: enhancedResponsibilities } } as React.ChangeEvent<HTMLTextAreaElement>;
    handleItemChange('experience', index, e);
    setExperienceLoading(null);
  }

  return (
    <div className="p-4 md:p-6">
      <div className="bg-white rounded-lg shadow-sm mb-6 p-4 text-center">
        <h2 className="text-lg font-bold text-slate-800">Start Instantly</h2>
        <p className="text-sm text-slate-600 mt-1 mb-4">Upload an image of your old CV to have AI fill out and enhance your details in seconds.</p>
        <label htmlFor="cv-upload" className={`inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-blue text-white font-semibold rounded-md transition-colors ${isParsing ? 'bg-blue-300 cursor-not-allowed' : 'hover:bg-blue-700 cursor-pointer'}`}>
            {isParsing ? <SpinnerIcon className="w-5 h-5" /> : <UploadIcon className="w-5 h-5" />}
            {isParsing ? 'Parsing CV...' : 'Upload & AI-Enhance CV'}
        </label>
        <input id="cv-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} disabled={isParsing} />
      </div>

      <Section title="Personal Information">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Full Name" name="fullName" value={cvData.personalInfo.fullName} onChange={handlePersonalInfoChange} placeholder="e.g., Adekunle Ciroma" />
          <Input label="Professional Title" name="professionalTitle" value={cvData.personalInfo.professionalTitle} onChange={handlePersonalInfoChange} placeholder="e.g., Senior Software Engineer" />
          <Input label="Email Address" name="email" type="email" value={cvData.personalInfo.email} onChange={handlePersonalInfoChange} placeholder="e.g., adekunle.c@example.com" />
          <Input label="Phone Number" name="phone" value={cvData.personalInfo.phone} onChange={handlePersonalInfoChange} placeholder="e.g., 0801 234 5678" />
          <div className="md:col-span-2">
            <Input label="Address" name="address" value={cvData.personalInfo.address} onChange={handlePersonalInfoChange} placeholder="e.g., Lagos, Nigeria" />
          </div>
          <Input label="LinkedIn Profile" name="linkedin" value={cvData.personalInfo.linkedin} onChange={handlePersonalInfoChange} placeholder="e.g., linkedin.com/in/adekunle" />
          <Input label="Professional Photo" name="photo" type="file" accept="image/*" onChange={handlePhotoChange} />
          <Input label="Date of Birth (Optional)" name="dateOfBirth" type="date" value={cvData.personalInfo.dateOfBirth} onChange={handlePersonalInfoChange} />
          <Input label="State of Origin (Optional)" name="stateOfOrigin" value={cvData.personalInfo.stateOfOrigin} onChange={handlePersonalInfoChange} placeholder="e.g., Ogun State" />
        </div>
      </Section>

      <Section title="Professional Summary">
        <Textarea label="Write a brief summary of your career" value={cvData.summary} onChange={handleSummaryChange} placeholder="A summary of your skills and experience..." />
        <button onClick={handleAIsummary} disabled={summaryLoading} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-brand-green text-white font-semibold rounded-md hover:bg-green-700 transition-colors disabled:bg-green-300">
          {summaryLoading ? <SpinnerIcon className="w-5 h-5" /> : <SparklesIcon className="w-5 h-5" />}
          {summaryLoading ? 'Generating...' : 'Enhance with AI'}
        </button>
      </Section>
      
      <Section title="Work Experience">
        {cvData.experience.map((exp, index) => (
          <div key={exp.id} className="p-4 border rounded-md space-y-3 relative bg-slate-50">
             <button onClick={() => removeItem('experience', index)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500">
                <TrashIcon className="w-5 h-5" />
            </button>
            <Input label="Job Title" name="jobTitle" value={exp.jobTitle} onChange={e => handleItemChange('experience', index, e)} />
            <Input label="Company" name="company" value={exp.company} onChange={e => handleItemChange('experience', index, e)} />
            <Input label="Location" name="location" value={exp.location} onChange={e => handleItemChange('experience', index, e)} />
            <div className="grid grid-cols-2 gap-4">
               <Input label="Start Date" name="startDate" type="month" value={exp.startDate} onChange={e => handleItemChange('experience', index, e)} />
               <Input label="End Date" name="endDate" type="month" value={exp.endDate} onChange={e => handleItemChange('experience', index, e)} />
            </div>
            <Textarea label="Responsibilities & Achievements" name="responsibilities" value={exp.responsibilities} onChange={e => handleItemChange('experience', index, e)} />
            <button onClick={() => handleEnhanceExperience(exp, index)} disabled={experienceLoading === exp.id} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-brand-green text-white font-semibold rounded-md hover:bg-green-700 transition-colors disabled:bg-green-300 text-sm">
              {experienceLoading === exp.id ? <SpinnerIcon className="w-4 h-4" /> : <SparklesIcon className="w-4 h-4" />}
              {experienceLoading === exp.id ? 'Enhancing...' : 'Enhance Responsibilities'}
            </button>
          </div>
        ))}
         <button onClick={() => addItem<WorkExperience>('experience', { id: Date.now().toString(), jobTitle: '', company: '', location: '', startDate: '', endDate: '', responsibilities: '' })} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-brand-blue text-white font-semibold rounded-md hover:bg-blue-700 transition-colors">
            <PlusIcon className="w-5 h-5"/> Add Experience
        </button>
      </Section>

      <Section title="Education">
        {cvData.education.map((edu, index) => (
          <div key={edu.id} className="p-4 border rounded-md space-y-3 relative bg-slate-50">
             <button onClick={() => removeItem('education', index)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500">
                <TrashIcon className="w-5 h-5" />
            </button>
            <Input label="Institution" name="institution" value={edu.institution} onChange={e => handleItemChange('education', index, e)} />
            <Input label="Degree" name="degree" value={edu.degree} onChange={e => handleItemChange('education', index, e)} />
            <Input label="Field of Study" name="fieldOfStudy" value={edu.fieldOfStudy} onChange={e => handleItemChange('education', index, e)} />
            <Input label="Graduation Year" name="gradYear" type="number" placeholder="YYYY" value={edu.gradYear} onChange={e => handleItemChange('education', index, e)} />
          </div>
        ))}
         <button onClick={() => addItem<Education>('education', { id: Date.now().toString(), institution: '', degree: '', fieldOfStudy: '', gradYear: '' })} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-brand-blue text-white font-semibold rounded-md hover:bg-blue-700 transition-colors">
            <PlusIcon className="w-5 h-5"/> Add Education
        </button>
      </Section>

      <Section title="Skills">
        <div className="flex flex-wrap gap-2">
            {cvData.skills.map((skill, index) => (
                <div key={skill.id} className="flex items-center bg-brand-blue text-white text-sm font-medium pl-3 pr-2 py-1 rounded-full">
                    {skill.name}
                    <button onClick={() => removeItem('skills', index)} className="ml-2 text-white hover:bg-blue-700 rounded-full p-0.5">
                        &times;
                    </button>
                </div>
            ))}
        </div>
        <form onSubmit={(e) => {
            e.preventDefault();
            const newSkill = (e.currentTarget.elements.namedItem('skillName') as HTMLInputElement).value;
            if (newSkill) {
                addItem<Skill>('skills', { id: Date.now().toString(), name: newSkill });
                (e.currentTarget.elements.namedItem('skillName') as HTMLInputElement).value = '';
            }
        }} className="flex gap-2">
            <input name="skillName" placeholder="Add a skill" className="flex-grow px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-brand-blue focus:border-brand-blue sm:text-sm" />
            <button type="submit" className="px-4 py-2 bg-brand-blue text-white font-semibold rounded-md hover:bg-blue-700 transition-colors">Add</button>
        </form>
      </Section>

      <Section title="Referees">
        {cvData.referees.map((ref, index) => (
          <div key={ref.id} className="p-4 border rounded-md space-y-3 relative bg-slate-50">
             <button onClick={() => removeItem('referees', index)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500">
                <TrashIcon className="w-5 h-5" />
            </button>
            <Input label="Full Name" name="name" value={ref.name} onChange={e => handleItemChange('referees', index, e)} />
            <Input label="Title" name="title" value={ref.title} onChange={e => handleItemChange('referees', index, e)} placeholder="e.g., Managing Director" />
            <Input label="Company" name="company" value={ref.company} onChange={e => handleItemChange('referees', index, e)} placeholder="e.g., Tech Solutions Ltd" />
            <Input label="Email" name="email" type="email" value={ref.email} onChange={e => handleItemChange('referees', index, e)} />
            <Input label="Phone" name="phone" value={ref.phone} onChange={e => handleItemChange('referees', index, e)} />
          </div>
        ))}
         <button onClick={() => addItem<Referee>('referees', { id: Date.now().toString(), name: '', title: '', company: '', phone: '', email: '' })} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-brand-blue text-white font-semibold rounded-md hover:bg-blue-700 transition-colors">
            <PlusIcon className="w-5 h-5"/> Add Referee
        </button>
      </Section>
      
      <Section title="Custom Sections">
        {cvData.customSections.map((section, index) => (
          <div key={section.id} className="p-4 border rounded-md space-y-3 relative bg-slate-50">
             <button onClick={() => removeItem('customSections', index)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500">
                <TrashIcon className="w-5 h-5" />
            </button>
            <Input label="Section Title" name="title" value={section.title} onChange={e => handleItemChange('customSections', index, e)} placeholder="e.g., Projects, Certifications" />
            <Textarea label="Content" name="content" value={section.content} onChange={e => handleItemChange('customSections', index, e)} placeholder="Describe your projects, awards, etc." />
          </div>
        ))}
         <button onClick={() => addItem<CustomSection>('customSections', { id: Date.now().toString(), title: '', content: '' })} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-brand-blue text-white font-semibold rounded-md hover:bg-blue-700 transition-colors">
            <PlusIcon className="w-5 h-5"/> Add Custom Section
        </button>
      </Section>
    </div>
  );
};

export default CVForm;