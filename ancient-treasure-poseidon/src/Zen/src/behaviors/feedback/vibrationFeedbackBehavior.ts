module Zen {

    /**
     * Vibration (Haptic) Feedback component. 
     * There is no way to control the strength of the vibrate given the current API state. Only durations.
     * Playing a sequence while once is playing will hard stop the first sequence and replace with the new one.
     * See also: http://dgcussp/sites/mahigaming/mahipedia/Pages/VibrationFeedback.aspx
     * WARNING: This is a test and requires design discussions about how to enable/disable the feature before using in games.
     */
    export class VibrationFeedbackBehavior extends BaseBehavior {

        private _currentTrigger: VibrationFeedbackConfigItem;
        private _remainingFeedbackTime: number;
        private _loopCount: number = 0;
       
        /**
         * Constructor to stand up the VibrationFeedbackComponent.
         * @param config The configuration for this component.
         */
        public constructor( config: VibrationFeedbackBehaviorConfig ) {
            super( config );
        }

        /**
         * Is this component currently vibrating?
         */
        public get isVibrating(): boolean {
            return this._remainingFeedbackTime !== undefined && this._remainingFeedbackTime >= 0;
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new VibrationFeedbackBehavior( this._config as VibrationFeedbackBehaviorConfig );
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary ): void {

            // If there is not support for vibration then remove this component and return.
            if ( !VibrationFeedbackBehavior.hasSupport ) {
                owner.removeBehavior( this );
                this.destroy();
                return;
            } 

            super.initialize( owner, components, behaviors );

            // subscribe to all the start and then stop messages
            const theConfig = this._config as VibrationFeedbackBehaviorConfig;
            this.subscribeAll( Object.keys( theConfig.itemsByStartTrigger ), this.onStartTrigger.bind( this ) );
            this.subscribeAll( Object.keys( theConfig.itemsByStopTrigger ), this.onStopTrigger.bind( this ) );

            if ( Utilities.exists( theConfig.stopAllMessages ) ) {
                this.subscribeAll( theConfig.stopAllMessages, this.onStopAllTrigger.bind( this ) );
            }
        }

        /**
         * Cleans up objects referenced by the component.
         */
        public destroy(): void {
            this.stopAllVibrations();
            super.destroy();
        }

        /**
         * Standard component update function
         * @param dt the time in seconds since last update
         */
        public update( dt: number ): void {
            if ( this._remainingFeedbackTime !== undefined ) {
                // The times in config and API are in MS, so convert the DT.
                this._remainingFeedbackTime -= dt * 1000.0;

                if ( this._remainingFeedbackTime <= 0 ) {
                    this._loopCount++;
                    const expiring: VibrationFeedbackConfigItem = this._currentTrigger;
                    this.clearSequeunce();

                    // check the loop information and replay if needed.
                    if ( expiring.loopInformation &&
                         ( ( expiring.loopInformation.count && expiring.loopInformation.count < this._loopCount ) || expiring.loopInformation.untilStop ) ) {
                        this.playVibration( expiring, true );
                    }
                }
            }
            super.update( dt );
        }

        private onStartTrigger( msg: IMessage ): boolean {
            const config = this._config as VibrationFeedbackBehaviorConfig;
            let trigger: VibrationFeedbackConfigItem = config.itemsByStartTrigger[msg.code];

            if ( !trigger ) {
                return false;
            }
            
            this.playVibration( trigger );
            return true;
        }

        private onStopTrigger( msg: IMessage ): boolean {
            if ( ( this._currentTrigger && this._currentTrigger.stopMessage === msg.code ) ) {
                this.stopAllVibrations();
                return true;
            } 
            return false;
        }

        private onStopAllTrigger( msg: IMessage ): boolean {
            this.stopAllVibrations();
            return true;
        }

        private playVibration( trigger: VibrationFeedbackConfigItem, continuingLoop: boolean = false ): void {
            this._currentTrigger = trigger;

            // Combine the config options into the format the vibrate function expects.
            // See also: https://developer.mozilla.org/en-US/docs/Web/API/Vibration_API
            let sequence: number[] = [];
            this._remainingFeedbackTime = 0;

            if ( !continuingLoop ) {
                this._loopCount = 0;
            }

            for ( let index = 0; index < trigger.feedbackDurations.length; ++index ) {
                // always add the play vibration numbers, no need to check
                sequence.push( trigger.feedbackDurations[index] );
                this._remainingFeedbackTime += trigger.feedbackDurations[index];

                // validate if there is a delay number, if not, enter 0
                if ( Utilities.exists( trigger.pauseDurations ) && index < trigger.pauseDurations.length ) {
                    sequence.push( trigger.pauseDurations[index] );
                    this._remainingFeedbackTime += trigger.pauseDurations[index];
                } else {
                    sequence.push( 0 );
                }
            }

            navigator.vibrate( sequence );
        }

        private stopAllVibrations(): void {
            this.clearSequeunce();

            if ( VibrationFeedbackBehavior.hasSupport ) {
                navigator.vibrate( 0 );
            }
            this._loopCount = 0;
        }

        private clearSequeunce(): void {
            this._currentTrigger = undefined;
            this._remainingFeedbackTime = undefined;
        }

        private static get hasSupport(): boolean {
            return navigator && navigator.vibrate && typeof( navigator.vibrate ) === "function";
        }
    }
}