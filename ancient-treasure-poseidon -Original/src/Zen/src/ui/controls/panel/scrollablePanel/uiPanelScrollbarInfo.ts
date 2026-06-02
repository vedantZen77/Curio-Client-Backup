module Zen {

    /**
     * Represents configuration to be used for scrollbars.
     */
    export class UIPanelScrollbarInfo {

        /**
         * The width of the scrollbar handle.
         */
        public handleWidth: number = 12;

        /**
         * The minimum length of the scrollbar handle.
         */
        public minHandleLength: number = 20;

        /**
         * The width of the scrollbar track. Should be at least the size of the handle, if not larger.
         */
        public width: number = 8;

        /**
         * The static length of the scrollbar handle. This should be set only if a static size is required for the handle.
         */
        public handleLength: number;

        /**
         * The component name for the scrollbar track.
         */
        public trackComponent: string;

        /**
         * The component name for the scrollbar handle.
         */
        public handleComponent: string;

        /**
         * The width of the scroll handle hit area. Default: 20
         */
        public hitAreaWidth: number = 20;

        /**
         * The height of the scroll handle hit area. Default: undefined. Dynamically calculated unless defined.
         */
        public hitAreaHeight: number;

        /**
         * The default configuration for all scrollbars.
         */
        public static get default(): UIPanelScrollbarInfo {
            return UIPanelScrollbarInfo.fromProperties( "Console_Panel_Scrollbar_Bar", "Console_Panel_Scrollbar_Handle" );
        }

        /**
         * Configures this object from the provided JSON.
         * @param jsonConfiguration The JSON to be configured from.
         */
        public configureFromJson( jsonConfiguration: any ): void {
            if ( jsonConfiguration.handleWidth !== undefined ) {
                this.handleWidth = Number( jsonConfiguration.handleWidth );
            }

            if ( jsonConfiguration.minHandleLength !== undefined ) {
                this.minHandleLength = Number( jsonConfiguration.minHandleLength );
            }

            if ( jsonConfiguration.width !== undefined ) {
                this.width = Number( jsonConfiguration.width );
            }

            if ( jsonConfiguration.handleLength !== undefined ) {
                this.handleLength = Number( jsonConfiguration.handleLength );
            }

            if ( jsonConfiguration.trackComponent !== undefined ) {
                this.trackComponent = String( jsonConfiguration.trackComponent );
            }

            if ( jsonConfiguration.handleComponent !== undefined ) {
                this.handleComponent = String( jsonConfiguration.handleComponent );
            }

            if ( jsonConfiguration.hitAreaWidth !== undefined ) {
                this.hitAreaWidth = Number( jsonConfiguration.hitAreaWidth );
            }

            if ( jsonConfiguration.hitAreaHeight !== undefined ) {
                this.hitAreaHeight = Number( jsonConfiguration.hitAreaHeight );
            }
        }

        private static fromProperties( trackComponent: string, handleComponent: string ): UIPanelScrollbarInfo {
            let info = new UIPanelScrollbarInfo();
            info.trackComponent = trackComponent;
            info.handleComponent = handleComponent;
            return info;
        }
    }
}