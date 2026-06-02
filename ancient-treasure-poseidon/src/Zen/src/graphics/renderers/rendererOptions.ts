module Zen {

    /**
     * Options for renderer creation.
     */
    export class RendererOptions {

        /**
         * The canvas element used by the renderer.
         */
        public view: HTMLCanvasElement;

        /**
         * Whether the renderer is transparent or not.
         */
        public transparent: boolean;

        /**
         * Whether anti-aliasing is used for the renderer.
         */
        public antialias: boolean;

        /**
         * Whether the renderer auto-resizes.
         */
        public autoResize: boolean;

        /**
         * FXAA is unsupported by WebGl and therefore not used.
         */
        public forceFXAA: boolean;

        /**
         * Should the canvas be cleared before rendering?
         */
        public clearBeforeRender: boolean;

        /**
         * Affects whether or not the contents of the stencil buffer are retained after rendering.
         */
        public preserveDrawingBuffer: boolean;

        /**
         * The resolution of the canvas.
         */
        public resolution: number;

        /**
         * If true the renderer adapter will Math.floor() x/y values when rendering, stopping pixel interpolation.
         * This is handy for crisp pixel art and speed on legacy devices.
         */
        public roundPixels: boolean;
    }
}