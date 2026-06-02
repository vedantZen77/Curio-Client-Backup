module Zen.Console {

    // TODO: Remove any unneeded attachment form from this class and convert as much to messages as possible.
    // set up this class to attach and drive a messageTimed behavior properly so it only runs during
    // the states that use it.

    /**
     * Spin button states extend the functionality of button states to work specifically with a DynamicStateMachine
     * Attached to a uiSpinButton Instance by adding direct linking to power tiggerUpdates on timed loop.
     */
    export class SpinButtonState extends Zen.Console.ButtonState implements IDynamicState {

        /**
         * A collection of the names of behaviors which should be attached and have triggerUpdate 
         * run when running the update loop of this state.
         */
        private _updateBehaviors: string[] = [];

        /**
         * The collection of behaviors which have been linked to this one on entry for use when an on
         */
        private _linkedEventBehaviors: Dictionary<IBehavior> = {};

        /**
         * The collection of behaviors which have been linked to this one on update loop
         */
        private _linkedUpdateBehaviors: IUpdateBehavior[] = [];

        /**
         * The config for this state
         */
        private _spinButtonStateConfig: SpinButtonStateConfig;

        /**
         * When set this state update the longPressEnabled property when this state is entered
         * Defaults to false
         */
        private _longPressEnabled: boolean = false;

        /**
         * A collection of message packets that will be used to send messages when the onClick event occurs via a mouse/touch source.
         */
        protected _onMouseClickMessages: MessagePackage[] = [];

        /**
         * A collection of message packets that will be used to send messages when the onClick event occurs via a keyboard source.
         */
        protected _onKeyClickMessages: MessagePackage[] = [];

        /**
         * Creates a new instance of a buttonState.
         * @param config The configuration to use for this behavior.
         */
        public constructor( config: SpinButtonStateConfig ) {
            super( config as ButtonStateConfig );

            this._spinButtonStateConfig = config;

            this._updateBehaviors = config.updateBehaviors;

            if ( config.onMouseClickMessages ) {
                this._onMouseClickMessages = config.onMouseClickMessages.slice();
            }
            if ( config.onKeyClickMessages ) {
                this._onKeyClickMessages = config.onKeyClickMessages.slice();
            }

            if ( Utilities.exists( config.longPressEnabled ) ) {
                this._longPressEnabled = config.longPressEnabled;
            }
        }

        /**
         * Clean self up when destroyed
         */
        public destroy(): void {
            for ( let i of Object.keys( this._linkedEventBehaviors ) ) {
                if ( Utilities.exists( this._linkedEventBehaviors[i].destroy ) ) {
                    this._linkedEventBehaviors[i].destroy();
                }
                this._linkedEventBehaviors[i] = undefined;
            }
            this._linkedEventBehaviors = undefined;
            this._linkedUpdateBehaviors = undefined;
            super.destroy();
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         * @param stateMachine {string} - tells the state that it is a member of 
         * a stateMachine when set to "StateMachine".
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, stateMachine: string ): void {
            super.initialize( owner, components, behaviors, stateMachine );
            for ( let behavior of this._updateBehaviors ) {
                if ( behaviors[behavior] === undefined ) {

                    throw new Error( "Update Behavior '" + behavior + "' failed to link because it does not exist as a behavior." );
                }
                let updateBehavior = behaviors[behavior].clone();
                updateBehavior.initialize( this.owner, components, behaviors );
                this._linkedUpdateBehaviors.push( updateBehavior as IUpdateBehavior );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IDynamicState {
            return new SpinButtonState( this._spinButtonStateConfig as SpinButtonStateConfig );
        }

        /**
         * Runs on update loop of parent DynamicStateMachine when this state is active.
         */
        public update( dt: number ): void {
            for ( let behavior of this._linkedUpdateBehaviors ) {

                // Run the update loop of attached behavior with this timestamp
                behavior.triggerUpdate( dt, false );
            }
        }

        /**
         * Interaction event: onClick
         * Play special messages based on input source
         * Replaces simple buttonState's version so that the special messages play before the generic ones
         */
        public onClick( source: string ): void {
            if ( this._lockOnClick ) {
                if ( !this._locked ) {
                    this._locked = true;
                } else {
                    return;
                }
            }

            // Send specific messages when the input source is mouse or touch
            if ( source === Zen.InputSource.MOUSE_TOUCH ) {
                Zen.Message.postPackages( this._onMouseClickMessages );

                // Send specific messages when the input source is the keyboard
            } else if ( source === Zen.InputSource.KEYBOARD ) {
                Zen.Message.postPackages( this._onKeyClickMessages );
            }

            // Send generic messages on click regardless of source
            Zen.Message.postPackages( this._onClickMessages );
        }

        /**
         * Called once when this state is entered, passes through a callback function
         * @param callback {function} - function that runs after enter has run, required for use by dynamicStateMachine
         */
        public enter( callback: any ): any {
            let owner = this.owningGameObject;
            if ( owner instanceof UIControl ) {
                owner.longPressEnabled = this._longPressEnabled;
            }
            super.enter( callback );
        }
    }
}