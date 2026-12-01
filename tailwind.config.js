/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./public/index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1D1D1F",
        muted: "#6E6E73",
        canvas: "#F5F5F7",
        line: "#E5E5EA",
        hairline: "#F0F0F2",
        fill: "#E8E8ED",
        brand: {
          DEFAULT: "#087F5B",
          dark: "#066A4C",
          soft: "#E6F4EE",
          deep: "#0B3D2E",
        },
        danger: {
          DEFAULT: "#B42318",
          soft: "#FCEDEC",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Text"',
          "Inter",
          "system-ui",
          "sans-serif",
        ],
      },
      fontSize: {
        "large-title": ["2.125rem", { lineHeight: "1.1", letterSpacing: "-0.022em", fontWeight: "700" }],
        title: ["1.375rem", { lineHeight: "1.2", letterSpacing: "-0.018em", fontWeight: "700" }],
        headline: ["1.0625rem", { lineHeight: "1.3", letterSpacing: "-0.01em", fontWeight: "600" }],
      },
      borderRadius: {
        card: "18px",
        control: "12px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(0, 0, 0, 0.04)",
        float: "0 12px 32px rgba(0, 0, 0, 0.10)",
        sheet: "0 24px 60px rgba(0, 0, 0, 0.22)",
        segment: "0 1px 3px rgba(0, 0, 0, 0.12)",
      },
    },
  },
  plugins: [],
};
