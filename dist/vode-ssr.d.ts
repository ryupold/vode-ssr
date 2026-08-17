import { AsPatchable } from '@ryupold/vode';
import { Patch } from '@ryupold/vode';
import { Vode } from '@ryupold/vode';

export declare const DEFAULT_SHELL: ShellOptions;

export declare const DEFAULT_WINDOW: {
    timeoutMs: number;
    width: number;
    height: number;
};

export declare type ForwardedRequest = {
    url: string;
    headers?: Record<string, string>;
};

/** defines what type of browser is used for rendering */
export declare type RenderOptions = SettleOptions & {
    /**
     * simulated window size for the ssr renderer
     */
    windowSize?: {
        width: number;
        height: number;
    };
    /** prefered color scheme */
    prefersColorScheme?: "dark" | "light" | 'system';
    /** what type of media is this browser (default: all)  */
    browserMediaType?: string;
    userAgent?: string;
    /** extra happy-dom settings, shallow-merged over the SSR defaults. */
    happyDomSettings?: Record<string, unknown>;
};

/**
 * Render given `req.url` by fetching it inside a happy-dom Window.
 * This method of rendering is independent of vode and can be used
 * with any page.
 * NOTE: options.ssrHeader is always added to the request headers
 */
export declare function renderURL(options: RequestBasedRenderOptions, req: ForwardedRequest): Promise<string>;

/**
 * render given vode ui inside a html shell document.
 * returns either the full rendered html or a subtrees outerHTML targeted
 * by `ShellBasedRenderOptions.shell.extractSelector`
 */
export declare function renderVodeApp<S extends object>(options: ShellBasedRenderOptions, state: S, view: (s: AsPatchable<S>) => Vode<AsPatchable<S>>, initialPatches?: Patch<AsPatchable<S>>[]): Promise<string>;

export declare type RequestBasedRenderOptions = RenderOptions & {
    /** the host url (backend which serves the static files) */
    baseUrl: string;
    /**
     * header(s) which will be appended to the loopback request
     * skip ssr when detecting this header on the file server side
     */
    ssrHeader: Record<string, string>;
};

export declare type SettleOptions = {
    /**
     * maximum amount of ms the rendering can take
     * (until all effects have settled)
     */
    timeoutMs?: number;
};

export declare type ShellBasedRenderOptions = RenderOptions & {
    /** if not set @see DEFAULT_SHELL will be used */
    shell?: ShellOptions;
};

export declare type ShellOptions = {
    /** html scaffold to use as document */
    html: string;
    /** this becomes the root of the vode app */
    containerSelector: string;
    /** get this selectors outerHTML after rendering has settled.
     * otherwise returnes the full HTML */
    extractSelector?: string;
};

export { }
