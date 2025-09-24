
import type {Config} from 'tailwindcss';
import { fontFamily } from 'tailwindcss/defaultTheme';

export default {
  darkMode: ['class'], // Keep this if you want to support toggling, otherwise globals.css makes dark default
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        body: ['Inter', 'sans-serif'],
        headline: ['Space Grotesk', 'sans-serif'],
        code: ['monospace'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        'metallic-silver': 'hsl(var(--metallic-silver))',
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      textShadow: {
        'glow-white': '0 0 10px rgba(255, 255, 255, 0.7), 0 0 20px rgba(255, 255, 0.5)',
        'glow-white-extreme': '0 0 12px rgba(255, 255, 255, 0.9), 0 0 24px rgba(255, 255, 255, 0.7)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0'},
          '100%': { transform: 'translateY(0px)', opacity: '1'},
        },
        'pulse-ring': {
          '0%, 100%': { 'ring-width': '4px', 'ring-opacity': '0.7' },
          '50%': { 'ring-width': '10px', 'ring-opacity': '0.3' },
        },
        'pulse-border-rare': {
          '0%, 100%': { 'box-shadow': '0 0 0px 0px hsl(var(--primary) / 0.5)', 'border-color': 'hsl(var(--primary) / 0.7)' },
          '50%': { 'box-shadow': '0 0 8px 3px hsl(var(--primary) / 0.3)', 'border-color': 'hsl(var(--primary) / 1)' },
        },
        'pulse-border-founders': {
          '0%, 100%': { 'box-shadow': '0 0 0px 0px hsl(var(--ring) / 0.6)', 'border-color': 'hsl(var(--ring) / 0.8)' },
          '50%': { 'box-shadow': '0 0 12px 4px hsl(var(--ring) / 0.4)', 'border-color': 'hsl(var(--ring) / 1)' },
        },
        glitch: {
          '0%': {
            clipPath: 'inset(10% 0 85% 0)',
            transform: 'none',
            opacity: '1',
          },
          '10%': {
            clipPath: 'inset(50% 0 10% 0)',
            transform: 'translate(-10px, 5px)',
          },
          '20%': {
            clipPath: 'inset(80% 0 5% 0)',
            transform: 'translate(10px, -5px)',
          },
          '30%': {
            clipPath: 'inset(25% 0 60% 0)',
            transform: 'translate(-5px, 10px)',
          },
          '40%': {
            clipPath: 'inset(5% 0 90% 0)',
            transform: 'translate(5px, -10px)',
          },
          '50%': {
            clipPath: 'inset(60% 0 30% 0)',
            transform: 'translate(0, 0)',
            opacity: '0.8',
          },
          '60%': {
            clipPath: 'inset(30% 0 50% 0)',
            transform: 'skewX(10deg)',
          },
          '70%, 100%': {
            clipPath: 'inset(0 0 0 0)',
            transform: 'none',
            opacity: '1',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'shimmer': 'shimmer 2s infinite linear',
        'fadeIn': 'fadeIn 0.5s ease-in-out',
        'slideUp': 'slideUp 0.5s ease-out forwards',
        'pulse-ring': 'pulse-ring 2s infinite ease-in-out',
        'pulse-border-rare': 'pulse-border-rare 2.5s infinite ease-in-out',
        'pulse-border-founders': 'pulse-border-founders 2.5s infinite ease-in-out',
        'glitch': 'glitch 2s cubic-bezier(0.25, 0.46, 0.45, 0.94) both',
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    function ({ addUtilities }: { addUtilities: any }) {
      const newUtilities = {
        '.text-glow-white': {
          textShadow: '0 0 10px rgba(255, 255, 255, 0.7), 0 0 20px rgba(255, 255, 0.5)',
        },
        '.text-glow-white-extreme': {
          textShadow: '0 0 12px rgba(255, 255, 255, 0.9), 0 0 24px rgba(255, 255, 255, 0.7)',
        },
      };
      addUtilities(newUtilities, ['responsive', 'hover']);
    },
  ],
} satisfies Config;
