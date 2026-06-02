module Zen {

    /**
     * Represents a behavior which performs triggered behaviors after a time delay.
     * The time delay should be passed in the userData parameter of trigger().
     */
    export class TimeDelayTriggerBehavior extends Zen.BaseBehavior {
        private _triggeredBehaviors: Zen.IBehavior[] = [];
        private _currentTime: number = 0;
        private _targetTime: number = 0;
        private _delay: number;

        /**
         * Creates a new time delay behavior.
         * @param config The configuration for this behavior.
         */
        public constructor( config: TimeDelayTriggerBehaviorConfig ) {
            super( config );

            this._delay = config.delay;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            // Link behaviors
            let config = this._config as TimeDelayTriggerBehaviorConfig;
            for ( let b of config.triggeredBehaviors ) {
                if ( behaviors[b] === undefined ) {
                    throw new Error( `TimeDelayTriggerBehavior (${this.name}) is unable to link referenced behavior '${b}' because it does not exist.` );
                }

                let behavior = behaviors[b].clone();
                behavior.initialize( owner, components, behaviors );
                this._triggeredBehaviors.push( behavior );
            }
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            for ( let b of this._triggeredBehaviors ) {
                b.destroy();
            }

            this._triggeredBehaviors.length = 0;
        }

        /**
         * Performs update routines on this behavior.
         * @param dt The delta time in seconds since the last update.
         */
        public update( dt: number ): void {

            if ( this._targetTime !== 0 ) {
                this._currentTime += dt;
                if ( this._currentTime >= this._targetTime ) {

                    // Trigger behaviors.
                    for ( let b of this._triggeredBehaviors ) {
                        b.trigger( undefined );
                    }
                    this._currentTime = 0;
                    this._targetTime = 0;
                }
            }

            super.update( dt );
        }

        /**
         * Triggers this behavior.
         * @param userData Must be a number defining the number of seconds to delay.
         */
        public trigger( userData: any ): void {
            if ( userData === undefined && this._delay === undefined ) {
                throw new Error( "TimeDelayTriggerBehavior::trigger() - userData must be a number defining the delay to wait in seconds. " +
                    "Otherwise, delay must be defined in configuration." );
            }
            if ( this._targetTime === 0 ) {
                let targetTime = ( this._delay === undefined ) ? Number( userData ) : this._delay;
                zenDiagnostics.debug( "=======================> Triggering with a delay of: " + targetTime );
                this._targetTime = Number( targetTime );
            }
        }

        /**
         * Creates a clone of this behavior.
         */
        public clone(): Zen.IBehavior {
            return new TimeDelayTriggerBehavior( this._config as TimeDelayTriggerBehaviorConfig );
        }
    }
}