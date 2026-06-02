module Zen.Console {

    /**
     * Defines spin button panel configuration info
     */
    export class UIPanelConfigurationInfo {

        /**
         * Array of messages to post when this configuration is used
         */
        public postMessages: string[] = [];

        /**
         * Array of spin button configurations
         */
        public config: UISpinButtonPanelConfigurationInfo[] = [];

        /**
         * Array of component configurations.
         */
        public components: UIComponentConfigurationInfo[] = [];
    }
}