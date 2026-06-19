export const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzKZXadIh6XZF-B4zFSgtlzz_OHlG5jMRtAAEtmsEE_PazJTJCIRzDMPkZ2-oYu6SzVUg/exec';

export async function gsApi(params: Record<string, string>): Promise<any> {
  if (!SCRIPT_URL) throw new Error('Google Sheet URL is not configured.');

  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${SCRIPT_URL}?${qs}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return res.json();
}

export function checkConnection(): boolean {
  return Boolean(SCRIPT_URL);
}

export function getScriptUrl(): string {
  return SCRIPT_URL;
}
