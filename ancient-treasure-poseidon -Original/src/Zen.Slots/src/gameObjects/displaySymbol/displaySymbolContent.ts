module Zen {

    /**
     * The DisplaySymbolContent is a special game object that is pooled and lives inside of a
     * DisplaySymbol.
     */
    export class DisplaySymbolContent extends GameObject {
        private _animationStates: Zen.Dictionary<Zen.Dictionary<string>>;
        private _animationStateChangeSignal: Zen.BaseSignal;

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DisplaySymbolContentConfig ) {
            super( config );
            this._animationStates = config.animationStates;
        }

        /**
         * Returns the configured animation states for this display symbol content object.
         */
        public get animationStates(): Zen.Dictionary<Zen.Dictionary<string>> {
            return this._animationStates;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            this._animationStates = undefined;
            if ( this._animationStateChangeSignal !== undefined ) {
                this._animationStateChangeSignal.destroy();
                this._animationStateChangeSignal = undefined;
            }

            super.destroy();
        }

        /**
         * Clones this game object, standing it up with a fresh instance of it using the same configuration.
         * @returns The cloned instance.
         */
        public clone(): DisplaySymbolContent {
            const clone = super.clone();
            return clone as DisplaySymbolContent;
        }

        /**
         * Notifies any potential signal subscribes that the symbol's animation state changed.
         * @param newAnimationState The new animation state beign applied to this symbol content.
         */
        public emitAnimationStateChange( newAnimationState: string ): void {
            if ( this._animationStateChangeSignal ) {
                this._animationStateChangeSignal.emit( newAnimationState );
            }
        }

        /**
         * Registers a listener function that will be called when this symbol's animation state changes.
         * @param parent The object which will be listening.
         * @param listenerFunction  The function callback that will be called on emit.
         */
        public addAnimationStateListener( parent: ISignalListener, listenerFunction: Function ): void {
            if ( this._animationStateChangeSignal === undefined ) {
                this._animationStateChangeSignal = new Zen.BaseSignal();
            }

            this._animationStateChangeSignal.registerListener( parent, listenerFunction );
        }

        /**
         * Unregister the given listener from the animation state change signal.
         */
        public removeAnimationStateListener( parent: ISignalListener ): void {
            if ( this._animationStateChangeSignal !== undefined ) {
                this._animationStateChangeSignal.unregisterListener( parent );
            }
        }
    }
}