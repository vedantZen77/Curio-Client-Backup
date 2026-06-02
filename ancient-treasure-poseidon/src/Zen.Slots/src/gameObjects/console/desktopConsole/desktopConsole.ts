module Zen.Console {

    /**
     * TODO Insert functionality
     */
    export class DesktopConsole extends UIPanel {

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DesktopConsoleConfig ) {
            super( config );
        }

        /**
         * Clones this game object, standing it up with a fresh instance of it using the same configuration.
         * @returns The cloned instance.
         */
        public clone(): DesktopConsole {
            const clone = super.clone();
            // TODO Add additional parameters to the clone if necessary for your class, otherwise remove this override method.
            return clone as DesktopConsole;
        }
    }
}