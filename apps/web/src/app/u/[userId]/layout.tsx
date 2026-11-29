import { SiteConfigProvider } from "@/components/providers/site-config-provider";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";
import { PageTransition } from "@/components/ui/page-transition";

export default function UserPortfolioLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: { userId: string };
}) {
  return (
    <SiteConfigProvider portfolioIdentifier={params.userId}>
      <PublicNavbar />
      <main className="flex-1">
        <PageTransition>{children}</PageTransition>
      </main>
      <PublicFooter />
    </SiteConfigProvider>
  );
}
