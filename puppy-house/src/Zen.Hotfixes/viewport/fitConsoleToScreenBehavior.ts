/// <reference path="basePositioningBehavior.ts" />
/// <reference path="fitConsoleToScreenBehaviorConfig.ts" />

module Zen.Console {

    /**
     * Fits the console to the screen by adjusting its width to match the screen width.
     * 
     * This only gets caLLed when the game is running in MOBILE mode
     */
    export class FitConsoleToScreenBehavior extends BasePositioningBehavior {

        private _consoleChildren: string[];
        private _contentChildren: Dictionary<IFitConsoleContentChildSettings>;
        private _contentName: string;
        private _consoleName: string;
        private _consoleFreeGamesName: string;
        private _consoleBottomBarName: string;
        private _consoleIntroScreenName: string;
        private _bottomBarHeightPortrait: number;
        private _bottomBarHeightLandscape: number;
        private _menuName: string;
        private _menuHeight: number;
        private _menuHeightPortrait: number;
        private _gapExtrusion: number;
        private _consoleBarBackgroundName: string;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: FitConsoleToScreenBehaviorConfig ) {
            super( config );

            this._consoleChildren = config.consoleChildren;
            this._contentChildren = config.contentChildren;
            this._contentName = config.contentName;
            this._consoleName = config.consoleName;
            this._consoleFreeGamesName = config.consoleFreeGamesName;
            this._consoleBottomBarName = config.consoleBottomBarName;
            this._consoleIntroScreenName = config.consoleIntroScreenName;
            this._bottomBarHeightPortrait = config.bottomBarHeightPortrait;
            this._bottomBarHeightLandscape = config.bottomBarHeightLandscape;
            this._menuName = config.menuName;
            this._menuHeight = config.menuHeight;
            this._menuHeightPortrait = config.menuHeightPortrait;
            this._gapExtrusion = config.gapExtrusion;
            this._consoleBarBackgroundName = config.consoleBarBackgroundName;
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public setPosition( fromTimer?: boolean ): boolean {
            const uiContainer: UIPanel = this.owningGameObject as UIPanel;
            const mobileContent: UIPanel = uiContainer.getObject( this._contentName ) as UIPanel;
            const mobileMenu: UIPanel = uiContainer.getObject( this._menuName ) as UIPanel;
            const mobileConsole: UIPanel = uiContainer.getObject( this._consoleName ) as UIPanel;
            let mobileFreeGames: UIPanel;
            if ( Zen.Utilities.exists( this._consoleFreeGamesName ) ) {
                mobileFreeGames = uiContainer.getObject( this._consoleFreeGamesName ) as UIPanel;
            }
            const mobileBottomBar: UIPanel = uiContainer.getObject( this._consoleBottomBarName ) as UIPanel;
            let mobileIntroScreen: UIPanel;
            if ( Zen.Utilities.exists( this._consoleIntroScreenName ) ) {
                mobileIntroScreen = uiContainer.getObject( this._consoleIntroScreenName ) as UIPanel;
            }
            const consoleBackgroundBar: UIPanel = uiContainer.getObject( this._consoleBarBackgroundName ) as UIPanel;

            let context = this.createContext();

            const canvasWidth = context.canvasPhysicalSize.width;
            const canvasHeight = context.canvasPhysicalSize.height;

            // Check if we're in free games
            const isFreeGames: boolean = ( Zen.DataManager.getValue( Zen.Console.ConsoleOptions.CURRENT_MODE ) === "free" );

            // Get menu height for current orientation
            const menuHeight = ( context.isPortrait ? this._menuHeightPortrait : this._menuHeight );

            const consoleScaleFactor = (
                ( DeviceCapabilities.deviceType === DeviceType.TABLET ) ?
                    this._scaleFactorTablet :
                    this._scaleFactorPhone
            );

            const xScale = ( canvasWidth / context.gameWidth );
            const yScale = ( canvasHeight / context.gameHeight );

            const smallestScale = Math.min( xScale, yScale );
            context.finalScale *= smallestScale;

            const workingWidth = ( canvasWidth - context.safeArea.left - context.safeArea.right );
            const workingHeight = ( canvasHeight - context.safeArea.top - context.safeArea.bottom );

            // Position, accounting for top edge
            uiContainer.transform.position.x = Math.floor( context.safeArea.left );
            uiContainer.transform.position.y = Math.floor( context.safeArea.top );
            uiContainer.size.width = Math.floor( workingWidth / context.finalScale ) + ( this._gapExtrusion * 2 );
            uiContainer.size.height = Math.floor( workingHeight / context.finalScale ) + ( this._gapExtrusion * 2 );
            uiContainer.transform.scale.setValues( context.finalScale, context.finalScale, context.finalScale );
            uiContainer.invalidate();

            // Set free games width
            if ( mobileFreeGames !== undefined ) {
                mobileFreeGames.size.width = uiContainer.size.width;
            }

            // Fit bottom bar
            mobileBottomBar.size.width = uiContainer.size.width;
            mobileBottomBar.size.height = Math.floor(
                ( context.isPortrait ? this._bottomBarHeightPortrait : this._bottomBarHeightLandscape ) * consoleScaleFactor
            );
            mobileBottomBar.invalidate();

            // Account for free games bar in bottom bar
            if ( mobileFreeGames !== undefined ) {
                if ( isFreeGames && context.isPortrait ) {
                    mobileBottomBar.size.height += mobileFreeGames.size.height;
                }
            }

            // Fit mobile console to ui container
            mobileConsole.size.width = uiContainer.size.width;
            mobileConsole.invalidate();

            // Fit configured console children widths to ui container
            for ( const childName of this._consoleChildren ) {
                const child: UIPanel = mobileConsole.getObject( childName ) as UIPanel;
                child.size.width = uiContainer.size.width;
                child.invalidate();
            }

            // Derive content height
            const mobileBottomBarHeight = ( mobileBottomBar !== undefined ) ? mobileBottomBar.size.height : 0;
            const mobileContentHeight = uiContainer.size.height - mobileBottomBarHeight - menuHeight;

            // Fit mobile content to ui container
            mobileContent.transform.position.x = -this._gapExtrusion;
            mobileContent.size.width = uiContainer.size.width;
            mobileContent.size.height = mobileContentHeight + ( this._gapExtrusion * 2 );
            mobileContent.invalidate();

            // Fit content children
            for ( const contentChildName of Object.keys( this._contentChildren ) ) {
                const uiChild: UIControl = mobileContent.getObject( contentChildName ) as UIControl;

                // If we didn't find the child, throw an error unless it was marked as optional.
                if ( uiChild === undefined ) {
                    if ( this._contentChildren[contentChildName].optional ) {
                        continue;
                    } else {
                        throw new Error( "FitConsoleToScreenBehavior " + this.name + " configured with missing content child " + contentChildName );
                    }
                }

                let horizontalFit: string = this._contentChildren[contentChildName].horizontalFit;
                let verticalFit: string = this._contentChildren[contentChildName].verticalFit;

                switch ( horizontalFit ) {
                    case ConsoleFittingMode.FULL:
                        uiChild.size.width = uiContainer.size.width;
                        break;
                    case ConsoleFittingMode.CONTENT:
                        uiChild.size.width = mobileContent.size.width;
                        break;
                }

                switch ( verticalFit ) {
                    case ConsoleFittingMode.FULL:
                        uiChild.size.height = uiContainer.size.height;
                        break;
                    case ConsoleFittingMode.BOTTOM:
                        uiChild.size.height = uiContainer.size.height;
                        break;
                    case ConsoleFittingMode.MENU:
                        uiChild.size.height = mobileContent.size.height;
                        break;
                    case ConsoleFittingMode.CONTENT:
                        uiChild.size.height = mobileContent.size.height + mobileMenu.size.height;
                        break;
                }

                uiChild.invalidate();
            }

            // Set positions in lieu of flow
            mobileMenu.transform.position.x = -this._gapExtrusion;
            mobileMenu.transform.position.y = ( mobileContent.transform.position.y + mobileContent.size.height - this._gapExtrusion );
            mobileMenu.size.width = uiContainer.size.width;
            mobileMenu.size.height = menuHeight - ( this._gapExtrusion * 2 );
            mobileMenu.invalidate();

            if ( mobileBottomBar !== undefined ) {
                mobileBottomBar.transform.position.y = uiContainer.size.height - mobileBottomBar.size.height;
            }
            if ( mobileIntroScreen !== undefined ) {
                mobileIntroScreen.transform.position.y = mobileBottomBar.transform.position.y;
            }

            // Set bottom bar size
            consoleBackgroundBar.transform.position.x = -this._gapExtrusion;
            consoleBackgroundBar.transform.position.y = (
                ( mobileBottomBar !== undefined ) ? mobileBottomBar.transform.position.y : uiContainer.size.height
            ) - this._gapExtrusion;

            consoleBackgroundBar.size.width = uiContainer.size.width;
            consoleBackgroundBar.size.height = (
                Math.floor( mobileBottomBar.size.height + ( context.safeArea.bottom / context.finalScale ) ) +
                ( this._gapExtrusion * 2 )
            );
            consoleBackgroundBar.invalidate();

            // Post UI_FITTED message
            Message.postPriority( "UI_FITTED_PRIORITY" );
            Message.post( "UI_FITTED" );

            return true;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new FitConsoleToScreenBehavior( this._config as FitConsoleToScreenBehaviorConfig );
        }

        /**
         * Create the context to be used for calculations.
         * 
         * This is more or less copied from the Xpandex behavior
         */
        protected createContext(): XpandexContext {
            let context: XpandexContext = super.createContext();

            // This is the only thing that's actually changed compared to the XpandexBehavior... it reflects the
            // actual edge-to-edge size of the canvas so that the console can anchor correctly.
            if ( context.isPortrait && !context.forceLandscape ) {
                context.canvasVirtualSize = new Vector2(
                    context.gameAreaDimensions.y + ( context.finalOffset.x * 2 ),
                    context.gameAreaDimensions.x + ( context.finalOffset.y * 2 )
                );
            } else {
                context.canvasVirtualSize = new Vector2(
                    context.gameAreaDimensions.x + ( context.finalOffset.x * 2 ),
                    context.gameAreaDimensions.y + ( context.finalOffset.y * 2 )
                );
            }

            return context;
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        FitConsoleToScreenBehaviorConfig,
        FitConsoleToScreenBehavior,
        "fitConsoleToScreen"
    ) );
}
