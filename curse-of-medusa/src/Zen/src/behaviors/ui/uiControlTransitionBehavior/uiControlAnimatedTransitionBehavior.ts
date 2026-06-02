/// <reference path="./uiControlTransitionBehavior.ts" />
/// <reference path="./uiControlTransitionBehaviorConfig.ts" />

module Zen {

    /**
     * A behavior that, when triggered, shows or hides UIControlTransition of the component to which it is attached.
     */
    export class UIControlAnimatedTransitionBehavior extends UIControlTransitionBehavior {

        /**
         * Handles transitioning to a new state.
         * @param stateData The configured data for the new transition state.
         */
        protected handleTransitionState( stateData: IUIControlAnimatedTransitionState ): void {
            super.handleTransitionState( stateData );

            if ( stateData.animation !== undefined ) {
                const control: UIControl = this.owner as UIControl;
                const displayComponents = ArrayUtilities.wrapAsArray( stateData.displayComponent );

                for ( const componentName of displayComponents ) {
                    const component = control.getDisplayComponent( componentName );

                    // Ensure the target component is capable of playing the given animation.
                    if ( Utilities.exists( ( component as IAnimationComponent ).findAndPlay ) ) {
                        ( component as IAnimationComponent ).findAndPlay( stateData.animation );
                    }
                }
            }
        }
    }

    BehaviorManager.registerFactory( new BehaviorFactory( UIControlTransitionBehaviorConfig, UIControlAnimatedTransitionBehavior,
        "uiControlAnimatedTransition" ) );
}