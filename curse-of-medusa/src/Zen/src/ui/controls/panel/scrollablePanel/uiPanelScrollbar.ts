module Zen {

    /**
     * Represents a scrollbar for a UIPanel.
     */
    export class UIPanelScrollbar extends GameObject {

        private _direction: UIPanelScrollbarDirection;
        private _panel: UIScrollablePanel;
        private _background: IComponent;
        private _handle: UIPanelScrollbarHandle;
        private _percentScrolled: number = 0;
        private _scrollConfig: UIPanelScrollbarInfo;

        /**
         * Creates a new scrollbar.
         * @param panel The panel to which this scrollbar belongs.
         * @param direction The direction of this scrollbar.
         * @param scrollbarConfig The configuration for this scrollbar.
         */
        public constructor( panel: UIScrollablePanel, direction: UIPanelScrollbarDirection, scrollbarConfig: UIPanelScrollbarInfo ) {
            super( new UIPanelScrollbarConfig( UIPanelScrollbar.getName( panel.name, direction ) ) );

            this._panel = panel;
            this._direction = direction;
            this._scrollConfig = scrollbarConfig;
        }

        /**
         * The direction of this scrollbar.
         */
        public get direction(): UIPanelScrollbarDirection {
            return this._direction;
        }

        /**
         * The panel to which this scrollbar belongs.
         */
        public get panel(): UIScrollablePanel {
            return this._panel;
        }

        /**
         * The size of this track.
         */
        public get trackSize(): number {
            if ( this._direction === UIPanelScrollbarDirection.VERTICAL ) {
                return this._background.displayObject.height;
            } else {
                return this._background.displayObject.width;
            }
        }

        /**
         * Performs initialization and linking routines on this scrollbar.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {

            // Background component.
            let bgTemplate = components[this._scrollConfig.trackComponent];
            if ( !Utilities.exists( bgTemplate ) ) {
                throw new Error( `Scrollbar trackComponent named '${this._scrollConfig.trackComponent}' was not found..` );
            }
            this._background = bgTemplate.clone();
            this.addComponent( this._background );

            this._handle = new UIPanelScrollbarHandle( this, this._scrollConfig );

            // Center it within the track
            let diff = this._scrollConfig.width - this._scrollConfig.handleWidth;
            if ( this._direction === UIPanelScrollbarDirection.VERTICAL ) {
                this._handle.transform.position.x = diff / 2;
            } else {
                this._handle.transform.position.y = diff / 2;
            }

            this.addChild( this._handle );

            super.initialize( components, behaviors );
        }

        /**
         * Performs preupdate procedures on this scrollbar.
         */
        public preupdate(): void {
            super.preupdate();

            if ( Utilities.exists( this._background ) ) {
                this._background.displayObject.bindInteractionEvent( "pointerdown", this.onDownEvent, this );
            } else {
                zenDiagnostics.warn( "UIPanelScrollbar - '" + this.name + "', Interacton events cannot not be added without a display object." );
            }

            this.updateDimensions( this._panel.contentRatio, true );
        }

        /**
         * Enables this scroll bar for use.
         */
        public enable(): void {

            // TODO: Implement this.
        }

        /**
         * Disables this scroll bar for use. This leaves the control there visually, but
         * is not available for use.
         */
        public disable(): void {

            // TODO: Implement this.
        }

        /**
         * Tick this scrollbar up by the given amount. Typically used by mousewheel events.
         * @param percentAmount The percentage amount to tick by.
         */
        public scrollTickUp( percentAmount: number ): void {
            this._percentScrolled += percentAmount;
            if ( this._percentScrolled > 1.0 ) {
                this._percentScrolled = 1.0;
            }
            this.setScrollPercent( this._percentScrolled );
        }

        /**
         * Tick this scrollbar down by the given amount. Typically used by mousewheel events.
         * @param percentAmount The percentage amount to tick by.
         */
        public scrollTickDown( percentAmount: number ): void {
            this._percentScrolled -= percentAmount;
            if ( this._percentScrolled < 0 ) {
                this._percentScrolled = 0;
            }
            this.setScrollPercent( this._percentScrolled );
        }

        /**
         * Sets the scroll percentage of this scrollbar, and updates the handle position to reflect this.
         * @param percent The percentage to scroll to.
         */
        public setScrollPercent( percent: number ): void {
            this._percentScrolled = percent;
            if ( this._direction === UIPanelScrollbarDirection.VERTICAL ) {
                let diff = this._background.displayObject.height - this._handle.gripSize;
                this._handle.transform.position.y = diff * this._percentScrolled;
            } else {
                let diff = this._background.displayObject.width - this._handle.gripSize;
                this._handle.transform.position.x = diff * this._percentScrolled;
            }
        }

        /**
         * Updates this scrollbar to reflect the content versus the panel size, and updates sizes accordingly.
         * @param contentRatio The content ratio (panel size/content size)
         * @param bothVisible Indicates if both scrollbars are visible. If true, prevents the scrollbars from extending
         * the full distance. Otherwise, scrollbars extend the distance of the panel.
         */
        public updateDimensions( contentRatio: Vector2, bothVisible: boolean ): void {
            let ratio: number;

            // If both bars are visible, they should not extend fully to the corner.
            let barExtentAmount = bothVisible ? this._scrollConfig.width : 0;

            let backgroundDisplayObject = this._background.displayObject;
            if ( this._direction === UIPanelScrollbarDirection.VERTICAL ) {
                this.transform.position.x = this._panel.size.width - this._scrollConfig.width;
                this.transform.position.y = this._panel.margin.top;
                backgroundDisplayObject.width = this._scrollConfig.width;
                backgroundDisplayObject.height = this._panel.size.height - barExtentAmount;

                ratio = contentRatio.y;
            } else {
                this.transform.position.x = this._panel.margin.left;
                this.transform.position.y = this._panel.size.height - this._scrollConfig.width;
                backgroundDisplayObject.width = this._panel.size.width - barExtentAmount;
                backgroundDisplayObject.height = this._scrollConfig.width;

                ratio = contentRatio.x;
            }

            // Resize grip handle
            this._handle.resize( ratio, this.trackSize );
            this.setScrollPercent( this._percentScrolled );
        }

        /**
         * Interaction event triggered by the pressing of the mouse or touch.
         */
        protected onDownEvent( event: IMouseEvent ): void {

            // TODO: This isn't right and needs to be fixed.
            // let worldScale = this.getWorldTransform().scale;
            // let clickPos: number;
            // let diff = this.trackSize - this._handle.gripSize;
            // if ( this.direction === UIPanelScrollbarDirection.VERTICAL ) {
            //     clickPos = event.data.global.y / worldScale.y;
            //     let percent = clickPos / diff;
            //     this.panel.setScrollVertical( percent );
            // } else {
            //     clickPos = event.data.global.x / worldScale.x;
            //     let percent = clickPos / diff;
            //     this._panel.setScrollHorizontal( percent );
            // }
        }

        private static getName( panelName: string, direction: UIPanelScrollbarDirection ): string {
            let letter = ( direction === UIPanelScrollbarDirection.VERTICAL ) ? "v" : "h";
            return panelName + "_" + letter + "ScrollBar";
        }
    }
}