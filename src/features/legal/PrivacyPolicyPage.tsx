import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { WorkPulseLogo } from "@/components/shared/WorkPulseLogo";

export function PrivacyPolicyPage() {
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
            <ShieldCheck aria-hidden="true" className="h-4 w-4" /> Privacy &amp; Data Protection
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="mt-2 text-xs text-muted-foreground">
            Last updated: December 12, 2026 · Applies to the WorkPulse multi-tenant web application and API.
          </p>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-base font-semibold">1. Data We Collect</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-muted-foreground">
              <li>
                <strong className="text-foreground">Account &amp; organization data:</strong> Name, work email, hashed password (Argon2id), role memberships, and organization timezone.
              </li>
              <li>
                <strong className="text-foreground">Attendance &amp; workforce records:</strong> Clock-in/clock-out UTC timestamps, break intervals, shift assignments, leave requests, and timesheets.
              </li>
              <li>
                <strong className="text-foreground">Optional GPS coordinates:</strong> Collected only when an employee explicitly opts in and initiates a clock-in or clock-out event for geofence verification.
              </li>
              <li>
                <strong className="text-foreground">Optional biometric verification digest:</strong> When enabled by an organization on eligible plans, facial verification strictly requires explicit consent and processes a cryptographic digest rather than raw public images.
              </li>
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-semibold">2. GPS &amp; Location Tracking Principles</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-muted-foreground">
              <li>Location is collected only during explicitly authorized attendance events (clock-in / clock-out).</li>
              <li>WorkPulse does <strong className="text-foreground">not</strong> perform hidden or continuous background location tracking.</li>
              <li>Employees are clearly informed before sharing coordinates and can decline sharing where organization policy permits.</li>
              <li>Location records are isolated per organization and restricted to authorized HR administrators and assigned managers.</li>
              <li>Employee location data is never displayed publicly or sold to third parties.</li>
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-semibold">3. Third-Party Services &amp; Data Processors</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              WorkPulse minimizes external dependencies to protect employee privacy:
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-muted-foreground">
              <li><strong className="text-foreground">Analytics &amp; ad trackers:</strong> None. WorkPulse does not load Google Analytics, ad pixels, or behavioral session replay scripts.</li>
              <li><strong className="text-foreground">External fonts:</strong> None. WorkPulse uses system fonts with zero requests to third-party font CDNs.</li>
              <li><strong className="text-foreground">Chat &amp; support widgets:</strong> None loaded by default.</li>
              <li><strong className="text-foreground">Geofencing calculations:</strong> Computed server-side using the Haversine formula without transmitting employee coordinates to external mapping APIs.</li>
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-semibold">4. Security, Cookies &amp; Retention</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-muted-foreground">
              <li>Strict multi-tenant organization isolation enforced on API endpoints via tenant context and PBAC permissions.</li>
              <li>Authentication uses short-lived JWT access tokens and rotating refresh tokens with reuse detection.</li>
              <li>No third-party tracking or advertising cookies are used.</li>
              <li>Content Security Policy (CSP), explicit CORS allowlists, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Permissions-Policy` headers are enforced.</li>
              <li>Retention and deletion of employee attendance and location records follow the employing organization&apos;s configured data retention schedule and applicable labor/privacy laws.</li>
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-semibold">5. Your Rights &amp; Contact</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Depending on your jurisdiction, you may have the right to access, correct, export, or request deletion of your personal data, and to withdraw consent for optional GPS or biometric checks. Contact your organization&apos;s HR administrator for workspace-level requests.
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
