module Zen.Console {

    /**
     * The states that can be called manually from desired points in the action queue, tasks and actions.
     * This file includes detailed description of each state and how to use it.
     * 
     * Most of the time rather than directly changing a state, it is advised to use the following actions:
     * SpinButtonNowSpinningAction.ts - Execute as soon as a spin is financially validated to have the button animate into a disabled or quick stoppable form,
     *  It will check the quick stop settings and transition to 'STATE_READY_TO_STOP', otherwise it goes to 'STATE_DISABLED'
     * SpinButtonReadyForInputAction.ts - Execute as soon as it is okay for the user to spin again, it will not unlock the spin button if autoplay is active.  
     *  If you need to prevent it unlocking in specific game states, you will need to make that evaluation first from wherever you call this action or write a
     *  custom action.
     * 
     * Exceptions include changing to free games states as these do not have multiple branching animation paths.  
     * For direct state changing see spinButtonMessages.ts
     */
    export enum SpinButtonStates {

        // ---------------------------- SPIN BUTTON STATES ---------------------------
        // Use these as 'newState' values of a parcel when sending a 'CHANGE_STATE_MESSAGE' message (see spinButtonMessages.ts) to change to the given state

        /**
         * The spin button is in this state when the game first loads.
         * Avoid using elseware.
         */
        STATE_INIT = "Zen.Console.SpinButtonStates.STATE_INIT",

        /**
         * WHEN ACTIVATED THE SPIN BUTTON WILL REQUEST A NEW SPIN/BET
         * 
         * The spin button runs a transition animation from "ready to spin" to a "stop square"
         * 
         * Pressing the button will snap to 'STATE_DISABLED', to play the spin to disabled animation go to "TRANSITION_SPIN_INTO_DISABLED_ANIMATION" instead
         * 
         * GAME MESSAGES SENT ON ACTIVATION 
         * Zen.Console.SpinButtonMessages.SPIN_CLICKED ("SPIN_CLICKED")
         * Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS ("DISABLE_CONSOLE_CONTROLS")
         * Zen.Slots.Messages.GAME_START_ROUND ("GAME_START_ROUND")
         * 
         * ANALYTICS MESSAGES SENT ON ACTIVATION
         * If activated by pressing the button: Zen.AnalyticsMessages.ANALYTICS_SPIN_ORIGIN_BUTTON ( "Analytics:SpinOriginButton")
         * If activated by pressing the space bar: Zen.AnalyticsMessages.ANALYTICS_SPIN_ORIGIN_SPACE ("Analytics:SpinOriginSpace")
         * 
         * Call when the base game can be spun again
         */
        STATE_READY_TO_SPIN = "Zen.Console.SpinButtonStates.STATE_READY_TO_SPIN",

        /**
         * ANIMATES THE BUTTON SPINNING AND ENDS WITH A GREYED OUT SPIN ICON
         * 
         * Use when a spin request has been validated in a game without quick stop.
         * 
         * Best called indirectly by using the 'SpinButtonNowSpinningAction' because it does additional quick stop enabled checks, but
         * Can be called as desired from actions and tasks.
         * 
         * FORWARDS TO:
         * Zen.Console.SpinButtonStates.STATE_DISABLED
         */
        TRANSITION_SPIN_INTO_DISABLED_ANIMATION = "Zen.Console.SpinButtonStates.TRANSITION_SPIN_INTO_DISABLED_ANIMATION",

        /**
         * THIS ANIMATES THE BUTTON SPINNING AND ENDS WITH A LIT UP STOP ICON
         * 
         * Use when a spin request has been validated in a game with quick stop
         * 
         * Best called indirectly by using the 'SpinButtonNowSpinningAction' because it does additional quick stop enabled checks, but
         * Can be called as desired from actions and tasks.
         * 
         * FORWARDS TO:
         * Zen.Console.SpinButtonStates.STATE_READY_TO_STOP
         */
        TRANSITION_SPIN_INTO_READY_TO_STOP_ANIMATION = "Zen.Console.SpinButtonStates.TRANSITION_SPIN_INTO_READY_TO_STOP_ANIMATION",

