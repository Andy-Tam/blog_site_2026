export function formatDate(date: Date, _targetFormat = "yyyy-MM-dd HH:mm") {
  return new Date(date).toLocaleString();
}
