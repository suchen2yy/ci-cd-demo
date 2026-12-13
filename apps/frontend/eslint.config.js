import js from '@eslint/js';
import react from 'eslint-plugin-react';
import globals from 'globals';
export default [
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx,mjs}'],
    languageOptions: {globals: {...globals.browser, ...globals.node}, parserOptions: {ecmaFeatures:{jsx:true}}},
    plugins: {react},
    settings: {react: {version:'detect'}},
    rules: {'react/jsx-uses-vars':'error', 'react/jsx-key':'error', 'react/no-unknown-property':'error'}
  }
];
