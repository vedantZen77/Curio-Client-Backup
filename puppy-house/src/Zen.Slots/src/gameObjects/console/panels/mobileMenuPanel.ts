module Zen.Console {

    /**
     * Console menu on mobile to support scrolling with dynamic content "fade away" regions.
     */
    export class MobileMenuPanel extends UIPanel {

        private _scrollableContentName: string;
        private _shadowLeftName: string;
        private _shadowRightName: string;

        /**
         * Scrollable content panel.
         */
        protected _scrollableContent: UIScrollablePanel;

        /**
         * Left shadow.
         */
        protected _shadowLeft: UIPanel;

        /**
         * Right shadow.
         */
        protected _shadowRight: UIPanel;

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MobileMenuPanelConfig ) {
            super( config );

            this._scrollableContentName = config.scrollableContentName;
            this._shadowLeftName = config.shadowLeftName;
            this._shadowRightName = config.shadowRightName;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            // Each of these references are to children that were cleaned up by the above super call
            this._scrollableContent = undefined;
            this._shadowLeft = undefined;
            this._shadowRight = undefined;
        }

        /**
         * Invoked once after the game object is loaded one frame before the update cycle begins.
         */
        public preupdate(): void {
            super.preupdate();

            // Get refs to nested children
            this._scrollableContent = this.getObject( this._scrollableContentName ) as UIScrollablePanel;
            this._shadowLeft = this.getObject( this._shadowLeftName ) as UIPanel;
            this._shadowRight = this.getObject( this._shadowRightName ) as UIPanel;
        }

        /**
         * Called every frame, updating this game object and all of its components. Recursively updates child objects as well.
         * @param delta The delta time since the last update frame in milliseconds.
         */
        public update( delta: number ): void {
            super.update( delta );

            // Handle left shadow alpha
            if ( this._shadowLeft && this._scrollableContent ) {
                let min = 0.0;
                let max = 0.05;
                let range = max - min;
                let current = this._scrollableContent.scrolledPercentH - min;
                this._shadowLeft.alpha = Math.min( 1, ( current / range ) );
            }

            // Handle right shadow alpha
            if ( this._shadowRight && this._scrollableContent ) {
                let min = 0.95;
                let max = 1.0;
                let range = max - min;
                let current = this._scrollableContent.scrolledPercentH - min;
                this._shadowRight.alpha = Math.min( 1, 1 - ( current / range ) );
            }
        }

        /**
         * Performs the layout routine on this control.
         */
        public layout(): void {
            super.layout();

            if ( !this.isVisibleInTree() ) {
                return;
            }

            // Adjust the position of the left shadow to align with the left edge of the console menu
            if ( this._shadowLeft && this.uiParent ) {

                // X maps to height and Y maps to width here due to rotation of the asset
                let xOffset = this._shadowLeft.size.height / 2;
                let yOffset = this._shadowLeft.size.width / 2;

                // Nudge 1 additional pixel to the left to close any potential gap
                this._shadowLeft.transform.position.setValues( xOffset - 1, yOffset, 0 );
            }

            // Adjust the position of the right shadow to align with the right edge of the console menu
            if ( this._shadowRight && this.uiParent ) {

                // X maps to height and Y maps to width here due to rotation of the asset
                let xOffset = this.uiParent.size.width - ( this._shadowRight.size.height / 2 );
                let yOffset = this._shadowRight.size.width / 2;

                // Nudge 1 additional pixel to the right to close any potential gap
                this._shadowRight.transform.position.setValues( xOffset + 1, yOffset, 0 );
            }
        }
    }
}