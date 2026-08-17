import { BrowserErrorCaptureEnum, IOptionalBrowserSettings } from "happy-dom";
import { RenderOptions, DEFAULT_WINDOW } from "./types";

export function getWindowSettings(options: RenderOptions): IOptionalBrowserSettings {
    const settings: IOptionalBrowserSettings = {
        timer: { maxTimeout: options.timeoutMs ?? DEFAULT_WINDOW.timeoutMs },
        disableCSSFileLoading: true,
        enableImageFileLoading: false,
        disableJavaScriptFileLoading: false,
        enableJavaScriptEvaluation: true,
        disableComputedStyleRendering: true,
        handleDisabledFileLoadingAsSuccess: true,
        viewport: {
            width: options.windowSize?.width ?? DEFAULT_WINDOW.width,
            height: options.windowSize?.height ?? DEFAULT_WINDOW.height,
        },
        device: {
            mediaType: options.browserMediaType ?? 'all',
            prefersColorScheme: options.prefersColorScheme ?? 'system',
        },
        navigation: {
            disableMainFrameNavigation: true,
            disableFallbackToSetURL: true,
            disableChildPageNavigation: true,
            disableChildFrameNavigation: true,
        },
        errorCapture: BrowserErrorCaptureEnum.processLevel,
        module: {
            //TODO: research what i can do here
        },
    };

    if(typeof options.userAgent === 'string')
        settings.navigator = { userAgent: options.userAgent };

    return settings;
}