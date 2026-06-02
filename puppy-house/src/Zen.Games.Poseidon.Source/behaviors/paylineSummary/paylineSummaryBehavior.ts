module Game {

    /**
     * A behavior that, when triggered, enables visibility on numerous spine components and plays animations on them
     * to cause them to display certain paylines. The paylines to be displayed should be provided as the parcel of the
     * triggering message as an array of payline IDs.
     */
    export class PaylineSummaryBehavior extends Zen.TriggerOnMessageBehavior {

        /**
         * The dynamically generated object which has the payline components attached.
         */
        protected _containerObject: Zen.GameObject;

        /**
         * Casted config instance for local references.
         */
        protected _config: PaylineSummaryBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: PaylineSummaryBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._config = undefined;
            this._containerObject = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary ): void {
            super.initialize( owner, components, behaviors );

            // Ensure the configure spine component name exists for the purposes of being cloned.
            if ( !Zen.Utilities.exists( components[this._config.paylineSpineComponentName] ) ) {
                throw new Error( `PaylineSummaryBehavior ${this.name} configured with non-existent paylineSpineComponentName ` +
                    `${this._config.paylineSpineComponentName}. There must be a configured spine component with that name to clone.` );
            }

            // Generate the container object and attach it to the owner.
            this._containerObject = new Zen.GameObject( new Zen.GameObjectConfig() );
            this._containerObject.name = this.name + "_PaylineContainer";
            this._containerObject.initialize( components, behaviors );
            this.owningGameObject.addChild( this._containerObject );

            // Generate the initial payline components.
            this.expandPaylineCount( this._config.initialCount );
        }

        /**
         * Performs preupdate routines on the behavior.
         */
        public preupdate(): void {
            super.preupdate();

            // Subscribe to clear messages.
            for ( const clearMessage of this._config.clearMessages ) {
                this.subscribe( clearMessage, this.onClearMessage.bind( this ) );
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData?: any ): void {
            let paylines;
            if ( userData !== undefined && Array.isArray( userData ) ) {
                paylines = userData as number[];
            } else {
                paylines = this.getCurrentWinningPaylines();
            }
            this.expandPaylineCount( paylines.length );

            for ( let i = 0; i < this._containerObject.components.length; i++ ) {
                const paylineComponent = this._containerObject.components[i] as Zen.IAnimationComponent;

                // Turn off all components past the ones needed for this summary display.
                if ( i >= paylines.length ) {
                    paylineComponent.isVisible = false;
                    continue;
                }

                // Turn on the needed components and play all of the configured animations on them.
                paylineComponent.isVisible = true;
                for ( const standardAnimation of this._config.standardAnimations ) {
                    paylineComponent.findAndPlay( standardAnimation );
                }
                paylineComponent.findAndPlay( `${this._config.paylineAnimationPrefix}${paylines[i]}`, false, undefined, 1 );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new PaylineSummaryBehavior( this._config );
        }

        /**
         * Generates new instances of the configured spine component and attaches them to the owner, up to newCount.
         * @param newCount The new number of payline spine components which should be attached to the owner.
         *      This can only increase the number of attached paylines.
         */
        private expandPaylineCount( newCount: number ): void {
            const neededPaylines = newCount - this._containerObject.components.length;
            for ( let i = 0; i < neededPaylines; i++ ) {
                const newComponent = Zen.Engine.components[this._config.paylineSpineComponentName].clone();
                this._containerObject.addComponent( newComponent );
                newComponent.initialize( Zen.Engine.components, Zen.Engine.behaviors );
                newComponent.load();
            }
        }

        /**
         * Gets paylines which are part of a win given the current spin result.
         */
        private getCurrentWinningPaylines(): number[] {

            // Collect all of the sequences that exist within this spin result.
            const spinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT ) as Zen.Slots.ISpinResult;
            const sequences = [];

            if ( spinResult.winSequences !== undefined && spinResult.winSequences.sequences !== undefined ) {
                sequences.push( ...spinResult.winSequences.sequences );
            }
            if ( spinResult.specialSequences !== undefined && spinResult.specialSequences.sequences !== undefined ) {
                sequences.push( ...spinResult.specialSequences.sequences );
            }
            if ( spinResult.triggerSequences !== undefined && spinResult.triggerSequences.sequences !== undefined ) {
                sequences.push( ...spinResult.triggerSequences.sequences );
            }

            // Get all of the winning paylines with a non-negative ID, clearing potential dupes.
            const winningLines = [];
            for ( const sequence of sequences ) {
                if ( sequence.payline >= 0 && winningLines.indexOf( sequence.payline ) === -1 ) {
                    winningLines.push( sequence.payline );
                }
            }

            return winningLines;
        }

        /**
         * Handler for an on clear message. Marks payline components as not visible.
         * @param message The message received.
         */
        private onClearMessage( message: Zen.IMessage ): boolean {
            for ( const component of this._containerObject.components ) {
                component.isVisible = false;
            }
            return true;
        }
    }
}