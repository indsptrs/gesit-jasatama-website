import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import { defineConfig } from 'eslint/config';
import ts from 'typescript-eslint';

export default defineConfig(
  { ignores: ['dist', '.astro'] },
  js.configs.recommended,
  ts.configs.recommended,
  astro.configs.recommended,
  { files: ['scripts/**', '*.config.*'], languageOptions: { globals: { process: 'readonly', URL: 'readonly' } } },
);
