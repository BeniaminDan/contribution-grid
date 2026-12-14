import { readFileSync } from "node:fs";

export function fixture(name) {
    const text = readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");
    return name.endsWith(".json") ? JSON.parse(text) : text;
}

/** A fetch that answers from a list and remembers what it was asked. */
export function fakeFetch(answer) {
    const calls = [];
    const fn = async (url, init = {}) => {
        calls.push({ url, init });
        const { status = 200, body } = answer(url, init, calls.length - 1);
        const text = typeof body === "string" ? body : JSON.stringify(body);
        return new Response(text, { status });
    };
    fn.calls = calls;
    return fn;
}
