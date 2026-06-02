module Zen.Console {

    /**
     * Draggable spin button targets. Locations on screen that the draggable spin button can move to
     */
    export class DraggableSpinButtonTarget extends UIButton {

        private _index: number;

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DraggableSpinButtonTargetConfig ) {
            super( config );
            this._index = config.index;
        }

        /**
         * Clones this game object, standing it up with a fresh instance of it using the same configuration.
         * @returns The cloned instance.
         */
        public clone(): DraggableSpinButtonTarget {
            const clone = super.clone();
            return clone as DraggableSpinButtonTarget;
        }

        /**
         * Returns the Target index
         */
        public get index(): number {
            return this._index;
        }

        /**
         * Processing Override for pointer down functionality.
         * @param event The mouse event.
         */
        public processUp( source: string, event?: Event ): void {
            super.processUp( source, event );

            this.postSpinButtonTargetMessage();
        }

        /**
         * Post Draggable spin button target message
         */
        protected postSpinButtonTargetMessage(): void {
            Message.post( "DRAGGABLE_SPIN_BUTTON_TARGET", this );
        }
    }
}