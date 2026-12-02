/** Design tokens ported 1:1 from the Stitch "Precision Operations" design system (DESIGN.md). */
/** @type {import("tailwindcss").Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      "colors": {
        "background": "#f8f9ff",
        "error": "#ba1a1a",
        "error-container": "#ffdad6",
        "inverse-on-surface": "#eaf1ff",
        "inverse-primary": "#bcc7de",
        "inverse-surface": "#213145",
        "on-background": "#0b1c30",
        "on-error": "#ffffff",
        "on-error-container": "#93000a",
        "on-primary": "#ffffff",
        "on-primary-container": "#8590a6",
        "on-primary-fixed": "#111c2d",
        "on-primary-fixed-variant": "#3c475a",
        "on-secondary": "#ffffff",
        "on-secondary-container": "#00714e",
        "on-secondary-fixed": "#002114",
        "on-secondary-fixed-variant": "#005137",
        "on-surface": "#0b1c30",
        "on-surface-variant": "#45474c",
        "on-tertiary": "#ffffff",
        "on-tertiary-container": "#a375ff",
        "on-tertiary-fixed": "#25005a",
        "on-tertiary-fixed-variant": "#5a00c6",
        "outline": "#75777d",
        "outline-variant": "#c5c6cd",
        "primary": "#091426",
        "primary-container": "#1e293b",
        "primary-fixed": "#d8e3fb",
        "primary-fixed-dim": "#bcc7de",
        "secondary": "#006c4a",
        "secondary-container": "#82f5c1",
        "secondary-fixed": "#85f8c4",
        "secondary-fixed-dim": "#68dba9",
        "surface": "#f8f9ff",
        "surface-bright": "#f8f9ff",
        "surface-container": "#e5eeff",
        "surface-container-high": "#dce9ff",
        "surface-container-highest": "#d3e4fe",
        "surface-container-low": "#eff4ff",
        "surface-container-lowest": "#ffffff",
        "surface-dim": "#cbdbf5",
        "surface-tint": "#545f73",
        "surface-variant": "#d3e4fe",
        "tertiary": "#1c0048",
        "tertiary-container": "#35007b",
        "tertiary-fixed": "#eaddff",
        "tertiary-fixed-dim": "#d2bbff"
      },
      "borderRadius": {
        "DEFAULT": "0.125rem",
        "lg": "0.25rem",
        "xl": "0.5rem",
        "full": "0.75rem"
      },
      "spacing": {
        "gutter-desktop": "1.5rem",
        "space-xs": "0.25rem",
        "space-sm": "0.5rem",
        "space-xl": "2.5rem",
        "gutter": "1rem",
        "space-lg": "1.5rem",
        "margin": "1rem",
        "space-md": "1rem",
        "margin-desktop": "2rem"
      },
      "fontFamily": {
        "title-md": [
          "Hanken Grotesk Variable",
          "Hanken Grotesk",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "body-lg": [
          "Hanken Grotesk Variable",
          "Hanken Grotesk",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "headline-lg": [
          "Hanken Grotesk Variable",
          "Hanken Grotesk",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "body-sm": [
          "Hanken Grotesk Variable",
          "Hanken Grotesk",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "headline-md": [
          "Hanken Grotesk Variable",
          "Hanken Grotesk",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "headline-lg-mobile": [
          "Hanken Grotesk Variable",
          "Hanken Grotesk",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "tabular-data": [
          "JetBrains Mono Variable",
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace"
        ],
        "display-lg": [
          "Hanken Grotesk Variable",
          "Hanken Grotesk",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "body-md": [
          "Hanken Grotesk Variable",
          "Hanken Grotesk",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "label-code": [
          "JetBrains Mono Variable",
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace"
        ]
      },
      "fontSize": {
        "title-md": [
          "16px",
          {
            "lineHeight": "24px",
            "fontWeight": "600"
          }
        ],
        "body-lg": [
          "15px",
          {
            "lineHeight": "22px",
            "fontWeight": "400"
          }
        ],
        "headline-lg": [
          "28px",
          {
            "lineHeight": "36px",
            "fontWeight": "600"
          }
        ],
        "body-sm": [
          "12px",
          {
            "lineHeight": "16px",
            "fontWeight": "400"
          }
        ],
        "headline-md": [
          "20px",
          {
            "lineHeight": "28px",
            "fontWeight": "600"
          }
        ],
        "headline-lg-mobile": [
          "24px",
          {
            "lineHeight": "32px",
            "fontWeight": "600"
          }
        ],
        "tabular-data": [
          "13px",
          {
            "lineHeight": "18px",
            "fontWeight": "400"
          }
        ],
        "display-lg": [
          "36px",
          {
            "lineHeight": "44px",
            "fontWeight": "700"
          }
        ],
        "body-md": [
          "13px",
          {
            "lineHeight": "18px",
            "fontWeight": "400"
          }
        ],
        "label-code": [
          "12px",
          {
            "lineHeight": "16px",
            "fontWeight": "500"
          }
        ]
      }
    }
  },
  plugins: [],
};