        /**
         * WHEN ACTIVATED THE SPIN BUTTON WILL REQUEST A QUICK STOP
         * 
         * The spin button runs a transition animation from "ready to spin" to a "stop square"
         * 
         * Pressing the button will transition to 'TRANSITION_SNAP_TO_READY_TO_STOP_ANIMATION' and send the default messages "SPIN_CLICKED" unless the
         * spin button is also disabled in the typical uiControl fashion.
         * 
         * GAME MESSAGES SENT ON ACTIVATION 
         * Zen.Console.SpinButtonMessages.SPIN_CLICKED ("SPIN_CLICKED")
         * 
         * ANALYTICS MESSAGES SENT ON ACTIVATION
         * If activated by pressing the button: Zen.AnalyticsMessages.ANALYTICS_STOP_ORIGIN_BUTTON ("Analytics:StopOriginButton")
         * If activated by pressing the space bar: Zen.AnalyticsMessages.ANALYTICS_STOP_ORIGIN_SPACE ("Analytics:StopOriginSpace")
         * 
         * Best called indirectly by using the 'SpinButtonNowSpinningAction' because it does additional quick spin feature checks, but
         * can be called as desired from actions and tasks.
         */
        STATE_READY_TO_STOP = "Zen.Console.SpinButtonStates.STATE_READY_TO_STOP",

        /**
         * WHEN ACTIVATED ONLY DEFAULT MESSAGES ARE SENT
         * 
         * The spin button is visually locked and does not respond to mouse over or play any kind of attract
         * 
         * GAME MESSAGES SENT ON ACTIVATION 
         * Zen.Console.SpinButtonMessages.SPIN_CLICKED ("SPIN_CLICKED")
         * 
         * If using when a spin starts it is better to use the 'SpinButtonNowSpinningAction' because it does additional quick stop enabled checks, but
         * Can be called as desired from actions and tasks for other uses.
         */
        STATE_DISABLED = "Zen.Console.SpinButtonStates.STATE_DISABLED",

        /**
         * WHEN ACTIVATED ONLY DEFAULT MESSAGES ARE SENT
         * 
         * The spin button shows the stop button but is visually locked and does not respond to mouse over or play any kind of attract
         * 
         * GAME MESSAGES SENT ON ACTIVATION 
         * Zen.Console.SpinButtonMessages.SPIN_CLICKED ("SPIN_CLICKED")
         */
        STATE_DISABLED_STOP = "Zen.Console.SpinButtonStates.STATE_DISABLED_STOP",

        /**
         * WHEN ACTIVATED THE SPIN BUTTON VANISHES AND THE SPACE IT WAS IN CAN NOT BE ACTIVATED
         * 
         * The spin button is visually gone and does not respond to any input
         * 
         * GAME MESSAGES SENT ON ACTIVATION 
         * No messages are ever sent in this state, not even the default "SPIN_CLICKED" because there is nothing there.
         * 
         */
        STATE_HIDDEN = "Zen.Console.SpinButtonStates.STATE_HIDDEN",

        /**
         * THE SPIN BUTTON ANIMATES IN AND IS LIT UP WITH THE SPIN ICON, IT RESPONDS TO INPUT WITH SPECIAL FEATURE ANIMATIONS 
         * 
         * A free spin attract animation plays every so often
         * 
         * Pressing the button will animate the button into an invisible form and transition to 'STATE_DISABLED'
         * 
         * GAME MESSAGES SENT ON ACTIVATION 
         * Zen.Console.SpinButtonMessages.SPIN_CLICKED ("SPIN_CLICKED")
         * Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS ("DISABLE_CONSOLE_CONTROLS")
         * Zen.Slots.Messages.GAME_START_ROUND ("GAME_START_ROUND")
         * 
         * Call when the base game can be spun again
         */
        STATE_FREESPIN_READY_TO_SPIN = "Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN",

        /**
         * THIS ANIMATES THE BUTTON SHRINKING AND ENDS WITH IT INVISIBLE
         * 
         * The spin button runs a free spin 'activated' animation into an invisible disabled state. Used when the free spin readyToSpin state if activated.
         * Can be used any time the spin button should shrink into nothing
         * 
         * GAME MESSAGES SENT ON ACTIVATION 
         * Zen.Console.SpinButtonMessages.SPIN_CLICKED ("SPIN_CLICKED")
         * 
         * Best called indirectly by activating the spin button while in Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN state
         * 
         * FORWARDS TO:
         * Zen.Console.SpinButtonStates.STATE_DISABLED
         */
        STATE_SPIN_INTO_HIDDEN_ANIMATION = "Zen.Console.SpinButtonStates.STATE_SPIN_INTO_HIDDEN_ANIMATION",

