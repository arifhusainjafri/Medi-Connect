import React, { useEffect, useState } from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  className?: string;
}

function getInitials(name: string): string {
  const parts = (name || '?').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const Avatar: React.FC<AvatarProps> = ({ src, name, className = 'w-10 h-10 rounded-full' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && src.trim() && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${className} object-cover`}
      />
    );
  }

  return (
    <div
      className={`${className} bg-[#1a504c] text-[#c4ebe6] font-bold flex items-center justify-center select-none text-xs`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
};
