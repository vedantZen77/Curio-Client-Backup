module Zen {

    /**
     * Represents behavior which occurs during an input event.
     */
    export class InputEventBehavior extends BaseBehavior {

        /**
         * A collection of the names of behaviors which should be triggered when one of the eventTypes occurs.
         */
        private _triggeredBehaviors: string[] = [];

        /**
         * The types of events this behavior looks for.
         */
        public eventTypes: string[] = [];

        /**
         * The collection of behaviors which have been linked to this one.
         */
        public linkedTriggerBehaviors: IBehavior[] = [];

        /**
         * User-defined data to be passed along to triggered behaviors.
         */
        public userData: any;

        /**
         * Creates a new instance of an input event behavior.
         * @param config The configuration to use for this behavior.
         */
        public constructor( config: InputEventBehaviorConfig ) {
            super( config );

            if ( config.eventTypes === undefined ) {
                throw new Error( "InputEventBehavior requires that property 'eventTypes' be defined in its configuration." );
            }
            this.eventTypes = config.eventTypes.slice();

            if ( config.triggeredBehaviors === undefined ) {
                throw new Error( "InputEventBehavior requires that property 'triggeredBehaviors' be defined in its configuration." );
            }
            this._triggeredBehaviors = config.triggeredBehaviors.slice();

            this.userData = config.userData;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            for ( let i = 0; i < this.linkedTriggerBehaviors.length; i++ ) {
                this.linkedTriggerBehaviors[i] = undefined;
            }
            this.linkedTriggerBehaviors = undefined;
            this.eventTypes.length = 0;
            this._triggeredBehaviors.length = 0;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( owner, components, behaviors );

            if ( ( this.owner instanceof BaseComponent ) ) {

                // Link triggered behaviors. Make sure to set the component to the same as this instance's component.
                for ( let t in this._triggeredBehaviors ) {
                    if ( this._triggeredBehaviors.hasOwnProperty( t ) ) {
                        if ( behaviors[this._triggeredBehaviors[t]] === undefined ) {
                            throw new Error( "Behavior '" + this._triggeredBehaviors[t] + "' failed to link because it does not exist." );
                        }
                        let behavior = behaviors[this._triggeredBehaviors[t]].clone();
                        behavior.initialize( this.owner, components, behaviors );
                        this.linkedTriggerBehaviors.push( behavior );
                    }
                }
            } else {
                throw new Error( `Cannot link inputEventBehavior to a non-component: ${owner.name}` );
            }
        }

        /**
         * Performs preupdate routines on this object.
         */
        public preupdate(): void {

            // This must be done in preupdate as the display object does not exist until the object is loaded.
            if ( ( this.owner instanceof BaseComponent ) ) {
                for ( let eventName in this.eventTypes ) {
                    if ( this.eventTypes.hasOwnProperty( eventName ) ) {

                        // This cast is safe since it is verified that this is an interactive component above.
                        this.owner.displayObject.bindInteractionEvent( this.eventTypes[eventName], this.onInputTrigger.bind( this ), this );
                    }
                }
            }
        }

        /**
         * Performs update routines on this behavior.
         * @param dt The delta time in milliseconds since the last frame update.
         */
        public update( dt: number ): void {
            for ( let l of this.linkedTriggerBehaviors ) {
                if ( l.isActive ) {
                    l.update( dt );
                }
            }
            super.update( dt );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new InputEventBehavior( this._config as InputEventBehaviorConfig );
        }

        /**
         * Adds a triggered behavior instance to this input behavior, to be executed when this behavior is triggered.
         * @param behavior The behavior to be linked.
         */
        public addTriggeredBehavior( behavior: IBehavior ): void {
            this.linkedTriggerBehaviors.push( behavior );
        }

        private onInputTrigger( evt: Event ): void {

            // Send a message with the input context.
            Zen.Message.postPriority( "INPUT_EVENT", evt );

            for ( let l in this.linkedTriggerBehaviors ) {
                if ( this.linkedTriggerBehaviors[l] !== undefined ) {
                    this.linkedTriggerBehaviors[l].trigger( this.userData );
                }
            }
        }
    }
}