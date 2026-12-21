import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: { colors: { sky2: '#35A7E8', stone2: '#3D5A73' } } },
  plugins: [],
};

export default config;
