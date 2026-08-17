import { Patch, PatchableState } from "@ryupold/vode";

export type RequestBasedRenderOptions = RenderOptions & {
    /** the host url (backend which serves the static files) */
    baseUrl: string;

    /**
     * header(s) which will be appended to the loopback request
     * skip ssr when detecting this header on the file server side
     */
    ssrHeader: Record<string, string>;
};

export type ShellBasedRenderOptions = RenderOptions & {
    /** if not set @see DEFAULT_SHELL will be used */
    shell?: ShellOptions,
}

/** defines what type of browser is used for rendering */
export type RenderOptions = SettleOptions & {
    /**
     * simulated window size for the ssr renderer
     */
    windowSize?: { width: number; height: number };

    /** prefered color scheme */
    prefersColorScheme?: "dark" | "light" | 'system';

    /** what type of media is this browser (default: all)  */
    browserMediaType?: string,

    userAgent?: string,

    /** extra happy-dom settings, shallow-merged over the SSR defaults. */
    happyDomSettings?: Record<string, unknown>;
};

export type SettleOptions = {
    /**
     * maximum amount of ms the rendering can take
     * (until all effects have settled)
     */
    timeoutMs?: number;
}

export type ForwardedRequest = {
    url: string;
    headers?: Record<string, string>;
};

export type ShellOptions = {
    /** html scaffold to use as document */
    html: string;

    /** this becomes the root of the vode app */
    containerSelector: string;

    /** get this selectors outerHTML after rendering has settled.
     * otherwise returnes the full HTML */
    extractSelector?: string;
};

export const DEFAULT_SHELL: ShellOptions = {
    html: `<!DOCTYPE html>
    <html>
        <head><meta charset="utf-8"></head>
        <body>
            <div></div>
        </body>
    </html>`,
    containerSelector: 'body > div:first-of-type',
};

export const DEFAULT_WINDOW = {
    timeoutMs: 10000,
    width: 1024,
    height: 768,
}