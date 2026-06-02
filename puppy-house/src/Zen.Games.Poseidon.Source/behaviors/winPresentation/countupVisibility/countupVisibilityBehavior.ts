module Game {

    /**
     * A behaviour which shows or hides an attached countup object given configured
     * messages. The hide messages can be ignored for configured game states.
     */
    export class CountupVisibilityBehavior extends Zen.BaseBehavior {

        private _showMessages: string[] = [];
        private _hideMessages: string[] = [];
        private _hideIgnoreStates: string[] = [];

        /**
         * Returns a new CountupVisibilityBehavior
         * @param config The configuration object of type CountupVisibilityBehaviorConfig
         */
        public constructor( config: CountupVisibilityBehaviorConfig ) {
            super( config );

            this._showMessages = config.showMessages;
            this._hideMessages = config.hideMessages;
            this._hideIgnoreStates = config.hideIgnoreStates;

            for ( let msg of this._showMessages ) {
                this.subscribe( msg, this.onShowMessage.bind( this ) );
            }

            for ( let msg of this._hideMessages ) {
                this.subscribe( msg, this.onHideMessage.bind( this ) );
            }
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owningComponent The component this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owningComponent: Zen.IComponent, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary ): void {
            super.initialize( owningComponent, components, behaviors );

            if ( !( this.owner instanceof Zen.BaseComponent ) ) {
                throw new Error( "CountupVisibilityBehavior must be linked to a component." );
            }
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._showMessages = undefined;
            this._hideMessages = undefined;
            this._hideIgnoreStates = undefined;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new CountupVisibilityBehavior( this._config as CountupVisibilityBehaviorConfig );
        }

        /**
         * Handler for an on show message. Marks the owning component as visible.
         * @param message The message received.
         */
        private onShowMessage( msg: Zen.IMessage ): boolean {
            this.owner.isVisible = true;
            return true;
        }

        /**
         * Handler for an on hide message. Marks the owning component as not visible.
         * @param message The message received.
         */
        private onHideMessage( msg: Zen.IMessage ): boolean {
            const gameState: string = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE ) as string;

            // Only do this if the current state isn't being ignored.
            if ( this._hideIgnoreStates.indexOf( gameState ) === -1 ) {
                this.owner.isVisible = false;
            }
            return true;
        }
    }
}