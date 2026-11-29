import { GoogleGenAI } from "@google/genai";
// @ts-ignore
import { PDFParse } from "pdf-parse";
import { prisma } from "@portfolio/database";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";
import { logger } from "../../utils/logger";
import { ExtractedResumeData } from "./resume.types";

export class ResumeService {
  private static getClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "your-gemini-api-key-here" || apiKey.trim() === "") {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        "GEMINI_API_KEY is not configured in .env. Please provide a valid Gemini API key from https://aistudio.google.com to enable AI resume parsing."
      );
    }
    return new GoogleGenAI({ apiKey });
  }

  static async extractWithGemini(
    fileBuffer?: Buffer,
    mimeType?: string,
    rawText?: string
  ): Promise<ExtractedResumeData> {
    const ai = this.getClient();

    let extractedText = rawText ? rawText.trim() : "";

    // 1. Local PDF text extraction (Bypasses slow vision encoding)
    if (fileBuffer) {
      const isPdf =
        mimeType === "application/pdf" ||
        (fileBuffer.length > 4 && fileBuffer.slice(0, 4).toString() === "%PDF");

      if (isPdf) {
        try {
          logger.info("[ResumeService]: Extracting plain text from PDF locally...");
          const parser = new PDFParse({ data: fileBuffer });
          const pdfResult = await parser.getText();
          extractedText = typeof pdfResult === "string" ? pdfResult : (pdfResult?.text || "");
          await parser.destroy?.();
          logger.info(`[ResumeService]: Extracted ${extractedText.length} characters of clean text from PDF in memory.`);
        } catch (pdfErr: any) {
          logger.warn(`[ResumeService]: Local PDF extraction note: ${pdfErr?.message}. Falling back to raw text.`);
        }
      } else {
        extractedText = fileBuffer.toString("utf-8");
      }
    }

    if (!extractedText || extractedText.length < 20) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        "Could not extract readable text from the uploaded resume. Please ensure the document is not an image-only scan or paste raw text."
      );
    }

    const prompt = `
You are an expert HR and Technical Resume Intelligence Parser.
Analyze the provided resume text carefully and extract structured professional data into strict JSON format.
Keep summaries punchy, accurate, and concise to maximize efficiency.

JSON schema to return:
{
  "profile": {
    "name": "Full Name",
    "headline": "Professional Title (e.g. Senior Full-Stack Software Architect)",
    "bio": "Compelling 2-3 sentence executive summary",
    "email": "Email address",
    "phone": "Phone number or empty string",
    "location": "City, Country or Remote",
    "socialLinks": [
      { "platform": "GitHub | LinkedIn | Twitter | Portfolio", "url": "https://..." }
    ]
  },
  "skills": [
    {
      "name": "Skill name (e.g. TypeScript, React, Docker)",
      "category": "FRONTEND" | "BACKEND" | "DEVOPS" | "DATABASE" | "TOOLS",
      "proficiency": 70-100 integer estimate
    }
  ],
  "experience": [
    {
      "role": "Job Title",
      "company": "Company Name",
      "location": "Location or Remote",
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD or null if current",
      "current": boolean,
      "highlights": ["Top technical achievements (1-2 sentences each)"]
    }
  ],
  "education": [
    {
      "institution": "University / College",
      "degree": "Degree (e.g. Bachelor of Science)",
      "field": "Computer Science / Engineering",
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD or null",
      "grade": "GPA or empty"
    }
  ],
  "certifications": [
    {
      "title": "Certification name",
      "issuer": "Issuing organization (AWS, Google, etc.)",
      "issueDate": "YYYY-MM-DD or empty",
      "credentialId": "ID or empty",
      "url": "Verification link or empty"
    }
  ],
  "projects": [
    {
      "title": "Project Title",
      "slug": "url-friendly-slug",
      "tagline": "Brief 1-sentence description",
      "description": "2-3 sentence architecture & tech overview",
      "techStack": ["Tech1", "Tech2"],
      "thumbnailUrl": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop",
      "liveUrl": "Live URL if mentioned or empty",
      "githubUrl": "Repo link if mentioned or empty",
      "featured": true
    }
  ]
}

Return ONLY the raw JSON object. Do not wrap in markdown or backticks.
`;

    // Preferred fast low-latency models with fallback
    const candidateModels = ["gemini-3.1-flash-lite", "gemini-3.5-flash", "gemini-3.8-flash"];

    for (const modelName of candidateModels) {
      try {
        logger.info(`[Gemini AI]: Attempting extraction using model: ${modelName}...`);

        const response = await ai.models.generateContent({
          model: modelName,
          contents: [
            `Resume Text Content:\n${extractedText}`,
            prompt
          ],
          config: {
            responseMimeType: "application/json",
            temperature: 0.1,
            maxOutputTokens: 2500,
            thinkingConfig: {
              thinkingBudget: 0
            }
          }
        });

        const responseText = response.text || "";
        const cleaned = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        const parsed: ExtractedResumeData = JSON.parse(cleaned);

        logger.info(`[Gemini AI]: Resume extraction completed in record time using ${modelName}!`);
        return parsed;
      } catch (err: any) {
        logger.warn(`[Gemini AI]: Model ${modelName} encountered: ${err.message || err}. Trying next candidate...`);
        if (modelName === candidateModels[candidateModels.length - 1]) {
          logger.error("[Gemini AI]: All candidate models failed:", err);
          if (err instanceof ApiError) throw err;
          throw new ApiError(
            HttpStatus.INTERNAL_SERVER_ERROR,
            `Gemini AI processing error: ${err.message || "Unable to parse resume"}`
          );
        }
      }
    }

    throw new ApiError(HttpStatus.INTERNAL_SERVER_ERROR, "No Gemini model could process the request.");
  }

  static async applyToDatabase(data: ExtractedResumeData) {
    return prisma.$transaction(async (tx) => {
      // 1. Find or create SUPER_ADMIN user
      const user = await tx.user.findFirst({ where: { role: "SUPER_ADMIN" } });
      if (!user) {
        throw new ApiError(HttpStatus.NOT_FOUND, "SUPER_ADMIN user not found in database.");
      }

      let profileResult = null;
      let skillsCount = 0;
      let experienceCount = 0;
      let educationCount = 0;
      let certsCount = 0;
      let projectsCount = 0;

      // 2. Upsert Profile
      if (data.profile) {
        profileResult = await tx.profile.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            headline: data.profile.headline || "Senior Full-Stack Engineer",
            bio: data.profile.bio || "Experienced software architect and engineer.",
            location: data.profile.location || null,
            phone: data.profile.phone || null,
            socialLinks: {
              create: (data.profile.socialLinks || []).map((s, idx) => ({
                platform: s.platform,
                url: s.url,
                order: idx
              }))
            }
          },
          update: {
            headline: data.profile.headline || undefined,
            bio: data.profile.bio || undefined,
            location: data.profile.location || undefined,
            phone: data.profile.phone || undefined
          }
        });

        // Also update User name if provided
        if (data.profile.name) {
          await tx.user.update({
            where: { id: user.id },
            data: { name: data.profile.name }
          });
        }
      }

      // 3. Insert Skills
      if (data.skills && data.skills.length > 0) {
        for (let i = 0; i < data.skills.length; i++) {
          const s = data.skills[i];
          const validCat = ["FRONTEND", "BACKEND", "DEVOPS", "DATABASE", "TOOLS"].includes(s.category)
            ? (s.category as any)
            : "BACKEND";

          await tx.skill.create({
            data: {
              name: s.name,
              category: validCat,
              proficiency: s.proficiency || 85,
              order: i
            }
          });
          skillsCount++;
        }
      }

      // 4. Insert Experience
      if (data.experience && data.experience.length > 0) {
        for (let i = 0; i < data.experience.length; i++) {
          const exp = data.experience[i];
          const startDate = exp.startDate ? new Date(exp.startDate) : new Date();
          const endDate = exp.endDate ? new Date(exp.endDate) : null;

          await tx.experience.create({
            data: {
              role: exp.role,
              company: exp.company,
              location: exp.location || null,
              startDate,
              endDate,
              current: exp.current ?? (endDate === null),
              highlights: exp.highlights || [],
              order: i
            }
          });
          experienceCount++;
        }
      }

      // 5. Insert Education
      if (data.education && data.education.length > 0) {
        for (let i = 0; i < data.education.length; i++) {
          const edu = data.education[i];
          const startDate = edu.startDate ? new Date(edu.startDate) : new Date();
          const endDate = edu.endDate ? new Date(edu.endDate) : null;

          await tx.education.create({
            data: {
              institution: edu.institution,
              degree: edu.degree,
              field: edu.field,
              startDate,
              endDate,
              grade: edu.grade || null,
              order: i
            }
          });
          educationCount++;
        }
      }

      // 6. Insert Certifications
      if (data.certifications && data.certifications.length > 0) {
        for (const c of data.certifications) {
          await tx.certification.create({
            data: {
              title: c.title,
              issuer: c.issuer,
              issueDate: c.issueDate ? new Date(c.issueDate) : new Date(),
              credentialId: c.credentialId || null,
              url: c.url || null
            }
          });
          certsCount++;
        }
      }

      // 7. Insert Projects
      if (data.projects && data.projects.length > 0) {
        for (let i = 0; i < data.projects.length; i++) {
          const p = data.projects[i];
          const slug = (p.slug || p.title)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, "");

          const existing = await tx.project.findUnique({ where: { slug } });
          const finalSlug = existing ? `${slug}-${Date.now().toString().slice(-4)}` : slug;

          await tx.project.create({
            data: {
              title: p.title,
              slug: finalSlug,
              tagline: p.tagline || p.title,
              description: p.description || p.tagline,
              thumbnailUrl:
                p.thumbnailUrl ||
                "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop",
              techStack: p.techStack || ["TypeScript"],
              liveUrl: p.liveUrl || null,
              githubUrl: p.githubUrl || null,
              featured: p.featured ?? true,
              order: i
            }
          });
          projectsCount++;
        }
      }

      return {
        profileUpdated: !!profileResult,
        skillsAdded: skillsCount,
        experienceAdded: experienceCount,
        educationAdded: educationCount,
        certificationsAdded: certsCount,
        projectsAdded: projectsCount
      };
    });
  }
}
