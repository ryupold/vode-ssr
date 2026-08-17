import { setTimeout as nodeSetTimeout } from "node:timers";
import { app, type AsPatchable, type ContainerNode, type Patch, type Vode } from "@ryupold/vode";
import { ShellBasedRenderOptions, SettleOptions, DEFAULT_SHELL, DEFAULT_WINDOW } from "./types";
import { Window } from "happy-dom";
import { getWindowSettings } from "./window";

/** 
 * render given vode ui inside a html shell document.
 * returns either the full rendered html or a subtrees outerHTML targeted
 * by `ShellBasedRenderOptions.shell.extractSelector`
 */
export async function renderVodeApp<S extends object>(
    options: ShellBasedRenderOptions,
    state: S,
    view: (s: AsPatchable<S>) => Vode<AsPatchable<S>>,
    initialPatches: Patch<AsPatchable<S>>[] = [],
): Promise<string> {
    const window = new Window({
        width: options.windowSize?.width || DEFAULT_WINDOW.width,
        height: options.windowSize?.height || DEFAULT_WINDOW.height,
        
        settings: {
            ...getWindowSettings(options),
        }
    });

    seedShell(window, options.shell?.html ?? DEFAULT_SHELL.html);

    const selector = options.shell?.containerSelector ?? DEFAULT_SHELL.containerSelector;
    const container = window.document.querySelector(selector) as ContainerNode | null;
    if (!container) throw new Error(`renderDocument: no element matched "${selector}" in the shell`);

    app(container, state, view, ...initialPatches);
    await waitForSettled(window, { timeoutMs: options.timeoutMs });

    if(typeof options.shell?.extractSelector === 'string')
    {
        const resultHTML = window.document.querySelector(options.shell.extractSelector)?.outerHTML;
        if(!resultHTML) throw new Error(`renderDocument: could not find extraction selector "${ options.shell.extractSelector }" in rendered document`);
        return resultHTML;
    }

    return "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
    
}

/** transfers eventual attributes set on <html> tag into isolated environment */
function seedShell(window: Window, html: string): void {
    const openTag = /<html([^>]*)>/i.exec(html);
    const attributes = (openTag?.[1] ?? "").trim();
    const inner = html
        .replace(/^[\s\S]*?<html[^>]*>/i, "")
        .replace(/<\/html>[\s\S]*$/i, "");

    for (const attr of attributes.matchAll(/([a-z0-9_-]+)="([^"]*)"/gi)) {
        window.document.documentElement.setAttribute(attr[1], attr[2]);
    }
    window.document.documentElement.innerHTML = inner;
}

async function waitForSettled(window: Window, options?: SettleOptions): Promise<void> {
    const timeoutMs = options?.timeoutMs ?? DEFAULT_WINDOW.timeoutMs;
    const deadline = Date.now() + timeoutMs;

    while (Date.now() < deadline) {
        await Promise.race([
            window.happyDOM.waitUntilComplete().catch(() => console.log(`renderShell: timeout (${options?.timeoutMs}ms)`)),
            delay(Math.max(0, deadline - Date.now())),
        ]);       

        await delay(10);
    }
}

const delay = (ms: number) => new Promise<void>((resolve) => (nodeSetTimeout || setTimeout)(resolve, ms));