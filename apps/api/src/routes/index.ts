import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes";
import projectRoutes from "../modules/projects/projects.routes";
import skillRoutes from "../modules/skills/skills.routes";
import experienceRoutes from "../modules/experience/experience.routes";
import educationRoutes from "../modules/education/education.routes";
import certificationRoutes from "../modules/certifications/certifications.routes";
import achievementRoutes from "../modules/achievements/achievements.routes";
import testimonialRoutes from "../modules/testimonials/testimonials.routes";
import socialRoutes from "../modules/social-links/social-links.routes";
import contactRoutes from "../modules/contact/contact.routes";
import profileRoutes from "../modules/profile/profile.routes";
import resumeRoutes from "../modules/resume/resume.routes";
import dashboardRoutes from "../modules/dashboard/dashboard.routes";
import settingsRoutes from "../modules/settings/settings.routes";
import userRoutes from "../modules/user/user.routes";
import mediaRoutes from "../modules/media/media.routes";

const apiRouter = Router();

apiRouter.use("/auth", authRoutes);
apiRouter.use("/user", userRoutes);
apiRouter.use("/profile", profileRoutes);
apiRouter.use("/projects", projectRoutes);
apiRouter.use("/skills", skillRoutes);
apiRouter.use("/experience", experienceRoutes);
apiRouter.use("/education", educationRoutes);
apiRouter.use("/certifications", certificationRoutes);
apiRouter.use("/achievements", achievementRoutes);
apiRouter.use("/testimonials", testimonialRoutes);
apiRouter.use("/social-links", socialRoutes);
apiRouter.use("/resume", resumeRoutes);
apiRouter.use("/contact", contactRoutes);
apiRouter.use("/dashboard", dashboardRoutes);
apiRouter.use("/settings", settingsRoutes);
apiRouter.use("/media", mediaRoutes);

export default apiRouter;
