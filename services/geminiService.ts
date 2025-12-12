
import { GoogleGenAI, Type } from "@google/genai";
import { ResumeData, Experience, JobDescriptionAnalysis, AIRecommendation, ChatMessage, TailoredResumeAnalysis, JobSearchCriteria, JobPosting } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to sanitize JSON string if Markdown code blocks are present
const cleanJson = (text: string) => {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

export const parseResume = async (input: string, isFile: boolean = false, mimeType: string = 'text/plain'): Promise<Partial<ResumeData>> => {
  try {
    const parts = [];
    
    const promptText = `Extract resume data from the provided content into a structured JSON format. 
      If data is missing, leave fields empty.
      Ensure 'experience', 'education', 'skills', and 'projects' are arrays.
      IMPORTANT: For 'experience' and 'projects', extract the 'description' as an array of distinct strings (one for each bullet point or responsibility).`;

    if (isFile) {
       parts.push({ text: promptText });
       parts.push({
         inlineData: {
           mimeType: mimeType,
           data: input // base64 string
         }
       });
    } else {
       parts.push({ text: `${promptText}\n\nText Content:\n${input}` });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fullName: { type: Type.STRING },
            email: { type: Type.STRING },
            phone: { type: Type.STRING },
            linkedin: { type: Type.STRING },
            location: { type: Type.STRING },
            summary: { type: Type.STRING },
            skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING },
                  company: { type: Type.STRING },
                  startDate: { type: Type.STRING },
                  endDate: { type: Type.STRING },
                  description: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "List of individual responsibilities or achievements." 
                  },
                  isCurrent: { type: Type.BOOLEAN }
                }
              }
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "List of project details."
                  }
                }
              }
            },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  degree: { type: Type.STRING },
                  institution: { type: Type.STRING },
                  year: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
        const parsed = JSON.parse(response.text);
        
        // Post-process descriptions: Convert arrays to newline-separated strings with bullets
        if (parsed.experience && Array.isArray(parsed.experience)) {
            parsed.experience = parsed.experience.map((exp: any) => ({
                ...exp,
                description: Array.isArray(exp.description) 
                    ? exp.description.map((line: string) => line.trim().startsWith('•') ? line.trim() : `• ${line.trim()}`).join('\n')
                    : exp.description
            }));
        }

        if (parsed.projects && Array.isArray(parsed.projects)) {
            parsed.projects = parsed.projects.map((proj: any) => ({
                ...proj,
                description: Array.isArray(proj.description) 
                    ? proj.description.map((line: string) => line.trim().startsWith('•') ? line.trim() : `• ${line.trim()}`).join('\n')
                    : proj.description
            }));
        }

        return parsed as Partial<ResumeData>;
    }
    return {};
  } catch (error) {
    console.error("Error parsing resume:", error);
    return {};
  }
};

