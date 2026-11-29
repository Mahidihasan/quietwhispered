import React, { useEffect, useState } from 'react';
import { getMediaType, getEmbedUrl } from '../utils/mediaUtils';

const FALLBACK_IMAGE = '/images/posts/fallback.svg';

const MediaCard = ({ src, alt, caption, className = '', 
  frame = 'polaroid', 
  frameSize = 'md',
  customWidth,
  customAspectRatio = '4 / 3',
  customZoom = 1,
  cropX = 50,
  cropY = 50,
  texture = 'none' }) => {
  const [safeSrc, setSafeSrc] = useState('');

  useEffect(() => {
    let processedSrc = src;
    
    if (!src) {
      setSafeSrc(FALLBACK_IMAGE);
      return;
    }

    if (typeof src === 'string' && 
        !src.startsWith('http') && 
        !src.startsWith('/') && 
        !src.includes('youtu') && 
        !src.includes('vimeo')) {
      processedSrc = `/uploads/${src}`;
    }

    setSafeSrc(processedSrc);
  }, [src]);

  if (!src) return null;

  const mediaType = getMediaType(safeSrc);
  const embedUrl = getEmbedUrl(safeSrc);

  const handleError = () => {
    console.error('Image failed to load:', safeSrc);
    if (safeSrc !== FALLBACK_IMAGE) {
      setSafeSrc(FALLBACK_IMAGE);
    }
  };

  const renderMedia = () => {
    if (embedUrl) {
      return (
        <iframe
          src={embedUrl}
          title={alt || 'Embedded video'}
          frameBorder="0"
          allow="encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          style={frameSize === 'custom' ? { width: '100%', height: '100%' } : undefined}
        />
      );
    }
    
    if (mediaType === 'video') {
      return (
        <video controls playsInline preload="metadata" onError={handleError} style={frameSize === 'custom' ? { width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${cropX}% ${cropY}%`, transform: `scale(${customZoom})` } : undefined}>
          <source src={safeSrc} type="video/mp4" />
          <source src={safeSrc} type="video/webm" />
          Your browser does not support the video tag.
        </video>
      );
    }

    return <img src={safeSrc} alt={alt || ''} onError={handleError} style={frameSize === 'custom' ? { width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${cropX}% ${cropY}%`, transform: `scale(${customZoom})` } : undefined} />;
  };

  const frameClass = frame && frame !== 'none' ? `media-frame-${frame}` : '';
  const sizeClass = frameSize ? `media-frame-${frameSize}` : '';

  const customStyle = frameSize === 'custom' ? {
    '--custom-media-width': `${customWidth > 100 ? Math.min(100, Math.round(customWidth / 10)) : (customWidth || 75)}%`,
    '--media-crop-position': `${cropX}% ${cropY}%`,
    aspectRatio: customAspectRatio,
    maxWidth: '100%',
  } : undefined;

  return (
    <div className={`media-card ${className} ${frameClass} ${frameSize === 'custom' ? 'media-frame-custom' : sizeClass}`.trim()} style={customStyle}>
      {renderMedia()}
      {caption && <div className="media-caption">{caption}</div>}
    </div>
  );
};

export default MediaCard;
