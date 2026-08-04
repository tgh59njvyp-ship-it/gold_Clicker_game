export function formatNumber(value: number, precision: number = 2): string {
  if (value === 0) return '0';
  if (!isFinite(value)) return '∞';
  if (value < 0) return '-' + formatNumber(-value, precision);
  if (value < 1000) return value.toLocaleString('en-US', { maximumFractionDigits: precision });

  let exp = Math.floor(Math.log10(value));
  let mantissa = value / Math.pow(10, exp);
  let formattedMantissa = parseFloat(mantissa.toFixed(precision));

  if (formattedMantissa >= 10) {
    formattedMantissa = 1;
    exp += 1;
  }

  if (formattedMantissa === 1) {
    return `10^${exp}`;
  }
  return `${formattedMantissa} × 10^${exp}`;
}

export function formatInfinityValue(val: number, tier: 1 | 2 | 3 | 4 = 1): string {
  const symbol = tier === 1 ? '∞' : tier === 2 ? '∞²' : tier === 3 ? '∞³' : '∞^∞';
  return `${formatNumber(val)} ${symbol}`;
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
