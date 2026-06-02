/// <reference path="xpandexContext.ts" />
/// <reference path="../../Zen/src/behaviors/xpandex/viewportMessages.ts" />

module Zen {

    /**
     * A behavior that flags and moves an object and it's content into the xpandex positioning space.
     */
    export abstract class BasePositioningBehavior extends Zen.BaseBehavior {

        // Detect a renderer change
        private _prevRenderWidth: number;
        private _prevRenderHeight: number;
        private _timerName: string;

        /**
         * The scale factor the console uses when it's a phone
         */
        protected _scaleFactorPhone: number;

        /**
         * The scale factor the console uses when it's a tablet
         */
        protected _scaleFactorTablet: number;

        /**
         * Reference to the current renderer
         */
        protected _renderer: IRenderer;

        /**
         * The width of the game area when at default resolution and scale
         * Defaults to game width
         */
        public gameAreaWidth: number;

        /**
         * The height of the game area when at default resolution and scale
         * Defaults to game height
         */
        public gameAreaHeight: number;

        /**
         * Creates a Xpandex behavior
         * @param config The configuration to be used for this component.
         */
        public constructor( config: BasePositioningBehaviorConfig ) {
            super( config );

            this.gameAreaWidth = Zen.Engine.game.gameConfig.defaultWidth;
            this.gameAreaHeight = Zen.Engine.game.gameConfig.defaultHeight;

            this._scaleFactorPhone = config.scaleFactorPhone;
            this._scaleFactorTablet = config.scaleFactorTablet;

            this._timerName = this.name + "_Timer";
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            this._renderer = undefined;
            super.destroy();
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( owner, components, behaviors );

            if ( !( this.owningGameObject ) ) {
                throw new Error( `XpandexCompatibilityBehavior (${ this.name }) must be a gameObject or a child of a gameObject.` );
            }

            this._renderer = Zen.RenderManager.getRenderer();

            this.subscribe( SystemMessage.WINDOW_SIZE_CHANGED, this.onSetPositionMessage.bind( this ) );
            this.subscribe( FullscreenMessage.ENTERED, this.onSetPositionMessage.bind( this ) );
            this.subscribe( FullscreenMessage.EXITED, this.onSetPositionMessage.bind( this ) );
            this.subscribe( ClientServiceMessage.GAME_READY, this.onSetPositionMessage.bind( this ) );
            this.subscribe( ClientServiceMessage.LOAD_COMPLETE, this.onSetPositionMessage.bind( this ) );
            this.subscribe( ViewportMessage.RECALCULATE, this.onSetPositionMessage.bind( this ) );
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();
            Zen.Message.post( ViewportMessage.RECALCULATE );
        }

        /**
         * Picks up messages when window size has changed
         * @param message - expects a broadcast message of the WindowSizeChanged format
         */
        public onSetPositionMessage( message: IMessage ): boolean {
            this.setPosition();

            // on iOS devices it does a second resize, but Titan currently doesn't send the event.
            // If we're lucky, this may be removed in future.
            if (
                ( DeviceCapabilities.detectedOperatingSystem === OperatingSystem.IOS ) &&
                !TimerManager.timerExists( this._timerName )
            ) {
                TimerManager.startTimer( this._timerName, 0.5, this.setPosition.bind( this, true ) );
            }

            return true;
        }

        /**
         * Places the game area in such a way as to fill the screen and center properly
         */
        public abstract setPosition( fromTimer?: boolean ): void;

        /**
         * Performs update routines on this behavior.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public update( dt: number ): void {
            super.update( dt );

            if ( Utilities.exists( this._renderer ) ) {
                if (
                    ( this._prevRenderWidth !== this._renderer.width ) ||
                    ( this._prevRenderHeight !== this._renderer.height )
                ) {
                    this._prevRenderWidth = this._renderer.width;
                    this._prevRenderHeight = this._renderer.height;
                    this.setPosition();
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public abstract clone(): Zen.IBehavior;

        /**
         * Create the context to be used for calculations.
         *
         * Child classes can derive from this and set the respective "topSpacing" and "bottomSpacing" values
         * in the context so the calculation can continue.
         * @returns the Xpandex context
         */
        protected createContext(): XpandexContext {
            let context: XpandexContext = new XpandexContext();

            context.renderer = this._renderer;
            context.resolution = this._renderer.resolution;

            context.gameAreaDimensions = new Vector2( this.gameAreaWidth, this.gameAreaHeight );

            context.canvasPhysicalSize = new Vector2( this._renderer.width, this._renderer.height );

            context.canvasVirtualSize = new Vector2(
                ( context.canvasPhysicalSize.x * context.resolution ),
                ( context.canvasPhysicalSize.y * context.resolution )
            );

            context.isMobile = ( DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE );
            context.isPortrait = ( context.isMobile && ( DeviceCapabilities.getDeviceOrientation() === Zen.Orientation.PORTRAIT ) );

            context.safeArea = Zen.DataManager.getValue<Padding>( ViewportData.SAFE_AREA );

            return context;
        }
    }
}