export const tailorResume = async (resume: ResumeData, jobDescription: string): Promise<TailoredResumeAnalysis> => {
  try {
    const resumeStr = JSON.stringify(resume);
    const prompt = `
      Act as an expert Resume Strategist.
      I have a current RESUME and a target JOB DESCRIPTION.
      
      Your goal is to tailor the resume to perfectly match the job description.
      
      1. Analyze the match score (0-100).
      2. Rewrite the 'Summary' to pitch the candidate specifically for this job.
      3. For the Work Experience entries, identify which ones are relevant. Rewrite the bullet points (description) for those specific roles to highlight skills found in the Job Description. 
         - Use the exact IDs provided in the resume JSON so I can map them back.
         - Do NOT invent experiences, but rephrase existing ones to use the job's keywords.
         - Return the new description as a single string with newline-separated bullet points (•).
      4. Compare the RESUME's 'skills' array against the JOB DESCRIPTION. Identify high-value technical or soft skills that are required by the job but missing from the resume. 
         - List them as 'missingKeywords'. 
         - Ensure these are specific, addable skills (e.g. "Python", "Agile", "Stakeholder Management").

      RESUME: ${resumeStr}
      JOB DESCRIPTION: ${jobDescription}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { type: Type.INTEGER },
            summarySuggestion: { type: Type.STRING },
            summaryReasoning: { type: Type.STRING },
            missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            experienceImprovements: {
              type: Type.ARRAY,
              items: {
                 type: Type.OBJECT,
                 properties: {
                    id: { type: Type.STRING, description: "The exact ID of the experience entry from the input." },
                    originalRole: { type: Type.STRING },
                    tailoredDescription: { type: Type.STRING, description: "The rewritten bullet points." },
                    reasoning: { type: Type.STRING, description: "Why this rewrite is better for this job." }
                 }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as TailoredResumeAnalysis;
    }
    throw new Error("No response generated");

  } catch (error) {
    console.error("Error tailoring resume:", error);
     return {
        matchScore: 0,
        summarySuggestion: "",
        summaryReasoning: "Error analyzing.",
        experienceImprovements: [],
        missingKeywords: []
     };
  }
};

export const improveDescription = async (role: string, company: string, currentText: string): Promise<string> => {
    const prompt = `
      You are an expert Resume Editor. Rewrite the following resume work description for the role of "${role}" at "${company}".
      
      RULES:
      1. Format as a clean list of bullet points (•).
      2. Use strong action verbs (Spearheaded, Optimized, Engineered).
      3. CRITICAL: Do NOT invent numbers, percentages, or metrics that are not in the source text. Only use stats if the user provided them.
      4. If the text is vague, make it sound professional and results-oriented based on standard duties for this role.
      5. Keep it succinct and ATS-friendly.
      6. Return ONLY the bullet points, separated by newlines. Do not include introductory text.
      
      Current Text: "${currentText}"
      
      Return ONLY the raw string of bullet points.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text?.trim() || currentText;
    } catch (e) {
        console.error(e);
        return currentText;
    }
};

export const getExperienceSuggestions = async (role: string, company: string): Promise<string[]> => {
  try {
    const prompt = `
      For the role of "${role}" at "${company}", provide 4 distinct, professional bullet points (without the bullet symbol) describing key responsibilities and achievements typical for this role.
      
      Examples:
      - "Led cross-functional teams to deliver projects on time and under budget"
      - "Developed and implemented strategic sales plans to expand customer base"
      
      Do NOT just list keywords. Write full, impactful sentences.
      Return ONLY a JSON array of strings.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text) as string[];
    }
    return [];
  } catch (error) {
    console.error("Error getting suggestions:", error);
    return [];
  }
};

export const getProjectSuggestionsFromRole = async (role: string, company: string, skills: string[] = [], jobDescription: string = ''): Promise<{name: string, description: string}[]> => {
  try {
    const skillsContext = skills.length > 0 ? `\nThe candidate has the following skills: ${skills.join(', ')}.` : '';
    const jobContext = jobDescription ? `\n\nTARGET JOB DESCRIPTION:\n${jobDescription}\n\nINSTRUCTION: Suggest projects that bridge the user's current role and the target job requirements. The goal is to show they are capable of the target job.` : '';
    
    const prompt = `
      You are a career expert helping a user build their resume.
      The user works as a "${role}" at "${company}".${skillsContext}${jobContext}

      Suggest 3 specific, relevant professional projects they likely worked on.
      
      CRITICAL FORMATTING:
      - 'name': Keep it SHORT. Max 5-7 words. It must be a Title. (e.g. "Cloud Infrastructure Migration", "Sales Pipeline Optimization").
      - 'description': 2-3 detailed, punchy bullet points starting with action verbs. Do NOT put the description in the name field.
      
      Return a JSON array of objects with 'name' and 'description'.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { 
              type: Type.OBJECT,
              properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING }
              }
          }
        }
      }
    });

    if (response.text) {
        const parsed = JSON.parse(response.text);
        // Post-process to ensure bullets
        return parsed.map((p: any) => ({
            name: p.name,
            description: p.description && !p.description.includes('•') 
                ? `• ${p.description.replace(/\n/g, '\n• ')}`
                : p.description
        }));
    }
    return [];
  } catch (error) {
    console.error("Error getting project suggestions:", error);
    return [];
  }
};

export const getProjectDescriptionSuggestions = async (projectName: string, role: string, skills: string[] = []): Promise<string[]> => {
  try {
    const skillsContext = skills.length > 0 ? `\nThe candidate has the following skills: ${skills.join(', ')}.` : '';
    const roleContext = role ? `The user is a "${role}".` : 'The user is a professional.';
    
    const prompt = `
      You are a career expert.
      ${roleContext}
      ${skillsContext}
      
      The user has added a project named: "${projectName}".
      
      Suggest 3 distinct, professional bullet points (without the bullet symbol) describing potential contributions, technologies used, or achievements for this specific project.
      Ensure the suggestions are relevant to the project name and the user's background.
      
      Return ONLY a JSON array of strings.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text) as string[];
    }
    return [];
  } catch (error) {
    console.error("Error getting project description suggestions:", error);
    return [];
  }
};

