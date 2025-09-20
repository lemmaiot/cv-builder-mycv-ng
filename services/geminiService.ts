import { GoogleGenAI, Type } from "@google/genai";
import type { CVData, WorkExperience } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAISummary = async (cvData: CVData): Promise<string> => {
  const prompt = `
    Based on the following career details, write a compelling and professional summary for a CV targeting the Nigerian job market. 
    The summary should be concise (3-4 sentences), impactful, and tailored to the role of a ${cvData.personalInfo.professionalTitle}.
    Highlight key skills and years of experience.

    Professional Title: ${cvData.personalInfo.professionalTitle}
    Experience: 
    ${cvData.experience.map(exp => `- ${exp.jobTitle} at ${exp.company}: ${exp.responsibilities.substring(0, 100)}...`).join('\n')}
    Skills: ${cvData.skills.map(skill => skill.name).join(', ')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error generating AI summary:", error);
    return "Error: Could not generate summary.";
  }
};

export const enhanceExperience = async (experience: WorkExperience): Promise<string> => {
  const prompt = `
    Rewrite and enhance the following job responsibilities for a CV, making them sound more professional and achievement-oriented for the Nigerian job market. 
    Use strong action verbs and focus on quantifiable results where possible. Convert bullet points or paragraphs into a polished list of accomplishments.

    Job Title: ${experience.jobTitle}
    Company: ${experience.company}
    Original Responsibilities:
    "${experience.responsibilities}"

    Return the enhanced responsibilities as a bulleted list (using '- ' for each bullet).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error enhancing experience:", error);
    return "Error: Could not enhance responsibilities.";
  }
};

const cvSchema = {
  type: Type.OBJECT,
  properties: {
    personalInfo: {
      type: Type.OBJECT,
      properties: {
        fullName: { type: Type.STRING },
        professionalTitle: { type: Type.STRING },
        email: { type: Type.STRING },
        phone: { type: Type.STRING },
        address: { type: Type.STRING },
        linkedin: { type: Type.STRING },
      },
    },
    summary: {
      type: Type.STRING,
      description: 'An enhanced, professional summary based on the CV content, tailored for the Nigerian job market.',
    },
    experience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          jobTitle: { type: Type.STRING },
          company: { type: Type.STRING },
          location: { type: Type.STRING },
          startDate: { type: Type.STRING, description: "Format as YYYY-MM if possible, otherwise keep original text." },
          endDate: { type: Type.STRING, description: "Format as YYYY-MM if possible, or 'Present'. Otherwise keep original text." },
          responsibilities: {
            type: Type.STRING,
            description: 'A bulleted list of achievement-oriented responsibilities, rewritten for impact using strong action verbs.',
          },
        },
      },
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          institution: { type: Type.STRING },
          degree: { type: Type.STRING },
          fieldOfStudy: { type: Type.STRING },
          gradYear: { type: Type.STRING },
        },
      },
    },
    skills: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { name: { type: Type.STRING } },
      },
    },
  },
};


export const parseAndEnhanceCV = async (imageBase64: string, mimeType: string): Promise<Partial<CVData>> => {
    const prompt = `
    You are an expert CV parser and career coach for the Nigerian job market. Analyze the provided image of a CV.
    1. Extract all information (personal details, summary, work experience, education, skills).
    2. While extracting, rewrite the summary and work experience responsibilities to be more professional, concise, and ATS-friendly, using strong action verbs and focusing on achievements.
    3. Structure the final, enhanced information into the provided JSON schema. Ensure all fields are filled accurately from the source image.
    `;

    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: mimeType,
      },
    };

    const textPart = { text: prompt };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: 'application/json',
                responseSchema: cvSchema,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);
        
        // Ensure nested objects exist
        if (!parsedData.personalInfo) parsedData.personalInfo = {};
        if (!parsedData.experience) parsedData.experience = [];
        if (!parsedData.education) parsedData.education = [];
        if (!parsedData.skills) parsedData.skills = [];

        return parsedData;

    } catch (error) {
        console.error("Error parsing CV with AI:", error);
        throw new Error("The AI could not understand the document. Please try with a clearer image.");
    }
};