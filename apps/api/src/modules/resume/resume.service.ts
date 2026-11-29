import { GoogleGenAI } from "@google/genai";
// @ts-ignore
import { PDFParse } from "pdf-parse";
import { prisma } from "@portfolio/database";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";
import { logger } from "../../utils/logger";
import { ExtractedResumeData } from "./resume.types";

function parseSafeDate(value?: string | null, fallback: Date | null = new Date()): Date | null {
  if (!value || typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed || /^(present|current|now|ongoing|n\/a)$/i.test(trimmed)) {
    return fallback;
  }
  if (/^\d{4}$/.test(trimmed)) {
    return new Date(`${trimmed}-01-01T00:00:00.000Z`);
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return fallback;
  }
  return parsed;
}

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
You are an expert HR, Personal Branding, and Technical Resume Intelligence Parser.
Analyze the provided resume text carefully and extract ALL structured professional data AND tailored portfolio website copy into strict JSON format.
Fill every relevant field cleanly. If projects are not explicitly listed under a "Projects" header, infer up to 2-3 flagship initiatives from work highlights.

JSON schema to return:
{
  "profile": {
    "name": "Full Name",
    "headline": "Professional Title (e.g. Senior Full-Stack Software Architect)",
    "bio": "Compelling 2-3 sentence executive summary in first or third person",
    "email": "Email address or empty string",
    "phone": "Phone number or empty string",
    "location": "City, Country or Remote",
    "socialLinks": [
      { "platform": "GitHub | LinkedIn | Twitter | Portfolio", "url": "https://..." }
    ]
  },
  "website": {
    "brandName": "Short portfolio brand name derived from candidate name (e.g. Alex Morgan)",
    "availabilityText": "Punchy availability status (e.g. Open to Senior Full-Stack & Cloud Architecture Roles)",
    "heroHeadline": "Compelling 6-10 word portfolio hero headline tailored to candidate strengths",
    "heroSubtitle": "2-sentence hero value proposition highlighting core stack, impact, and years of experience",
    "seoTitle": "Candidate Name — Primary Role Portfolio",
    "seoDescription": "Concise 1-sentence SEO meta description of candidate portfolio",
    "recommendedThemeId": "indigo-clean | emerald-mint | amber-editorial | rose-modern | midnight-cyber | obsidian-gold",
    "metrics": [
      { "value": "e.g. 5+", "label": "Years Experience" },
      { "value": "e.g. 12+", "label": "Technologies" },
      { "value": "e.g. 4+", "label": "Key Projects" },
      { "value": "e.g. 3", "label": "Organizations" }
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
  "achievements": [
    {
      "title": "Award, hackathon, publication, or key recognition",
      "description": "1-2 sentence summary of achievement and impact",
      "date": "YYYY-MM-DD or empty",
      "proofUrl": "Link if mentioned or empty"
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

    const candidateModels = [
      "gemini-3.1-flash-lite",
      "gemini-3.5-flash",
      "gemini-3.8-flash",
      "gemini-2.5-flash"
    ];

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
            maxOutputTokens: 4096,
            thinkingConfig: {
              thinkingBudget: 0
            }
          }
        });

        const responseText = response.text || "";
        const cleaned = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        const parsed: ExtractedResumeData = JSON.parse(cleaned);

        logger.info(`[Gemini AI]: Resume extraction completed using ${modelName}!`);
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

  static async applyToDatabase(data: ExtractedResumeData, targetUserId: string) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: targetUserId } });
      if (!user) {
        throw new ApiError(HttpStatus.NOT_FOUND, "Authenticated user not found in database.");
      }

      if (data.replaceExisting) {
        await Promise.all([
          tx.skill.deleteMany({ where: { userId: user.id } }),
          tx.experience.deleteMany({ where: { userId: user.id } }),
          tx.education.deleteMany({ where: { userId: user.id } }),
          tx.certification.deleteMany({ where: { userId: user.id } }),
          tx.achievement.deleteMany({ where: { userId: user.id } }),
          tx.project.deleteMany({ where: { userId: user.id } })
        ]);
      }

      let profileResult = null;
      let skillsCount = 0;
      let experienceCount = 0;
      let educationCount = 0;
      let certsCount = 0;
      let achievementsCount = 0;
      let projectsCount = 0;

      if (data.profile) {
        const cleanLinks = (data.profile.socialLinks || []).filter((s) => s.platform && s.url);

        profileResult = await tx.profile.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            headline: data.profile.headline || "Senior Full-Stack Engineer",
            bio: data.profile.bio || "Experienced software architect and engineer.",
            location: data.profile.location || null,
            phone: data.profile.phone || null,
            socialLinks: {
              create: cleanLinks.map((s, idx) => ({
                platform: s.platform,
                url: s.url,
                order: idx
              }))
            }
          },
          update: {
            headline: data.profile.headline || undefined,
            bio: data.profile.bio || undefined,
            location: data.profile.location || null,
            phone: data.profile.phone || null
          }
        });

        if (cleanLinks.length > 0 && profileResult) {
          await tx.socialLink.deleteMany({ where: { profileId: profileResult.id } });
          await tx.socialLink.createMany({
            data: cleanLinks.map((s, idx) => ({
              profileId: profileResult!.id,
              platform: s.platform,
              url: s.url,
              order: idx
            }))
          });
        }

        if (data.profile.name) {
          await tx.user.update({
            where: { id: user.id },
            data: { name: data.profile.name }
          });
        }
      }

      if (data.skills && data.skills.length > 0) {
        for (let i = 0; i < data.skills.length; i++) {
          const s = data.skills[i];
          if (!s.name) continue;
          const validCat = ["FRONTEND", "BACKEND", "DEVOPS", "DATABASE", "TOOLS"].includes(s.category)
            ? (s.category as any)
            : "BACKEND";

          await tx.skill.create({
            data: {
              userId: user.id,
              name: s.name,
              category: validCat,
              proficiency: Math.min(100, Math.max(10, Number(s.proficiency) || 85)),
              order: i
            }
          });
          skillsCount++;
        }
      }

      if (data.experience && data.experience.length > 0) {
        for (let i = 0; i < data.experience.length; i++) {
          const exp = data.experience[i];
          if (!exp.role || !exp.company) continue;
          const startDate = parseSafeDate(exp.startDate, new Date())!;
          const endDate = exp.current ? null : parseSafeDate(exp.endDate, null);

          await tx.experience.create({
            data: {
              userId: user.id,
              role: exp.role,
              company: exp.company,
              location: exp.location || null,
              startDate,
              endDate,
              current: exp.current ?? endDate === null,
              highlights: Array.isArray(exp.highlights) ? exp.highlights : [],
              order: i
            }
          });
          experienceCount++;
        }
      }

      if (data.education && data.education.length > 0) {
        for (let i = 0; i < data.education.length; i++) {
          const edu = data.education[i];
          if (!edu.institution || !edu.degree) continue;
          const startDate = parseSafeDate(edu.startDate, new Date())!;
          const endDate = parseSafeDate(edu.endDate, null);

          await tx.education.create({
            data: {
              userId: user.id,
              institution: edu.institution,
              degree: edu.degree,
              field: edu.field || "Computer Science",
              startDate,
              endDate,
              grade: edu.grade || null,
              order: i
            }
          });
          educationCount++;
        }
      }

      if (data.certifications && data.certifications.length > 0) {
        for (const c of data.certifications) {
          if (!c.title || !c.issuer) continue;
          await tx.certification.create({
            data: {
              userId: user.id,
              title: c.title,
              issuer: c.issuer,
              issueDate: parseSafeDate(c.issueDate, new Date())!,
              credentialId: c.credentialId || null,
              url: c.url || null
            }
          });
          certsCount++;
        }
      }

      if (data.achievements && data.achievements.length > 0) {
        for (const a of data.achievements) {
          if (!a.title) continue;
          await tx.achievement.create({
            data: {
              userId: user.id,
              title: a.title,
              description: a.description || a.title,
              date: parseSafeDate(a.date, new Date())!,
              proofUrl: a.proofUrl || null
            }
          });
          achievementsCount++;
        }
      }

      if (data.projects && data.projects.length > 0) {
        for (let i = 0; i < data.projects.length; i++) {
          const p = data.projects[i];
          if (!p.title) continue;
          const baseSlug = (p.slug || p.title)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, "") || `project-${i + 1}`;

          const existing = await tx.project.findFirst({ where: { userId: user.id, slug: baseSlug } });
          const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}-${i}` : baseSlug;

          await tx.project.create({
            data: {
              userId: user.id,
              title: p.title,
              slug: finalSlug,
              tagline: p.tagline || p.title,
              description: p.description || p.tagline || p.title,
              thumbnailUrl:
                p.thumbnailUrl ||
                "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop",
              techStack: Array.isArray(p.techStack) && p.techStack.length > 0 ? p.techStack : ["TypeScript"],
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
        achievementsAdded: achievementsCount,
        projectsAdded: projectsCount
      };
    });
  }
}