        // ---------------------------------------------------------------------------------------------
        // BELOW HERE ARE INTERNAL ANIMATION SUB STATES, IT IS UNLIKLY THEY WILL EVER BE USED EXTERNALLY
        // ---------------------------------------------------------------------------------------------

        /**
         * THE BUTTON INSTANTLY LOOKS GREYED OUT WITH THE SPIN ICON
         * This state instantly forwards into the 'Zen.Console.SpinButtonStates.STATE_DISABLED' state
         * USED INTERNALLY BY THE STATE MACHINE, Used 'Zen.Console.SpinButtonStates.STATE_DISABLED' instead for most use cases
         */
        TRANSITION_SNAP_TO_DISABLED_SPIN_ANIMATION = "Zen.Console.SpinButtonStates.TRANSITION_SNAP_TO_DISABLED_SPIN_ANIMATION",

        /**
         * THE BUTTON INSTANTLY LOOKS GREYED OUT WITH THE STOP ICON
         * This state instantly forwards into the 'Zen.Console.SpinButtonStates.STATE_DISABLED_STOP' state
         * USED INTERNALLY BY THE STATE MACHINE, Used 'Zen.Console.SpinButtonStates.STATE_DISABLED_STOP' instead for most use cases
         */
        TRANSITION_SNAP_TO_DISABLED_STOP_ANIMATION = "Zen.Console.SpinButtonStates.TRANSITION_SNAP_TO_DISABLED_STOP_ANIMATION",

        /**
         * THE BUTTON INSTANTLY LOOKS LIT UP WITH THE SPIN ICON
         * This state instantly forwards into the 'Zen.Console.SpinButtonStates.STATE_READY_TO_SPIN' state
         * USED INTERNALLY BY THE STATE MACHINE, Used 'Zen.Console.SpinButtonStates.STATE_READY_TO_SPIN' instead for most use cases
         */
        TRANSITION_SNAP_TO_READY_TO_SPIN_ANIMATION = "Zen.Console.SpinButtonStates.TRANSITION_SNAP_TO_READY_TO_SPIN_ANIMATION",

        /**
         * THE BUTTON FADES AND ANIMATES FROM THE DISABLED SPIN ICON LOOK TO ONE LIT UP WITH THE SPIN ICON
         * This state instantly forwards into the 'Zen.Console.SpinButtonStates.STATE_READY_TO_SPIN' state
         * USED INTERNALLY BY THE STATE MACHINE, Used 'Zen.Console.SpinButtonStates.STATE_READY_TO_SPIN' instead for most use cases
         */
        TRANSITION_DISABLED_SPIN_TO_READY_TO_SPIN_ANIMATION = "Zen.Console.SpinButtonStates.TRANSITION_DISABLED_SPIN_TO_READY_TO_SPIN_ANIMATION",

        /**
         * THE BUTTON ANIMATES FROM THE STOP ICON INTO THE SPIN ICON AND REMAINS LIT UP
         * This state instantly forwards into the 'Zen.Console.SpinButtonStates.STATE_READY_TO_SPIN' state
         * USED INTERNALLY BY THE STATE MACHINE, Used 'Zen.Console.SpinButtonStates.STATE_READY_TO_SPIN' instead for most use cases
         */
        TRANSITION_READY_TO_STOP_TO_READY_TO_SPIN_ANIMATION = "Zen.Console.SpinButtonStates.TRANSITION_READY_TO_STOP_TO_READY_TO_SPIN_ANIMATION",

        /**
         * THE BUTTON INSTANTLY LOOKS LIT UP WITH THE STOP ICON
         * This state instantly forwards into the 'Zen.Console.SpinButtonStates.STATE_READY_TO_STOP' state
         * USED INTERNALLY BY THE STATE MACHINE, Used 'Zen.Console.SpinButtonStates.STATE_READY_TO_STOP' instead for most use cases
         */
        TRANSITION_SNAP_TO_READY_TO_STOP_ANIMATION = "Zen.Console.SpinButtonStates.TRANSITION_SNAP_TO_READY_TO_STOP_ANIMATION"
    }
}