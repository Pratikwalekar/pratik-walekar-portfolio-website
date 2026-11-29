import { SiteConfigProvider } from "@/components/providers/site-config-provider";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteConfigProvider>
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </SiteConfigProvider>
  );
}
