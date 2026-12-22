import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ArtworkImageProps {
  src: string;
  alt: string;
  title?: string;
  objectPosition?: string;
  className?: string;
}

export function ArtworkImage({
  src,
  alt,
  title,
  objectPosition = 'center center',
  className = '',
}: ArtworkImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-[#141418] px-6 text-center text-[#A1A1AA] ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-5 w-5 text-[#71717A]" aria-hidden="true" />
        <span className="text-sm font-medium text-[#E4E4E7]">{title ?? alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ objectPosition }}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
