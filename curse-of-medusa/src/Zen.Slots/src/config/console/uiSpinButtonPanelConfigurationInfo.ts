module Zen.Console {

    /**
     * Defines spin button panel configuration info
     */
    export class UISpinButtonPanelConfigurationInfo {

        /**
         * The name of the game object.
         */
        public name: string = "";

        /**
         * (Optional) The offset relative to the spin button center
         */
        public offset: Vector2 = Vector2.zero;

        /**
         * (Optional) True if center horizontal to parent
         */
        public centerHorizontal: boolean = false;

        /**
         * (Optional) True if center vertical to parent
         */
        public centerVertical: boolean = false;

        /**
         * (Optional) List of display components that are mirrord when mirrorHorizontal or mirrorVertical is true
         */
        public displayComponentNames: string[] = [];

        /**
         * (Optional) True if this button should mirror horizontal
         */
        public mirrorHorizontal: boolean = false;

        /**
         * (Optional) True if this button should mirror vertical
         */
        public mirrorVertical: boolean = false;

        /**
         * (Optional) Sets the rotation.
         */
        public rotation: number;

        /**
         * (Optional) The message to post when this configuration is used
         */
        public postMessages: string[];

        /**
         * (Optional) If defined, overrides visibility.
         */
        public isVisible: boolean;
    }
}