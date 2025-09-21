import React, { useState, useEffect, useCallback, useMemo } from 'react';
import CVForm from './components/CVForm';
import CVPreview from './components/CVPreview';
import type { CVData, Template } from './types';
import { DownloadIcon, DocumentIcon, PaletteIcon, SpinnerIcon, EyeIcon, UndoIcon, RedoIcon } from './components/icons';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { parseAndEnhanceCV } from './services/geminiService';

const initialCVData: CVData = {
  personalInfo: {
    fullName: '', professionalTitle: '', email: '', phone: '', address: '',
    linkedin: '', dateOfBirth: '', stateOfOrigin: '', photo: null,
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  referees: [],
  customSections: [],
  design: {
    primaryColor: '#4a90e2',
    accentColor: '#008751',
  },
};

// Custom hook for managing state history (undo/redo)
// FIX: Updated hook to accept a value or a lazy initializer function for the initial state.
const useHistory = <T,>(initialState: T | (() => T)) => {
    // FIX: Used the lazy initialization form of useState to ensure the initial state is computed only once.
    const [history, setHistory] = useState(() => {
        const resolvedInitialState = initialState instanceof Function ? initialState() : initialState;
        return [resolvedInitialState];
    });
    const [currentIndex, setCurrentIndex] = useState(0);

    const state = useMemo(() => history[currentIndex], [history, currentIndex]);
    const canUndo = currentIndex > 0;
    const canRedo = currentIndex < history.length - 1;

    const setState = useCallback((action: React.SetStateAction<T>) => {
        const newState = action instanceof Function ? action(state) : action;
        
        // Prevent adding identical state to history
        if (JSON.stringify(newState) === JSON.stringify(state)) {
            return;
        }

        const newHistory = history.slice(0, currentIndex + 1);
        newHistory.push(newState);
        setHistory(newHistory);
        setCurrentIndex(newHistory.length - 1);
    }, [history, currentIndex, state]);

    const undo = useCallback(() => {
        if (canUndo) {
            setCurrentIndex(prevIndex => prevIndex - 1);
        }
    }, [canUndo]);

    const redo = useCallback(() => {
        if (canRedo) {
            // FIX: Corrected redo logic to increment the index instead of decrementing.
            setCurrentIndex(prevIndex => prevIndex + 1);
        }
    }, [canRedo]);
    
    return { state, setState, undo, redo, canUndo, canRedo };
};


// Custom hook for debouncing a value
const useDebounce = <T,>(value: T, delay: number): T => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);
    return debouncedValue;
};


const Header: React.FC<{ 
    onDownload: () => void; 
    isDownloading: boolean; 
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
}> = ({ onDownload, isDownloading, onUndo, onRedo, canUndo, canRedo }) => (
    <header className="bg-white shadow-md w-full p-4 flex justify-between items-center z-10 shrink-0">
        <div className="flex items-center gap-4">
             <div className="flex items-center">
                <img src="https://mycv.ng/images/fav.png" alt="MyCV.ng Logo" className="w-8 h-8 mr-3" />
                <h1 className="text-xl md:text-2xl font-bold text-slate-800">MyCV<span className="text-brand-blue">.ng</span></h1>
            </div>
             <div className="flex items-center gap-1 border-l pl-2 md:border-r md:pr-4 md:mr-2">
                <button onClick={onUndo} disabled={!canUndo} className="p-2 rounded-md text-slate-600 disabled:text-slate-300 hover:bg-slate-100 disabled:hover:bg-transparent transition-colors" aria-label="Undo">
                    <UndoIcon className="w-5 h-5" />
                </button>
                <button onClick={onRedo} disabled={!canRedo} className="p-2 rounded-md text-slate-600 disabled:text-slate-300 hover:bg-slate-100 disabled:hover:bg-transparent transition-colors" aria-label="Redo">
                    <RedoIcon className="w-5 h-5" />
                </button>
            </div>
        </div>
        <button
            onClick={onDownload}
            disabled={isDownloading}
            className="flex items-center gap-2 px-4 py-2 bg-brand-green text-white font-semibold rounded-md hover:bg-green-700 transition-colors disabled:bg-green-300"
        >
            {isDownloading ? <SpinnerIcon className="w-5 h-5" /> : <DownloadIcon className="w-5 h-5"/>}
            <span className="hidden sm:inline">{isDownloading ? 'Downloading...' : 'Download PDF'}</span>
        </button>
    </header>
);

