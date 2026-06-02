module Zen {

    /**
     * A wrapper behavior which creates an action sequencer to allow them to be created from config.
     */
    export class ActionSequencerBehavior extends BaseBehavior {

        private _sequencer: ActionSequencer;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ActionSequencerBehaviorConfig ) {
            super( config );
            this._sequencer = new ActionSequencer( config, this.owningGameObject as GameObject );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._sequencer.destroy();
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new ActionSequencerBehavior( this._config as ActionSequencerBehaviorConfig );
        }
    }
}