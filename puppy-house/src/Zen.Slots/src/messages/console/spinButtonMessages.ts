module Zen.Console {

    /**
     * The messages and states sent or received by various elements of the Spin Button system
     */
    export enum SpinButtonMessages {

        // ---------------------------- DIRECTLY SIGNAL THE SPIN BUTTON COORDINATOR ---------------------------
        /**
         * Asks the spin button's coordinator 'consoleSpinButtonDynamicStateMachine'  to change to a desired state 
         * Maybe be ignored or altered by the dynamic state machine's logic (see configs) if in a state that can not change to the one requested.
         *  See 'consoleSpinButtonDynamicStateMachine's or similar game specific config's states for any special rules that may be in use
         * 
         * parcel - see DynamicStateMachine class for the latest parcel format 
         *  .newState {string} - State name to change to. 
         *                       ***See spinButtonStates.ts or similar game specific enum file for a list of possible state names
         *  .forceReentry {boolean} - defaults to false.  When set to true, even if the state group is already in the newState, 
         *                            this state machine will exit and enter the state again regardless of the current state's settings
         */
        CHANGE_STATE_MESSAGE = "SPIN_BUTTON_CHANGE_STATE",

        // ---------------------------- PLAY AN ATTRACT ANIMATION ON DEMAND ----------------------------
        /**
         * Runs an attract specifically styled for the base game.  It runs every few seconds by deafault,
         * but sometimes a game will need to play it at other times, such as at the end of a transition back to base game.
         */
        ANIMATION_ATTRACT = "spinButton_baseGame_attract",

        /**
         * Runs an attract specifically styled for while the game is in a free spin feature.  It runs every few seconds by deafault,
         * but sometimes a game will need to play it at other times, such as at the end of a transition into free games.
         */
        ANIMATION_FREESPIN_ATTRACT = "spinButton_freeSpin_attract",

        // ---------------------------- ALTER ATTRACT ANIMATION TIMINGS ---------------------------------
        /**
         * Use to update parameters on the base game spin button attract timer.  Note that the time does not run unless
         * the spin button is in STATE_READY_TO_SPIN, but can have its settings changed at any time.
         * @param message parcel {object} - includes below optional params
         * "loop": {boolean} - if this should loop
         * "waitTime": {number} - change what the count down time should be
         * "reset": {boolean} - reset the count down towards the timer to the current or described waitTime value
         * "start": {boolean} - start the count down if not already started
         * "stop": {boolean} - stop the timer
         */
        ATTRACT_CONTROL_READY_TO_SPIN = "spinButton_baseGame_attract_control",

        /**
         * Use to update parameters on the free spins feature spin button attract timer.  Note that the time does not run unless
         * the spin button is in STATE_FREESPIN_READY_TO_SPIN, but can have its settings changed at any time.
         * @param message parcel {object} - includes below optional params
         * "loop": {boolean} - if this should loop
         * "waitTime": {number} - change what the count down time should be
         * "reset": {boolean} - reset the count down towards the timer to the current or described waitTime value
         * "start": {boolean} - start the count down if not already started
         * "stop": {boolean} - stop the timer
         */
        ATTRACT_CONTROL_FREESPIN_READY_TO_SPIN = "spinButton_freeSpin_attract_control",

        // --------------------------- CONTROL SPIN BUTTON MESSAGES ---------------------------

        /**
         * Sending this message will disable the spin button without changing its state so that clicking it will not send a message of any kind
         */
        DISABLE_SPIN_BUTTON = "DISABLE_SPIN_BUTTON",

        /**
         * Sending this message will enable the spin button without changing its state so that it start responding to input.  
         * 
         * If you use Zen.Console.SpinButtonMessage.DISABLE_SPIN_BUTTON, you will need to use this to turn interactions back on.
         */
        ENABLE_SPIN_BUTTON = "ENABLE_SPIN_BUTTON",

        /**
         * Sending this message will hide the spin button without changing its state.
         * In many cases you will want to instead change to the hidden state (see spinButtonStates) as this will automatically show the
         * spin button again the moment you change state again.  Use this if you want to change state while hidden, then call 
         * Zen.Console.SpinButtonMessage.SHOW_SPIN_BUTTON manually when ready.
         */
        HIDE_SPIN_BUTTON = "HIDE_SPIN_BUTTON",

        /**
         * Sending this message will show the spin button after it has been hidden without changing its state so that 
         * it starts responding to input.  
         * 
         * If you use Zen.Console.SpinButtonMessage.HIDE_SPIN_BUTTON, you will need to use this to turn interactions back on.
         */
        SHOW_SPIN_BUTTON = "SHOW_SPIN_BUTTON",

        // --------------------------- OTHER MESSAGES ------------------------------
        /**
         * A generic message sent any time the spin button is clicked while it is enabled, including while the spin button is visually disabled
         * Any other input methods that trigger the spin button will also send this message.
         * Listen for it to use in interupts etc
         */
        SPIN_CLICKED = "SPIN_CLICKED",

        /**
         * A message sent the first time spin button is clicked after entering the "STATE_READY_TO_STOP" state
         * Can not be spammed
         */
        QUICK_STOP = "signalQuickStop",

        /**
         * Sending this message will remotely "click" the spin button
         */
        TAP_TO_SPIN = "TAP_TO_SPIN",

        /**
         * Sending this message will remotely press down the spin button
         */
        DOWN_TAP_TO_SPIN = "DOWN_TAP_TO_SPIN",

        /**
         * Sending this message will remotely release the spin button
         */
        UP_TAP_TO_SPIN = "UP_TAP_TO_SPIN",

        /**
         * Sending this message will remotely release the spin button without firing the onUp and instead firing onUpOutside
         * Use this to abort a DOWN_TAP_TO_SPIN started spin
         */
        UP_OUTSIDE_TAP_TO_SPIN = "UP_OUTSIDE_TAP_TO_SPIN"
    }
}