export const getSkillSuggestions = async (role: string, existingSkills: string[]): Promise<string[]> => {
    try {
      const prompt = `
        For a professional "${role}", list 8 highly sought-after hard and soft skills.
        Exclude these skills if they are already present: ${existingSkills.join(', ')}.
        
        Return ONLY a JSON array of strings.
      `;
  
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      });
  
      if (response.text) {
          return JSON.parse(response.text) as string[];
      }
      return [];
    } catch (error) {
      console.error("Error getting skill suggestions:", error);
      return [];
    }
  };

export const findJobs = async (criteria: JobSearchCriteria): Promise<JobPosting[]> => {
  try {
    const { title, location, keywords, type, salaryRange, experienceLevel } = criteria;
    const typeStr = type !== 'any' ? type : '';
    const expStr = experienceLevel ? `${experienceLevel} level` : '';
    const kwStr = keywords.length > 0 ? `keywords: ${keywords.join(', ')}` : '';
    const salStr = salaryRange ? `salary around ${salaryRange}` : '';
    
    const query = `Find recently posted ${expStr} ${typeStr} ${title} jobs in ${location} ${kwStr} ${salStr}.`;

    const prompt = `
      You are a helpful job search assistant. 
      Query: "${query}"
      
      Search for REAL, active job listings matching this query using Google Search.
      Identify at least 5 relevant listings.

      CRITICAL: You must format your response as a strict sequence of blocks so I can parse it.
      Do not output standard markdown text or a list. Output exactly this format for each job:

      JOB_START
      TITLE: [Job Title]
      COMPANY: [Company Name]
      LOCATION: [Job Location]
      TYPE: [Remote/Hybrid/On-site]
      SALARY: [Salary range or "Competitive" if not found]
      LINK: [Direct Apply URL or Company Careers Page found in search]
      SUMMARY: [A brief 1-sentence summary of the role]
      JOB_END

      If you find Google Search results, map them to this format.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }] // Use Grounding
      }
    });

    const text = response.text || '';
    
    // Parse the text blocks
    const jobs: JobPosting[] = [];
    const blocks = text.split('JOB_START');
    
    for (const block of blocks) {
      if (!block.includes('JOB_END')) continue;
      
      const getValue = (key: string) => {
        const match = block.match(new RegExp(`${key}:\\s*(.*?)(?=\\n|JOB_END)`, 'i'));
        return match ? match[1].trim() : '';
      };

      const title = getValue('TITLE');
      if (title) {
        jobs.push({
          id: Math.random().toString(),
          title,
          company: getValue('COMPANY'),
          location: getValue('LOCATION'),
          type: getValue('TYPE'),
          salary: getValue('SALARY'),
          link: getValue('LINK'),
          summary: getValue('SUMMARY')
        });
      }
    }

    return jobs;

  } catch (error) {
    console.error("Error finding jobs:", error);
    return [];
  }
};
