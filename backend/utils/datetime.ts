export function formatDate(date: Date | string): string {
  if (!date) return '';

  // Convert to Date object if it's a string
  const d = typeof date === 'string' ? new Date(date) : date;

  // Format to 'YYYY-MM-DD HH:MM:SS'
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}
