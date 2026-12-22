import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  if (mode === 'wc') {
    return {
      plugins: [react()],
      define: {
        'process.env.NODE_ENV': JSON.stringify('production'),
      },
      build: {
        outDir: 'dist',
        emptyOutDir: true,
        lib: {
          entry: 'src/web-component.jsx',
          name: 'LoanEmiCalculator',
          formats: ['es'],
          fileName: () => 'loan-emi-calculator.js',
        },
      },
    };
  }

  return {
    plugins: [react()],
    build: {
      outDir: 'dist-demo',
      emptyOutDir: true,
    },
  };
});
