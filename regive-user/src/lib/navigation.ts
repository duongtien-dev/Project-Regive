export function getLocalRedirect(value: string | null, fallback = '/me/dashboard'): string {
  if (!value?.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(value)) return fallback;
  return value;
}
