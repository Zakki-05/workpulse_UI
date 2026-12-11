import { BrowserRouter, Route, Routes } from "react-router-dom";

function FoundationPlaceholder() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
      <div className="max-w-md rounded-xl border border-border bg-card p-8 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">WorkPulse</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Employee Time Tracking &amp; Workforce Management Platform — Phase 1 Foundation Ready.
        </p>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<FoundationPlaceholder />} />
      </Routes>
    </BrowserRouter>
  );
}
