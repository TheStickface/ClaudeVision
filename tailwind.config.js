/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          base:    '#1e1e1e',
          surface: '#252526',
          panel:   '#2d2d30',
          hover:   '#37373d',
          active:  '#094771',
        },
        border: {
          DEFAULT: '#3e3e42',
          focus:   '#007acc',
        },
        text: {
          primary:   '#cccccc',
          secondary: '#969696',
          muted:     '#6b6b6b',
        },
        op: {
          read:   '#4fc1ff',
          write:  '#4ec94e',
          edit:   '#dcdcaa',
          bash:   '#ce9178',
          web:    '#c586c0',
          error:  '#f44747',
        },
      },
      fontFamily: {
        mono: ['Consolas', 'Monaco', 'Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
}
