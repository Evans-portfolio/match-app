import { FaUsers, FaHeart } from 'react-icons/fa';

interface MatchMeLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
}

export function MatchMeLogo({ size = 'md', className = '', showText = true }: MatchMeLogoProps) {
  const sizeClasses = {
    sm: 'text-2xl',
    md: 'text-4xl', 
    lg: 'text-5xl',
    xl: 'text-6xl'
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl', 
    xl: 'text-4xl'
  };

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {/* Logo Icon */}
      <div className="relative">
        {/* Background Circle */}
        <div className={`
          ${sizeClasses[size]} 
          w-16 h-16 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 
          rounded-full flex items-center justify-center shadow-lg
          ${size === 'xl' ? 'w-20 h-20' : ''}
          ${size === 'lg' ? 'w-18 h-18' : ''}
          ${size === 'sm' ? 'w-12 h-12' : ''}
        `}>
          <FaUsers className="text-white" />
        </div>
        
        {/* Heart overlay */}
        <div className={`
          absolute -top-1 -right-1 
          w-6 h-6 bg-gradient-to-r from-pink-500 to-red-500 
          rounded-full flex items-center justify-center shadow-md
          ${size === 'xl' ? 'w-8 h-8 -top-2 -right-2' : ''}
          ${size === 'lg' ? 'w-7 h-7 -top-1.5 -right-1.5' : ''}
          ${size === 'sm' ? 'w-5 h-5 -top-0.5 -right-0.5' : ''}
        `}>
          <FaHeart className="text-white text-xs" />
        </div>
      </div>

      {/* Logo Text */}
      {showText && (
        <div className="mt-2">
          <h1 className={`
            ${textSizeClasses[size]} 
            font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 
            bg-clip-text text-transparent tracking-wide
          `}>
            Match-Me
          </h1>
        </div>
      )}
    </div>
  );
}
