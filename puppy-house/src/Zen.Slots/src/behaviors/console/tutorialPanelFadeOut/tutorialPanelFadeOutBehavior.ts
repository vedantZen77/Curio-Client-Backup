module Zen.Console {

    /**
     * Tutorial panel fade out behavior
     */
    export class TutorialPanelFadeOutBehavior extends Zen.BaseBehavior {

        private _viewPort: any;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: TutorialPanelFadeOutBehaviorConfig ) {
            super( config );

            for ( const message of config.activateMessages ) {
                this.subscribe( message, this.onActivateMessage.bind( this ) );
            }

            for ( const message of config.deactivateMessages ) {
                this.subscribe( message, this.onDeactivateMessage.bind( this ) );
            }

            this.isActive = false;

            let viewportId = Zen.DataManager.getValue<string>( Zen.Data.Engine.VIEWPORT_ID );

            if ( viewportId !== undefined ) {
                this._viewPort = document.getElementById( viewportId );
            }
            if ( !Utilities.exists( this._viewPort ) ) {
                this._viewPort = window;
            }

            this._viewPort.addEventListener( "pointerup", this.onPointerUp.bind( this ), true );
            this._viewPort.addEventListener( "mouseup", this.onPointerUp.bind( this ), true );
            this._viewPort.addEventListener( "touchend", this.onPointerUp.bind( this ), true );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy() {
            super.destroy();

            this._viewPort.removeEventListener( "pointerup", this.onPointerUp, true );
            this._viewPort.removeEventListener( "mouseup", this.onPointerUp, true );
            this._viewPort.removeEventListener( "touchend", this.onPointerUp, true );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new TutorialPanelFadeOutBehavior( this._config as TutorialPanelFadeOutBehaviorConfig );
        }

        /**
         * Pointer up callback. Will post fade message if this behavior is active
         */
        protected onPointerUp(): void {
            if ( this.isActive ) {
                Zen.Message.postPriority( "TUTORIAL_PANEL_FADE" );
            }
        }

        /**
         * Called when this behavior should become active
         */
        protected onActivateMessage(): boolean {
            this.isActive = true;
            return true;
        }

        /**
         * Called when this behavior should become deactive
         */
        protected onDeactivateMessage(): boolean {
            this.isActive = false;
            return true;
        }
    }
}