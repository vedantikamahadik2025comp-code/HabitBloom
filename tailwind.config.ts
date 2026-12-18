import type { Config } from "tailwindcss";
export default {
 darkMode: ["class"],
 content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
 theme: { extend: { colors: { primary: "hsl(var(--primary))", background: "hsl(var(--background))", foreground: "hsl(var(--foreground))", card: "hsl(var(--card))", border: "hsl(var(--border))", muted: "hsl(var(--muted))", accent: "hsl(var(--accent))" }, borderRadius: { lg: "var(--radius)" } } },
 plugins: []
} satisfies Config;
