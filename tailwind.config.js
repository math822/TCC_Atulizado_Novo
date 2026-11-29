/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Arial", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(234, 88, 12, 0.18)",
        card: "0 12px 40px -16px rgba(2, 6, 23, 0.15)",
        "brand-glow": "0 18px 45px -18px rgba(249, 115, 22, 0.55)",
        "cyan-glow": "0 18px 45px -18px rgba(6, 182, 212, 0.42)",
        "surface-inset": "inset 0 1px 0 rgba(255, 255, 255, 0.75), inset 0 -1px 0 rgba(15, 23, 42, 0.04)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #fb923c 0%, #f97316 48%, #ea580c 100%)",
        "brand-gradient-cool": "linear-gradient(135deg, #22d3ee 0%, #06b6d4 48%, #0e7490 100%)",
        "brand-mesh": "radial-gradient(circle at 12% 18%, rgba(249, 115, 22, 0.14), transparent 32%), radial-gradient(circle at 88% 12%, rgba(6, 182, 212, 0.13), transparent 30%), radial-gradient(circle at 50% 100%, rgba(249, 115, 22, 0.08), transparent 38%)",
      },
      colors: {
        orange: {
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",
          600: "#c2410c",
          700: "#9a3412",
          800: "#7c2d12",
          900: "#7c2d12",
        },
        cyan: {
          50: "#ecfeff",
          100: "#cffafe",
          200: "#a5f3fc",
          300: "#67e8f9",
          400: "#22d3ee",
          500: "#06b6d4",
          600: "#0e7490",
          700: "#155e75",
          800: "#155e75",
          900: "#164e63",
        },
        brand: {
          50: "#fff7ed",
          100: "#ffedd5",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
        },
      },
    },
  },
  plugins: [],
}
