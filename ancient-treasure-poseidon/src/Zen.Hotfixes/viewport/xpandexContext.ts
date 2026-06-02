module Zen {

    /**
     * Container of all relevant data for Xpandex calculations
     */
    export class XpandexContext {

        /**
         * The render to perform the calculations on
         */
        public renderer: IRenderer;

        /**
         * The resolution, or pixel ratio, of the renderer
         */
        public resolution: number;

        /**
         * TRUE if it is actually portrait mode
         */
        public isPortrait: boolean;

        /**
         * TRUE if it is a mobile device
         */
        public isMobile: boolean;

        /**
         * The game area dimensions
         */
        public gameAreaDimensions: Vector2;

        /**
         * The renderer dimensions, NOT adjusted by pixel depth
         */
        public canvasPhysicalSize: Vector2;

        /**
         * The actual screen dimensions, adjusted by pixel depth
         */
        public canvasVirtualSize: Vector2;

        /**
         * The X/Y offset to use only in portrait mode
         */
        public portraitOffset: Vector2;

        /**
         * The scaling factor to use only in portrait mode
         */
        public portraitScale: number;

        /**
         * The padding rectangle for the "safe area"
         */
        public safeArea: Padding;

        /**
         * The padding rectangle for the "viewport offset"
         */
        public viewportOffset: Padding;

        /**
         * The final calculated X/Y offset
         */
        public finalOffset: Vector2 = new Vector2( 0, 0 );

        /**
         * The final calculated scale
         */
        public finalScale: number = 1.0;

        /**
         * TRUE to force landscape dimensions
         * 
         * Used by console dialogs, such as free games
         */
        public forceLandscape: boolean = false;

        /**
         * Returns the canvas width
         */
        public get canvasWidth(): number {
            return this.canvasPhysicalSize.x;
        }

        /**
         * Returns the canvas height
         */
        public get canvasHeight(): number {
            return this.canvasPhysicalSize.x;
        }

        /**
         * Returns the game area width, adjusted for orientation
         */
        public get gameWidth(): number {
            return (
                ( this.isMobile && this.isPortrait && !this.forceLandscape ) ?
                    this.gameAreaDimensions.height :
                    this.gameAreaDimensions.width
            );
        }

        /**
         * Returns the game area height, adjusted for orientation
         */
        public get gameHeight(): number {
            return (
                !( this.isMobile && this.isPortrait && !this.forceLandscape ) ?
                    this.gameAreaDimensions.height :
                    this.gameAreaDimensions.width
            );
        }
    }
}
