/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        surface: "var(--surface)",
        "surface-raised": "var(--surface-raised)",
        chrome: "var(--chrome)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        "muted-light": "var(--muted-light)",
        border: "var(--border)",
        "border-light": "var(--border-light)",
        // Amber accent system
        amber: {
          mid: "#BA7517",
          light: "#FAEEDA",
          dark: "#633806",
        },
        // Semantic tokens reused by the AppShell views (Target List / Onboarding / Ask).
        // Mapped onto the amber + intent palette so everything stays on-brand.
        accent: "#BA7517",
        "score-high": "var(--intent-high)",
        cut: "#E5484D",
        intent: {
          high: "var(--intent-high)",
          "high-bg": "var(--intent-high-bg)",
          medium: "var(--intent-medium)",
          "medium-bg": "var(--intent-medium-bg)",
          low: "var(--intent-low)",
          "low-bg": "var(--intent-low-bg)",
        }
      },
      fontFamily: {
        sans:    ["Helvetica Neue", "Helvetica", "Arial", "Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        serif:   ["Besley", "Georgia", "Cambria", "serif"],
        display: ["'League Gothic'", "Helvetica Neue", "Arial", "sans-serif"],
        mono:    ["SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      boxShadow: {
        soft: "0 2px 8px rgba(0,0,0,0.04)",
        float: "0 8px 32px rgba(0,0,0,0.08)",
        "float-heavy": "0 16px 48px rgba(0,0,0,0.12)",
      },
    },
  },
  plugins: [],
}
