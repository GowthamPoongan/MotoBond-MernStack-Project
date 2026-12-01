export async function api(path, options = {}) {
  const { signal, headers, body, ...rest } = options;
  let response;
  try {
    response = await fetch('/api' + path, {
      ...rest, signal, credentials: 'same-origin',
      headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('The service could not be reached. Please try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw Object.assign(new Error(data?.message || 'The service is temporarily unavailable.'), { status: response.status });
  }
  return data;
}
