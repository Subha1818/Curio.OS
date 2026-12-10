import React, { useState } from 'react';
import { aboutContent } from '../data/aboutContent';

interface AboutAvatarProps {
  className?: string;
  initialsClassName?: string;
}

export const AboutAvatar: React.FC<AboutAvatarProps> = ({
  className = 'w-28 h-28 rounded-2xl',
  initialsClassName = 'text-4xl',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`${className} relative overflow-hidden bg-slate-800 border border-white/15 shadow-lg flex items-center justify-center shrink-0`}
    >
      {!imgFailed ? (
        <img
          src={aboutContent.photo}
          alt="Subbu"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span
          className={`font-display font-bold text-white select-none ${initialsClassName}`}
          aria-hidden="true"
        >
          S
        </span>
      )}
    </div>
  );
};
