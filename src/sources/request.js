/**
 * `fetch` that fails on any answer but 2xx, with the server's own words.
 *
 * @param {string} url
 * @param {RequestInit & { fetch?: typeof fetch }} [options]
 */
export async function request(url, options = {}) {
    const { fetch: fetchFn = globalThis.fetch, ...init } = options;
    const response = await fetchFn(url, init);
    if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`${new URL(url).host} answered ${response.status}: ${reason(text) || response.statusText}`);
    }
    return response;
}

function reason(text) {
    try {
        return JSON.parse(text).message ?? "";
    } catch {
        return text.slice(0, 200);
    }
}
