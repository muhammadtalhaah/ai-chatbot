import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      screens: {
        sm_mobile: "300px",
        md_mobile: "350px",
        lg_mobile: "420px",
        sm_tablet: "600px",
        md_tablet: "750px",
        lg_tablet: "992px",
        sm_desktop: "1206px",
        md_desktop: "1350px",
        xm_desktop: "1500px",
        lg_desktop: "1900px",
        xl_desktop: "2100px",
      },
      colors: {
        primary: "rgb(var(--color-primary) / <alpha-value>)",
        secondary: "rgb(var(--color-secondary) / <alpha-value>)",
      },
    },
  },
  plugins: [],
};

export default config;

