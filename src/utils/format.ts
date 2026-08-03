export function formatNumber(value: number, precision: number = 2): string {
  if (value === 0) return '0';
  if (value < 0) return '-' + formatNumber(-value, precision);
  if (value < 1000) return value.toLocaleString('en-US', { maximumFractionDigits: precision });

  const suffixes = [
    '', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'
  ];

  const i = Math.floor(Math.log10(value) / 3);
  if (i >= suffixes.length) {
    return value.toExponential(2);
  }

  const formatted = (value / Math.pow(10, i * 3)).toFixed(precision);
  return `${formatted}${suffixes[i]}`;
}

export function formatTime(seconds: number): string {
  if (seconds <= 0) return '0s';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hrs > 0) {
    return `${hrs}h ${mins}m ${secs}s`;
  }
  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `${secs}s`;
}
