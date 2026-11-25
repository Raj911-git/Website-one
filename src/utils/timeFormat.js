// Utility function to automatically specify / normalize customer-entered time
// Example: "830pm" -> "8:30 PM", "830" -> "8:30 PM", "2030" -> "8:30 PM", "8pm" -> "8:00 PM"
export function autoFormatTime(input) {
  if (!input || typeof input !== 'string') return input;
  const raw = input.trim();
  if (!raw) return '';

  const lower = raw.toLowerCase().replace(/\s+/g, '');
  let period = '';
  if (lower.includes('pm')) period = 'PM';
  else if (lower.includes('am')) period = 'AM';

  const numOnly = lower.replace(/[^\d]/g, '');
  if (!numOnly) return raw;

  let hour = 0;
  let min = 0;

  if (numOnly.length === 1 || numOnly.length === 2) {
    hour = parseInt(numOnly, 10);
    min = 0;
  } else if (numOnly.length === 3) {
    hour = parseInt(numOnly.slice(0, 1), 10);
    min = parseInt(numOnly.slice(1), 10);
  } else if (numOnly.length === 4) {
    hour = parseInt(numOnly.slice(0, 2), 10);
    min = parseInt(numOnly.slice(2), 10);
  } else {
    return raw;
  }

  // Handle 24-hour time format (e.g. 2030 -> 8:30 PM)
  if (hour >= 13 && hour <= 23) {
    hour = hour - 12;
    period = 'PM';
  } else if (hour === 0) {
    hour = 12;
    if (!period) period = 'AM';
  } else if (hour === 12) {
    if (!period) period = 'PM';
  }

  // Default period for dining hours (1 to 10 is evening PM, 11 to 12 is lunch AM/PM)
  if (!period) {
    if (hour >= 1 && hour <= 10) {
      period = 'PM';
    } else {
      period = 'AM';
    }
  }

  if (min > 59) min = 59;
  const formattedMin = min < 10 ? `0${min}` : `${min}`;

  return `${hour}:${formattedMin} ${period}`;
}
