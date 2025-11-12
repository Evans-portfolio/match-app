interface OnlineIndicatorProps {
  isOnline: boolean;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export function OnlineIndicator({ isOnline, size = 'sm', showText = false }: OnlineIndicatorProps) {
  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  const colorClass = isOnline ? 'bg-green-500' : 'bg-gray-400';

  return (
    <div className="flex items-center gap-1">
      <div className={`${sizeClasses[size]} ${colorClass} rounded-full ${isOnline ? 'animate-pulse' : ''}`}></div>
      {showText && (
        <span className={`text-xs ${isOnline ? 'text-green-600' : 'text-gray-500'}`}>
          {isOnline ? 'Online' : 'Offline'}
        </span>
      )}
    </div>
  );
}
