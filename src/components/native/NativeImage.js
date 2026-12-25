import React from 'react';
import { Image as ExpoImage } from 'expo-image';

// Cloudinary: entrega variantes comprimidas dimensionadas para ecrãs móveis.
export function optimizedImageUri(uri, style) {
  if (typeof uri !== 'string' || !uri.startsWith('http')) return uri;
  if (!uri.includes('res.cloudinary.com/') || !uri.includes('/image/upload/')) return uri;
  if (/\/image\/upload\/(?:c_limit|f_auto|q_auto)\b/.test(uri)) return uri;
  const rawWidth = Array.isArray(style) ? style.reduce((v, item) => item?.width || v, 720) : (style?.width || 720);
  const width = Math.max(160, Math.min(960, Math.round((typeof rawWidth === 'number' ? rawWidth : 720) * 2.2)));
  return uri.replace('/image/upload/', '/image/upload/c_limit,w_' + width + '/f_auto/q_auto:eco/');
}

export function Image({ source, resizeMode, contentFit, ...props }) {
  const nextSource = source && !Array.isArray(source) && typeof source === 'object' && source.uri
    ? { ...source, uri: optimizedImageUri(source.uri, props.style) }
    : source;
  const fit = contentFit || (resizeMode === 'contain' ? 'contain' : resizeMode === 'stretch' ? 'fill' : 'cover');

  return (
    <ExpoImage
      {...props}
      source={nextSource}
      contentFit={fit}
      cachePolicy="memory-disk"
      transition={160}
      accessibilityIgnoresInvertColors
    />
  );
}
