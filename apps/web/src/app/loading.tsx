import { ThemeLoader } from "@/components/ui/theme-loader";

export default function Loading() {
  return (
    <div className="animate-fade-in flex min-h-[60vh] items-center justify-center p-6">
      <div
        className="flex items-center justify-center"
        style={{
          filter: "drop-shadow(0 6px 20px var(--accent-soft, rgba(79,70,229,0.25)))"
        }}
      >
        <ThemeLoader size="lg" />
      </div>
    </div>
  );
}
