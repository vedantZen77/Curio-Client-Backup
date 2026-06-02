
module Zen {

    /**
     * Represents the configuration for a renderer.
     */
    export interface IRendererConfig {

        /**
         * The name of this renderer.
         */
        name: string;

        /**
         * The name of the HTML canvas element to be retrieved and used as the render target for this renderer.
         */
        elementName: string;

        /**
         * Indicates whether this renderer contains a transparency buffer or not.
         */
        transparent: boolean;

        /**
         * Indicates whether or not to perform anti-aliasing.
         */
        antiAlias: boolean;

        /**
         * Indicates if the viewport used by this renderer will automatically resize with the window.
         */
        autoResize: boolean;

        /**
         * Indicates whether or not to preserve the buffers until manually cleared or overwritten.
         */
        preserveDrawingBuffer: boolean;

        /**
         * The default width of this renderer.
         */
        width: number;

        /**
         * The default height of this renderer.
         */
        height: number;

        /**
         * Indicates if this renderer should occupy the full screen. Typically used for UI.
         */
        isFullScreen: boolean;

        /**
         * Indicates if the viewport uses an on canvas xpandex style of scaling.  Over-rides all other positioning 
         * and scaling settings when set to true
         */
        xpandex: boolean;

        /**
         * If true indicates that the size, as set by width and height (or from canvas settings) are absolute and canvas
         * resizing to match screen space or logical game space should not occur. This is different than autoResize which
         * is a setting to indicate if the viewport should scale itself when the window size changes.
         * Default: false
         */
        isSizeAbsolute: boolean;

        /**
         * The background color to use on the canvas
         */
        backgroundColor?: string;

        /**
         * Populates this renderer's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        populateFromJson( jsonConfiguration: any ): void;
    }
}