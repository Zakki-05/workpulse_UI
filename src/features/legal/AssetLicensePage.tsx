import { Link } from "react-router-dom";
import { ArrowLeft, FileCheck2 } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { WorkPulseLogo } from "@/components/shared/WorkPulseLogo";

const ASSETS = [
  {
    asset: "WorkPulse Logo & App Icons",
    source: "Original WorkPulse Design (in-repo SVG/PNG)",
    license: "Proprietary — Project Repository License",
    notes: "Original geometric W + pulse mark created for WorkPulse.",
  },
  {
    asset: "UI Typography (Sans & Mono)",
    source: "Operating System System Fonts",
    license: "System-provided (no external font CDN requests)",
    notes: "Zero third-party font network requests or tracking.",
  },
  {
    asset: "lucide-react",
    source: "Lucide Icons (npm)",
    license: "ISC License",
    notes: "Used for interface icons across navigation and controls.",
  },
  {
    asset: "React & React Router",
    source: "npm (react, react-dom, react-router-dom)",
    license: "MIT License",
    notes: "Core frontend UI and routing libraries.",
  },
  {
    asset: "Framer Motion",
    source: "npm (framer-motion)",
    license: "MIT License",
    notes: "Wrapped in MotionConfig reducedMotion='user' for WCAG 2.2 AA.",
  },
  {
    asset: "Recharts",
    source: "npm (recharts)",
    license: "MIT License",
    notes: "Used for workforce analytics charts.",
  },
  {
    asset: "Tailwind CSS",
    source: "npm (tailwindcss, @tailwindcss/vite)",
    license: "MIT License",
    notes: "Utility-first styling framework.",
  },
  {
    asset: "TanStack Query, Zustand, Axios, Zod, React Hook Form",
    source: "npm",
    license: "MIT License",
    notes: "Data fetching, state management, HTTP client, and form validation.",
  },
];

export function AssetLicensePage() {
  return (
    <div className="min-h-screen bg-background text-foreground obsidian-radial-glow">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="border-b border-border bg-background/75 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" /> Back to WorkPulse
          </Link>
          <WorkPulseLogo size="sm" showWordmark />
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-4xl px-4 py-12 outline-none sm:px-6">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-primary-hover">
            <FileCheck2 aria-hidden="true" className="h-4 w-4" /> Legal Transparency
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Asset &amp; License Register</h1>
          <p className="mt-2 text-xs text-muted-foreground">
            Attribution and licensing record for visual assets, icons, typography, and key frontend libraries.
          </p>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <caption className="sr-only">WorkPulse asset and software license register</caption>
              <thead className="border-b border-border bg-muted/50 text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3">Asset / Package</th>
                  <th scope="col" className="px-4 py-3">Source</th>
                  <th scope="col" className="px-4 py-3">License</th>
                  <th scope="col" className="px-4 py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ASSETS.map((item) => (
                  <tr key={item.asset}>
                    <td className="px-4 py-3 font-medium text-foreground">{item.asset}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.source}</td>
                    <td className="px-4 py-3 text-foreground">{item.license}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}
