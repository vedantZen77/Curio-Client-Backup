module Zen.Console {

    /**
     * Base desktop panel game object.
     */
    export class BasePopupPanel extends UIPanel {

        private _scrollableContentName: string;
        private _shadowTopName: string;
        private _shadowBottomName: string;

        /**
         * Scrollable content panel.
         */
        protected _scrollableContent: UIScrollablePanel;

        /**
         * Top shadow.
         */
        protected _shadowTop: UIPanel;

        /**
         * Bottom shadow.
         */
        protected _shadowBottom: UIPanel;

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: BasePopupPanelConfig ) {
            super( config );

            this._scrollableContentName = config.scrollableContentName;
            this._shadowTopName = config.shadowTopName;
            this._shadowBottomName = config.shadowBottomName;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this._scrollableContent = undefined;
            this._shadowTop = undefined;
            this._shadowBottom = undefined;
        }

        /**
         * Performs initialization and component linking operations.
         * @param components The dictionary of components to link against.
         * @param behaviors The dictionary of behaviors to link against.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );
        }

        /**
         * Invoked once after the game object is loaded one frame before the update cycle begins.
         */
        public preupdate(): void {
            super.preupdate();

            // Get refs to nested children
            this._scrollableContent = this.getObject( this._scrollableContentName ) as UIScrollablePanel;
            this._shadowTop = this.getObject( this._shadowTopName ) as UIPanel;
            this._shadowBottom = this.getObject( this._shadowBottomName ) as UIPanel;
        }

        /**
         * Called every frame, updating this game object and all of its components. Recursively updates child objects as well.
         * @param delta The delta time since the last update frame in milliseconds.
         */
        public update( delta: number ): void {
            super.update( delta );

            // Handle top shadow alpha
            if ( this._shadowTop && this._scrollableContent ) {
                let min = 0.0;
                let max = 0.05;
                let range = max - min;
                let current = this._scrollableContent.scrolledPercentV - min;
                this._shadowTop.alpha = Math.min( 1, ( current / range ) );
            }

            // Handle bottom shadow alpha
            if ( this._shadowBottom && this._scrollableContent ) {
                let min = 0.95;
                let max = 1.0;
                let range = max - min;
                let current = this._scrollableContent.scrolledPercentV - min;
                this._shadowBottom.alpha = Math.min( 1, 1 - ( current / range ) );
            }
        }
    }
}