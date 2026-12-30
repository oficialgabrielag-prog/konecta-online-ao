export type CloudinaryVideoFilter = 'original' | 'vibrant' | 'mono';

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

  if (options.filter === 'vibrant') {
    transforms.push('e_saturation:35', 'e_contrast:10');
  } else if (options.filter === 'mono') {
    transforms.push('e_grayscale');
  }

  if (!transforms.length) return sourceUrl;
  return sourceUrl.replace('/video/upload/', '/video/upload/' + transforms.join(',') + '/');
}
