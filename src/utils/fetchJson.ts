export async function parseJsonResponse<T = any>(response: Response): Promise<T> {
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const isJson = contentType.includes('application/json');

  if (!response.ok || !isJson) {
    const rawText = await response.text();
    const looksLikeHtml = /^\s*<!doctype|^\s*<html/i.test(rawText) || contentType.includes('text/html');
    const preview = rawText.trim().slice(0, 600);

    if (!isJson) {
      throw new Error(
        `Expected JSON response from ${response.url || 'server'} (HTTP ${response.status}), but received ${
          looksLikeHtml ? 'HTML' : contentType || 'non-JSON content'
        }. Raw response: ${preview || '(empty response body)'}`
      );
    }

    let structuredError = '';
    try {
      const parsed = JSON.parse(rawText);
      if (parsed && typeof parsed.error === 'string' && parsed.error.trim()) {
        structuredError = parsed.error.trim();
      } else if (parsed && typeof parsed.message === 'string' && parsed.message.trim()) {
        structuredError = parsed.message.trim();
      }
    } catch {
      // Ignore parse failure on error body and include raw text below
    }

    throw new Error(
      structuredError ||
        `Request to ${response.url || 'server'} failed with HTTP ${response.status} ${response.statusText}. Raw response: ${
          preview || '(empty response body)'
        }`
    );
  }

  return (await response.json()) as T;
}
