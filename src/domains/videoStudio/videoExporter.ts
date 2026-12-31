export type CloudinaryVideoFilter = 'original' | 'vibrant' | 'soft' | 'cinema' | 'mono' | 'noir';

export function buildCloudinaryVideoDeliveryUrl(
  sourceUrl: string,
  options: { startMs?: number; endMs?: number; filter?: CloudinaryVideoFilter } = {},
): string {
  if (!sourceUrl || !sourceUrl.includes('/video/upload/')) return sourceUrl;

  const transforms: string[] = [];
  const startMs = Math.max(0, Number(options.startMs || 0));
  const endMs = Math.max(0, Number(options.endMs || 0));
  const seconds = (value: number) => String(Number((value / 1000).toFixed(2)));

  if (startMs > 0) transforms.push('so_' + seconds(startMs));
  if (endMs > startMs) transforms.push('eo_' + seconds(endMs));

  switch (options.filter) {
    case 'vibrant':
      transforms.push('e_saturation:35', 'e_contrast:10');
      break;
    case 'soft':
      transforms.push('e_saturation:-10', 'e_contrast:-8');
      break;
    case 'cinema':
      transforms.push('e_saturation:-12', 'e_contrast:20', 'e_vignette:25');
      break;
    case 'mono':
      transforms.push('e_saturation:-100');
      break;
    case 'noir':
      transforms.push('e_saturation:-100', 'e_contrast:35', 'e_vignette:35');
      break;
    default:
      break;
  }

  if (!transforms.length) return sourceUrl;
  return sourceUrl.replace('/video/upload/', '/video/upload/' + transforms.join(',') + '/');
}
