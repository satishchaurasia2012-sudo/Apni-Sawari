
import React from 'react';

interface LanguageToggleProps {
  language: 'en' | 'hi';
  onToggle: (lang: 'en' | 'hi') => void;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({ language, onToggle }) => {
  return (
    <button
      onClick={() => onToggle(language === 'en' ? 'hi' : 'en')}
      className="bg-emerald-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm"
    >
      {language === 'en' ? 'हिंदी' : 'English'}
    </button>
  );
};
