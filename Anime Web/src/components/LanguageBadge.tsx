import React from 'react';

interface LanguageBadgeProps {
  language: string;
  className?: string;
}

const LanguageBadge: React.FC<LanguageBadgeProps> = ({ language, className = '' }) => {
  // Function to determine badge style and text based on language
  const getBadgeConfig = (lang: string) => {
    const normalizedLang = lang.toLowerCase().trim();
    
    if (normalizedLang.includes('hindi') || normalizedLang.includes('हिंदी')) {
      return {
        text: 'Hindi',
        bgColor: 'bg-orange-600',
        textColor: 'text-white',
        icon: '🇮🇳'
      };
    }
    
    if (normalizedLang.includes('multi') || normalizedLang.includes('dual')) {
      return {
        text: 'Multi',
        bgColor: 'bg-purple-600',
        textColor: 'text-white',
        icon: '🌐'
      };
    }
    
    if (normalizedLang.includes('english')) {
      return {
        text: 'English',
        bgColor: 'bg-blue-600',
        textColor: 'text-white',
        icon: '🇺🇸'
      };
    }
    
    if (normalizedLang.includes('japanese') || normalizedLang.includes('jp')) {
      return {
        text: 'Japanese',
        bgColor: 'bg-red-600',
        textColor: 'text-white',
        icon: '🇯🇵'
      };
    }
    
    // Default for other languages
    return {
      text: lang.charAt(0).toUpperCase() + lang.slice(1),
      bgColor: 'bg-gray-600',
      textColor: 'text-white',
      icon: '🎌'
    };
  };

  const config = getBadgeConfig(language);

  return (
    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor} ${className}`}>
      <span className="text-xs">{config.icon}</span>
      <span>{config.text}</span>
    </div>
  );
};

export default LanguageBadge;