interface DesignPanelProps {
  currentTemplate: Template;
  setTemplate: (t: Template) => void;
  design: CVData['design'];
  onDesignChange: (key: keyof CVData['design'], value: string) => void;
}

const DesignPanel: React.FC<DesignPanelProps> = ({ currentTemplate, setTemplate, design, onDesignChange }) => {
  const templates: { id: Template, name: string, imgSrc: string }[] = [
    { id: 'modern', name: 'Modern', imgSrc: 'https://storage.googleapis.com/aistudio-hosting/templates/modern_cv_template_thumb.png' },
    { id: 'classic', name: 'Classic', imgSrc: 'https://storage.googleapis.com/aistudio-hosting/templates/classic_cv_template_thumb.png' }
  ];

  return (
    <div className="p-4 space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-600 mb-2">Template</h3>
        <div className="grid grid-cols-2 gap-3">
          {templates.map(t => (
            <button key={t.id} onClick={() => setTemplate(t.id)} className={`border-2 rounded-lg overflow-hidden transition-colors ${currentTemplate === t.id ? 'border-brand-blue' : 'border-transparent hover:border-slate-300'}`}>
              <img src={t.imgSrc} alt={`${t.name} template`} className="w-full h-auto object-cover" />
              <span className="block text-xs font-medium py-1">{t.name}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-600 mb-2">Colors</h3>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="block text-xs text-slate-500 mb-1">Primary</label>
            <input type="color" value={design.primaryColor} onChange={e => onDesignChange('primaryColor', e.target.value)} className="w-full h-8 rounded border-slate-300" />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-slate-500 mb-1">Accent</label>
            <input type="color" value={design.accentColor} onChange={e => onDesignChange('accentColor', e.target.value)} className="w-full h-8 rounded border-slate-300" />
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const { 
    state: cvData, 
    setState: setCvData, 
    undo, 
    redo, 
    canUndo, 
    canRedo 
  } = useHistory<CVData>(() => {
    try {
      const savedData = localStorage.getItem('cvData');
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        // Deep merge to ensure all properties from initialCVData are present
        return {
          ...initialCVData,
          ...parsedData,
          personalInfo: { ...initialCVData.personalInfo, ...parsedData.personalInfo },
          design: { ...initialCVData.design, ...parsedData.design },
        };
      }
    } catch (error) {
      console.error('Failed to parse CV data from localStorage', error);
    }
    return initialCVData;
  });

  const [template, setTemplate] = useState<Template>(() => {
    const savedTemplate = localStorage.getItem('cvTemplate');
    // Ensure the saved value is a valid template type
    return (savedTemplate === 'classic' || savedTemplate === 'modern') ? savedTemplate : 'modern';
  });
  
  const debouncedCvData = useDebounce(cvData, 500);

  // Effect to save CV data to localStorage
  useEffect(() => {
    localStorage.setItem('cvData', JSON.stringify(debouncedCvData));
  }, [debouncedCvData]);

  // Effect to save template to localStorage
  useEffect(() => {
    localStorage.setItem('cvTemplate', template);
  }, [template]);
  
  const [isDownloading, setIsDownloading] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [view, setView] = useState<'form' | 'design' | 'preview'>('form');

  const handleDesignChange = (key: keyof CVData['design'], value: string) => {
    setCvData(prev => ({ ...prev, design: { ...prev.design, [key]: value } }));
  };

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    const element = document.getElementById('cv-preview');
    if (!element) {
        console.error('Preview element not found');
        setIsDownloading(false);
        return;
    }

    const canvas = await html2canvas(element, { scale: 3, useCORS: true });
    // Use JPEG with high quality for smaller file size
    const imgData = canvas.toDataURL('image/jpeg', 0.95);

    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
    });

    pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
    pdf.save(`${cvData.personalInfo.fullName || 'CV'}_MyCV.ng.pdf`);
    setIsDownloading(false);
  };

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = error => reject(error);
    });


  const handleFileUpload = async (file: File) => {
    setIsParsing(true);
    try {
        const imageBase64 = await fileToBase64(file);
        const enhancedData = await parseAndEnhanceCV(imageBase64, file.type);
        
        // Merge AI data with existing data, giving priority to AI data
        setCvData(prev => ({
            ...prev,
            ...enhancedData,
            personalInfo: { ...prev.personalInfo, ...enhancedData.personalInfo },
            experience: enhancedData.experience?.map(e => ({ ...e, id: Date.now().toString() + Math.random() })) || prev.experience,
            education: enhancedData.education?.map(e => ({ ...e, id: Date.now().toString() + Math.random() })) || prev.education,
            skills: enhancedData.skills?.map(s => ({ ...s, id: Date.now().toString() + Math.random() })) || prev.skills,
        }));

    } catch (error) {
        alert(error instanceof Error ? error.message : "An unknown error occurred during parsing.");
    } finally {
        setIsParsing(false);
    }
  };


  return (
    <div className="flex flex-col h-screen font-sans">
      <Header
        onDownload={handleDownloadPDF}
        isDownloading={isDownloading}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />
      
      <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
        {/* Sidebar for Desktop / Editor View for Mobile */}
        <aside className={`w-full md:w-1/2 lg:w-2/5 h-full overflow-y-auto bg-slate-100 ${view === 'preview' ? 'hidden' : 'block'} md:block`}>
          <div className={`${view === 'form' ? 'block' : 'hidden'} md:block`}>
            <CVForm cvData={cvData} setCvData={setCvData} onFileUpload={handleFileUpload} isParsing={isParsing} />
          </div>
          <div className={`${view === 'design' ? 'block' : 'hidden'} md:block`}>
            <DesignPanel currentTemplate={template} setTemplate={setTemplate} design={cvData.design} onDesignChange={handleDesignChange} />
          </div>
          
          {/* Padding to prevent mobile nav from hiding content */}
          <div className="h-20 md:hidden"></div>
        </aside>

        {/* Preview Pane */}
        <main className={`flex-grow h-full p-2 md:p-8 bg-slate-200 justify-center items-start overflow-auto ${view === 'preview' ? 'flex' : 'hidden'} md:flex`}>
            <div className="w-full max-w-[800px] aspect-[1/1.414] mx-auto">
                <CVPreview cvData={cvData} template={template} />
            </div>
        </main>
      </div>
      
      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-20 flex justify-around">
        <button onClick={() => setView('form')} className={`flex-1 p-3 text-sm font-medium flex flex-col items-center gap-1 ${view === 'form' ? 'text-brand-blue' : 'text-slate-500'}`}>
          <DocumentIcon className="w-5 h-5" />
          Form
        </button>
        <button onClick={() => setView('design')} className={`flex-1 p-3 text-sm font-medium flex flex-col items-center gap-1 ${view === 'design' ? 'text-brand-blue' : 'text-slate-500'}`}>
          <PaletteIcon className="w-5 h-5" />
          Design
        </button>
        <button onClick={() => setView('preview')} className={`flex-1 p-3 text-sm font-medium flex flex-col items-center gap-1 ${view === 'preview' ? 'text-brand-blue' : 'text-slate-500'}`}>
          <EyeIcon className="w-5 h-5" />
          Preview
        </button>
      </nav>
    </div>
  );
};

export default App;