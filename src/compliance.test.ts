import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "..");

describe("Privacy, Accessibility & Legal Compliance", () => {
  it("index.html does not load external font CDNs or analytics trackers", () => {
    const html = readFileSync(resolve(root, "index.html"), "utf-8");
    expect(html).not.toContain("fonts.googleapis.com");
    expect(html).not.toContain("fonts.gstatic.com");
    expect(html).not.toContain("googletagmanager.com");
    expect(html).not.toContain("google-analytics.com");
    expect(html).not.toContain("hotjar.com");
  });

  it("LandingPage avoids prohibited claims and discloses illustrative preview and taxes", () => {
    const landing = readFileSync(resolve(root, "src/features/landing/LandingPage.tsx"), "utf-8");
    const prohibited = [
      "#1 Workforce Management Platform",
      "100% Accurate Attendance",
      "Guaranteed Productivity",
      "Zero Security Risks",
      "Trusted by 10,000+ Companies",
      "Ready in under 60 seconds",
    ];
    for (const phrase of prohibited) {
      expect(landing.toLowerCase()).not.toContain(phrase.toLowerCase());
    }
    expect(landing).toContain("Illustrative Data");
    expect(landing).toContain("exclude applicable taxes");
    expect(landing).toContain('to="/privacy"');
    expect(landing).toContain('to="/licenses"');
  });

  it("Auth forms associate labels with inputs and expose error alerts", () => {
    for (const rel of ["src/features/auth/LoginPage.tsx", "src/features/auth/RegisterPage.tsx"]) {
      const src = readFileSync(resolve(root, rel), "utf-8");
      expect(src).toContain("htmlFor=");
      expect(src).toContain("aria-invalid=");
      expect(src).toContain("aria-describedby=");
      expect(src).toContain('role="alert"');
    }
  });
});
