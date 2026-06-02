module Zen {

    /**
     * A behavior that, when triggered, shows or hides UIControlTransition of the component to which it is attached.
     */
    export class UIControlTransitionBehavior extends Zen.BaseBehavior {

        private _previousState: string;

        /**
         * The transition states as per defined in the UIControlTransitionBehaviorConfig.
         */
        protected _states: Dictionary<IUIControlTransitionState>;

        /**
         * Creates a new message post behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: UIControlTransitionBehaviorConfig ) {
            super( config );
            this._states = config.states;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._states = undefined;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new UIControlTransitionBehavior( this._config as UIControlTransitionBehaviorConfig );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            const newState: string = userData;

            // get stateData for the new state
            let stateData: IUIControlTransitionState = this._states[newState];

            if ( !Utilities.exists( stateData ) ) {
                zenDiagnostics.error( "Transition state doesn't exist for control: " + this.name + " -> " + userData );
                return;
            }

            // check if there is a specific stateData based on the previous state that should override the default
            if ( Utilities.exists( stateData.previousStateTransitions ) && Utilities.exists( stateData.previousStateTransitions[this._previousState] ) ) {
                stateData = stateData.previousStateTransitions[this._previousState];
            }

            this.reset();
            this.handleTransitionState( stateData );

            this._previousState = newState;
        }

        /**
         * Resets our control to a default state by hiding all display components, and setting the
         * control's alpha and scale to 1.
         */
        protected reset(): void {
            let control: UIControl = this.owner as UIControl;

            for ( const component of control.display.components ) {
                const displayComponent = component as IComponent;
                displayComponent.isVisible = false;
            }

            control.alpha = 1;
            control.transform.scale.setValues( 1, 1, 1 );
            if ( control.hitAreaObject ) {
                control.hitAreaObject.transform.scale.setValues( 1, 1, 1 );
            }
        }

        /**
         * Handles transitioning to a new state.
         * @param stateData The configured data for the new transition state.
         */
        protected handleTransitionState( stateData: IUIControlTransitionState ): void {
            let control: UIControl = this.owner as UIControl;

            // Handle display component visibility (if specified)
            if ( stateData.displayComponent !== undefined ) {

                // The display component can be defined as an array of components to enable.
                if ( Array.isArray( stateData.displayComponent ) ) {
                    for ( const displayComponentName of stateData.displayComponent ) {
                        const displayComponent = control.getDisplayComponent( displayComponentName );
                        if ( displayComponent ) {
                            displayComponent.isVisible = true;
                        }
                    }
                } else {
                    const displayComponent = control.getDisplayComponent( stateData.displayComponent );
                    if ( displayComponent ) {
                        displayComponent.isVisible = true;
                    }
                }
            }

            // Handle alpha (if specified)
            if ( stateData.alpha !== undefined ) {
                control.alpha = stateData.alpha;
            }

            // Handle scale (if specified)
            if ( stateData.scale !== undefined ) {
                let scaleX = stateData.scale.x;
                let scaleY = stateData.scale.y;
                control.transform.scale.setValues( scaleX, scaleY, 1 );

                // Inverse-scale the hit area to keep it a consistent size
                let hitArea = control.hitAreaObject;
                if ( hitArea ) {
                    hitArea.transform.scale.setValues( 1 / scaleX, 1 / scaleY, 1 );
                }
            }

            // Handle label color (if specified)
            if ( stateData.labelFill !== undefined ) {
                for ( const child of control.content.children ) {
                    if ( child instanceof UILabel ) {
                        child.fill = stateData.labelFill;
                    }
                }
            }

            // Handle label alpha (if specified)
            if ( stateData.labelAlpha !== undefined ) {
                for ( const child of control.content.children ) {
                    if ( child instanceof UILabel ) {
                        child.alpha = stateData.labelAlpha;
                    }
                }
            }
        }

        /**
         * Listener for device overrides.
         * @param deviceOverride The overrides for mobile.
         */
        protected handleDeviceOverride( deviceOverride: any ): void {
            super.handleDeviceOverride( deviceOverride );

            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );

            if ( Utilities.exists( orientationConfig.states ) ) {
                ObjectUtilities.deepMerge( this._states, orientationConfig.states, false );
            }
        }        
    }
}