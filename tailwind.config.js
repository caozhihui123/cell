/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        stage1: { bg: '#E3F2FD', text: '#0D47A1' },
        stage2: { bg: '#F3E5F5', text: '#4A148C' },
        stage3: { bg: '#FFFDE7', text: '#BF360C' },
        stage4: { bg: '#E8F5E9', text: '#1B5E20' },
        stage5: { bg: '#FFEBEE', text: '#B71C1C' },
        stage6: { bg: '#E0F7FA', text: '#006064' },
        stage7: { bg: '#EDE7F6', text: '#311B92' },
        ecoli: { bg: '#DBEAFE', border: '#3B82F6', text: '#1E40AF' },
        aspergillus: { bg: '#D1FAE5', border: '#10B981', text: '#065F46' },
        other: { bg: '#F3F4F6', border: '#9CA3AF', text: '#374151' }
      }
    }
  },
  plugins: []
}
