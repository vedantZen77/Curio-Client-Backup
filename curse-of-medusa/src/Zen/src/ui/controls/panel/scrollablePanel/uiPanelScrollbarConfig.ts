module Zen {

    /**
     * Configuration for the UIPanelScrollbar
     */
    export class UIPanelScrollbarConfig extends GameObjectConfig {

        /**
         * The configuration for a scrollbar.
         * @param name The name of this scrollbar.
         */
        public constructor( name: string ) {
            super();

            this.name = name;
        }
    }
}