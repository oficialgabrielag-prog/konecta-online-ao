// Funções puras partilhadas pela aplicação nativa KONECTA.
export function formatRelativeTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'agora';
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return 'agora';
  if (seconds < 3600) return 'há ' + Math.floor(seconds / 60) + ' min';
  if (seconds < 86400) return 'há ' + Math.floor(seconds / 3600) + ' h';
  if (seconds < 604800) return 'há ' + Math.floor(seconds / 86400) + ' d';
  return date.toLocaleDateString('pt-PT');
}

export function _formatMusicTime(milliseconds) {
  const total = Math.max(0, Math.floor(Number(milliseconds || 0) / 1000));
  return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
}

export function normalizeRegistrationBirthDate(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const parts = raw.split(/[./\-\s]+/).filter(Boolean);
  let year, month, day;
  if (parts.length === 3 && parts.some(part => /^\d{4}$/.test(part))) {
    const yearIndex = parts.findIndex(part => /^\d{4}$/.test(part));
    year = parts[yearIndex];
    const [first, second] = parts.filter((_, index) => index !== yearIndex).map(Number);
    if (first > 12 && second <= 12) { day = first; month = second; }
    else if (second > 12 && first <= 12) { month = first; day = second; }
    else if (yearIndex === 0) { month = first; day = second; }
    else if (yearIndex === 2 && raw.includes('-') && !raw.includes('/') && !raw.includes('.')) { month = first; day = second; }
    else { day = first; month = second; }
  } else {
    const digits = raw.replace(/\D/g, '');
    if (digits.length !== 8) return '';
    const firstYear = Number(digits.slice(0, 4));
    if (firstYear >= 1900 && firstYear <= new Date().getFullYear()) {
      year = digits.slice(0, 4); month = digits.slice(4, 6); day = digits.slice(6, 8);
    } else {
      const first = Number(digits.slice(0, 2)), second = Number(digits.slice(2, 4));
      year = digits.slice(4, 8);
      if (first > 12 && second <= 12) { day = first; month = second; }
      else if (second > 12 && first <= 12) { month = first; day = second; }
      else { day = first; month = second; }
    }
  }
  year = Number(year); month = Number(month); day = Number(day);
  if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear() ||
      !Number.isInteger(month) || month < 1 || month > 12 ||
      !Number.isInteger(day) || day < 1 || day > 31) return '';
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day || parsed.getTime() > Date.now()) return '';
  return String(year).padStart(4, '0') + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}
