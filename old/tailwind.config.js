// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/react-app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'SF Pro Display', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': '32px',
        'h1': '28px',
        'h2': '22px',
        'h3': '18px',
        'body': '14px',
        'small': '12px',
      },
      colors: {
        // VisitingAngelsProfessionalPastelUI Design System v1.0
        background: {
          primary: '#F6F8FB',
          secondary: '#EEF2F6',
          card: '#FFFFFF',
        },
        pastel: {
          blue: '#CFE4FF',
          teal: '#CFEDEA',
          mint: '#D9F3E8',
        },
        text: {
          primary: '#2F3B4A',
          secondary: '#6F7C8A',
          muted: '#9AA6B2',
        },
        border: {
          DEFAULT: '#E6EDF5',
          soft: '#E6EDF5',
          light: '#CFD8E3',
        },
        // Feedback colors
        success: '#DFF5E8',
        warning: '#FFF5D6',
        error: '#FFE3E3',
        // Button colors
        button: {
          primary: '#CFE4FF',
          secondary: '#EEF2F6',
          danger: '#FFE3E3',
        },
      },
      backgroundImage: {
        'frame-gradient': 'linear-gradient(135deg, #CFE4FF 0%, #CFEDEA 50%, #D9F3E8 100%)',
      },
      boxShadow: {
        soft: '0 8px 24px rgba(0,0,0,0.06)',
        hover: '0 10px 28px rgba(0,0,0,0.08)',
      },
      borderRadius: {
        card: '18px',
        panel: '16px',
        input: '12px',
        button: '12px',
        chip: '24px',
        icon: '24px',
      },
      spacing: {
        18: '4.5rem',
      },
    },
  },
  plugins: [],
};
