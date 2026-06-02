/// <reference path="xpandexContext.ts" />
/// <reference path="../../Zen/src/behaviors/xpandex/viewportMessages.ts" />
/// <reference path="basePositioningBehavior.ts" />
/// <reference path="xpandexCompatibilityBehaviorConfig.ts" />

module Zen {

    /**
     * A behavior that flags and moves an object and it's content into the xpandex positioning space.
     */
    export class XpandexCompatibilityBehavior extends BasePositioningBehavior {

        // Baseline size of the console bar used in mobile
        // Needed here to place the game area above the console bar in mobile without ever dipping into it
        private _bottomBarHeightPortrait: number;
        private _bottomBarHeightLandscape: number;

        /**
         * When true,  the content of this xpandex expects to use width*height as a target ratio to fill the screen always
         * When false, the xpandex will use height*width when in portrait and width*height for desktop/landscape
         */
        private _alwaysFitLandscape: boolean;

        /**
         * Creates a Xpandex behavior
         * @param config The configuration to be used for this component.
         */
        public constructor( config: XpandexCompatibilityBehaviorConfig ) {
            super( config );

            this._bottomBarHeightPortrait = config.bottomBarHeightPortrait;
            this._bottomBarHeightLandscape = config.bottomBarHeightLandscape;
            this._alwaysFitLandscape = config.alwaysFitLandscape;
        }

        /**
         * Places the game area in such a way as to fill the screen and center properly
         */
        public setPosition(): void {
            if ( this._config && this.owningGameObject ) {
                let context: XpandexContext = this.calculatePositionAndScale();

                if ( Utilities.exists( context.finalScale ) && !isNaN( context.finalScale ) ) {
                    this.owningGameObject.transform.scale.setValues( context.finalScale, context.finalScale, context.finalScale );
                }

                if ( Utilities.exists( context.finalOffset ) ) {
                    this.owningGameObject.transform.position.setValues( context.finalOffset.x, context.finalOffset.y, 0 );
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new XpandexCompatibilityBehavior( this._config as XpandexCompatibilityBehaviorConfig );
        }

        /**
         * Calculates the position and scale.
         */
        protected calculatePositionAndScale(): XpandexContext {
            let context = this.createContext();

            // Find the device scale factor used by the console

            const canvasWidth = context.canvasPhysicalSize.width;
            const canvasHeight = context.canvasPhysicalSize.height;

            let extraSpaceX: number = context.safeArea.left;
            let extraSpaceY: number = context.safeArea.top;

            const workingWidth = ( canvasWidth - context.safeArea.left - context.safeArea.right );
            const workingHeight = ( canvasHeight - context.safeArea.top - context.safeArea.bottom );

            let consoleScaleFactor: number;
            let bottomBarHeight: number;

            if ( context.isMobile ) {
                consoleScaleFactor = (
                    ( DeviceCapabilities.deviceType === DeviceType.TABLET ) ?
                        this._scaleFactorTablet :
                        this._scaleFactorPhone
                );

                bottomBarHeight = ( context.isPortrait ?
                    this._bottomBarHeightPortrait :
                    this._bottomBarHeightLandscape
                );
            } else {
                consoleScaleFactor = 1.0;
                bottomBarHeight = 0.0;
            }

            bottomBarHeight *= consoleScaleFactor;

            const yBaseScale = ( workingHeight / context.gameHeight );

            let xScale = ( workingWidth / context.gameWidth );
            let yScale: number = (
                ( workingHeight - ( bottomBarHeight * yBaseScale ) ) /
                ( context.gameHeight - bottomBarHeight )
            );

            const smallestScale = Math.min( xScale, yScale );

            context.finalScale *= smallestScale;
            extraSpaceX += ( workingWidth - ( smallestScale * context.gameWidth ) ) / 2;
            extraSpaceY += (
                ( workingHeight - ( bottomBarHeight * yBaseScale ) ) -
                ( smallestScale * ( context.gameHeight - bottomBarHeight ) )
            ) / 2;

            // Set the offset to float the game area in the center of the view for width
            context.finalOffset = new Vector2( extraSpaceX, extraSpaceY );

            return context;
        }

        /**
         * Create the context to be used for calculations.
         * 
         * This is more or less copied from the Xpandex behavior
         */
        protected createContext(): XpandexContext {
            let context: XpandexContext = super.createContext();

            context.forceLandscape = this._alwaysFitLandscape;

            return context;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory(
        XpandexCompatibilityBehaviorConfig,
        XpandexCompatibilityBehavior,
        "xpandexCompatibility"
    ) );
}