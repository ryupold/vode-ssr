import { Browser } from "happy-dom";
import { setTimeout as nodeSetTimeout } from "node:timers";
import { ForwardedRequest, RequestBasedRenderOptions, DEFAULT_WINDOW } from "./types";
import { getWindowSettings } from "./window";

/** 
 * Render given `req.url` by fetching it inside a happy-dom Window.
 * This method of rendering is independent of vode and can be used
 * with any page. 
 * NOTE: options.ssrHeader is always added to the request headers
 */
export async function renderURL(
    options: RequestBasedRenderOptions, 
    req: ForwardedRequest
): Promise<string> {
    const requestURL = toAbsoluteUrl(options, req.url);

    const settings = getWindowSettings(options);
    const browser = new Browser({
        settings: {
            ...settings,
            fetch: {
                ...settings.fetch,
                requestHeaders: [
                    { url: requestURL, headers: { ...req.headers, ...options.ssrHeader } },
                ],
            },
            navigation: {
                ...settings.navigation,
                disableMainFrameNavigation: false,
            },
        },
    });

    try {
        const page = browser.newPage();
        const deadline = performance.now() + (options.timeoutMs ?? DEFAULT_WINDOW.timeoutMs);

        await Promise.race([
            page.goto(requestURL),
            sleep(Math.max(0, deadline - performance.now())),
        ]);

        await Promise.race([
            page.waitUntilComplete().catch(() => undefined),
            sleep(Math.max(0, deadline - performance.now())),
        ]);

        return fixRelativeUrls(options.baseUrl, page.content);
    } finally {
        await browser.close();
    }
}


function toAbsoluteUrl(options: RequestBasedRenderOptions, input: string): string {
    if (input.startsWith("http://") || input.startsWith("https://")) return input;
    return `${options.baseUrl}${input.startsWith("/") ? "" : "/"}${input}`;
}

function fixRelativeUrls(baseUrl: string, html: string): string {
    return html
        .replace(/ src="(?!http:|https:)\/?([^"]+)"/g, ` src="${baseUrl}/$1"`)
        .replace(/ href="(?!http:|https:)\/?([^"]+)"/g, ` href="${baseUrl}/$1"`);
}


const sleep = (ms: number) => new Promise<void>((resolve) => nodeSetTimeout(resolve, ms));
