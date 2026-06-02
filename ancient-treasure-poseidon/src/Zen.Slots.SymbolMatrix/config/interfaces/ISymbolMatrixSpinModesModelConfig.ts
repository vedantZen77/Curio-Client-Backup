module Zen.Slots {

    /** The config for a spin mode change when a message is received */
    export interface ISymbolMatrixModesModelModeConfig {

        /**
         * The spin mode to change to.
         */
        mode: string | IDynamicConfigValueDefinition<string>;

        /**
         * Whether the mode change should be allowed if quick spin is currently active.
         */
        allowModeChangeIfQuickSpinIsActive: boolean;

        /**
         * Whether the mode change should be allowed if quick stop was requested.
         */
        allowModeChangeIfQuickStopWasRequested: boolean;
    }

    /**
     * The configuration structure for the spin modes model.
     */
    export interface ISymbolMatrixSpinModesModelConfig extends ISymbolMatrixModelConfig {

        /**
         * Mapping from a message to listen for to the spin mode to activate and the options to use upon handling that message.
         */
        messageToModeConfigMap: Dictionary<ISymbolMatrixModesModelModeConfig>;

        /**
         * If true, the mode will be reverted back to the "desired" mode when quick spin is disabled mid-spin.  This is treated
         * as false if unspecified.
         */
        allowModeChangeOnQuickSpinDisabled: boolean;
    }
}
