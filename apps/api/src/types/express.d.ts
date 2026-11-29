import { UserSession } from "@portfolio/types";

declare global {
  namespace Express {
    interface Request {
      user?: UserSession;
    }
  }
}
