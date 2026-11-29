import type { Metadata } from "next";
import "./global.css";
import { NavigationLoader } from "@/components/ui/navigation-loader";

export const metadata: Metadata = {
  title: "Professional Portfolio & Headless CMS",
  description: "Modern, dynamic engineering portfolio showcasing production web applications and cloud architecture."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-indigo-600 selection:text-white">
        <NavigationLoader />
        {children}
      </body>
    </html>
  );
}
