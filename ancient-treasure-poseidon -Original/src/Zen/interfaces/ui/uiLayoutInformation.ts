module Zen {

    /**
     * Defines how a UI control should layout its contents, including
     * alignment, flow, and overflow.
     */
    export class UILayoutInformation {

        /**
         * The layout mode that will be used. Default: UILayoutMode.ABSOLUTE
         */
        public layoutMode: UILayoutMode = UILayoutMode.ABSOLUTE;

        /**
         * The priority axis when positioning elements using the flow layout mode. Default: UIFlowPriority.HORIZONTAL
         */
        public flowPriority: UIFlowPriority = UIFlowPriority.HORIZONTAL;

        /**
         * The flow direction when positioning elements horizontally. Default: UIHorizontalFlow.LEFT_TO_RIGHT
         */
        public horizontalFlow: UIHorizontalFlow = UIHorizontalFlow.LEFT_TO_RIGHT;

        /**
         * The flow direction when positioning elements vertically. Default: UIVerticalFlow.TOP_TO_BOTTOM
         */
        public verticalFlow: UIVerticalFlow = UIVerticalFlow.TOP_TO_BOTTOM;

        /**
         * The alignment of elements along the horizontal axis. Default: UIHorizontalAlignment.LEFT
         */
        public horizontalAlignment: UIHorizontalAlignment = UIHorizontalAlignment.LEFT;

        /**
         * The alignment of elements along the vertical axis. Default: UIVerticalAlignment.TOP
         */
        public verticalAlignment: UIVerticalAlignment = UIVerticalAlignment.TOP;

        /**
         * The origin horizontal edge which child elements will be aligned to. Default: UIHorizontalAlignment.LEFT
         */
        public horizontalOrigin: UIHorizontalAlignment = UIHorizontalAlignment.LEFT;

        /**
         * The origin vertical edge which child elements will be aligned to. Default: UIVerticalAlignment.TOP
         */
        public verticalOrigin: UIVerticalAlignment = UIVerticalAlignment.TOP;

        /**
         * The overflow mode used when elements overflow its parent container. Default: UIOverflowMode.SHOW
         */
        public overflowMode: UIOverflowMode = UIOverflowMode.SHOW;

        /**
         * The overflow mode used when elements overflow its parent container in the X direction. Overrides overflowMode for this direction. 
         * Default: UIOverflowMode.SHOW
         */
        public overflowXMode: UIOverflowMode = UIOverflowMode.SHOW;

        /**
         * The overflow mode used when elements overflow its parent container in the Y direction. Overrides overflowMode for this direction. 
         * Default: UIOverflowMode.SHOW
         */
        public overflowYMode: UIOverflowMode = UIOverflowMode.SHOW;

        /**
         * The padding of the control this layout information is attached to.
         */
        public padding: UIPadding = UIPadding.zero;

        /**
         * The scrollbar configuration.
         */
        public scrollbars: UIPanelScrollbarInfo = UIPanelScrollbarInfo.default;

        /**
         * If true, child content will wrap itself to the bounds of this panel. Default: true
         */
        public wrapContent: boolean = true;

        /**
         * Configures this object from the provided JSON.
         * @param jsonConfiguration The JSON to be configured from.
         */
        public configureFromJson( jsonConfiguration: any ): void {

            if ( jsonConfiguration.layoutMode !== undefined ) {
                this.layoutMode = jsonConfiguration.layoutMode;
            }

            if ( jsonConfiguration.flowPriority !== undefined ) {
                this.flowPriority = jsonConfiguration.flowPriority;
            }

            if ( jsonConfiguration.horizontalFlow !== undefined ) {
                this.horizontalFlow = jsonConfiguration.horizontalFlow;
            }

            if ( jsonConfiguration.verticalFlow !== undefined ) {
                this.verticalFlow = jsonConfiguration.verticalFlow;
            }

            if ( jsonConfiguration.horizontalAlignment !== undefined ) {
                this.horizontalAlignment = jsonConfiguration.horizontalAlignment;
            }

            if ( jsonConfiguration.verticalAlignment !== undefined ) {
                this.verticalAlignment = jsonConfiguration.verticalAlignment;
            }

            if ( jsonConfiguration.horizontalOrigin !== undefined ) {
                this.horizontalOrigin = jsonConfiguration.horizontalOrigin;
            }

            if ( jsonConfiguration.verticalOrigin !== undefined ) {
                this.verticalOrigin = jsonConfiguration.verticalOrigin;
            }

            if ( jsonConfiguration.overflowMode !== undefined ) {
                this.overflowMode = jsonConfiguration.overflowMode;
            }

            if ( jsonConfiguration.overflowXMode !== undefined ) {
                this.overflowXMode = jsonConfiguration.overflowXMode;
            }

            if ( jsonConfiguration.overflowYMode !== undefined ) {
                this.overflowYMode = jsonConfiguration.overflowYMode;
            }

            if ( jsonConfiguration.padding !== undefined ) {
                this.padding = jsonConfiguration.padding;
            }

            if ( jsonConfiguration.scrollbars !== undefined ) {
                this.scrollbars.configureFromJson( jsonConfiguration.scrollbars );
            }

            if ( jsonConfiguration.wrapContent !== undefined ) {
                this.wrapContent = jsonConfiguration.wrapContent;
            }
        }
    }
}