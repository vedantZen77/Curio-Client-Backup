module Zen.Console {

    /**
     * Manages a pagination display.
     */
    export class PaginationBehavior extends BaseBehavior {

        private _scrollPanelName: string;
        private _activeAlpha: number;
        private _inactiveAlpha: number;
        private _paginationDotNames: string[];
        private _paginationDots: IGameObject[] = [];

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: PaginationBehaviorConfig ) {
            super( config );

            this._scrollPanelName = config.scrollPanelName;
            this._activeAlpha = config.activeAlpha;
            this._inactiveAlpha = config.inactiveAlpha;
            this._paginationDotNames = config.paginationDotNames;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._paginationDots = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            // Listen for scrolls
            this.subscribe( UIMessage.SCROLL_UPDATE, this.onScrollUpdated.bind( this ) );
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            // Get pagination dots
            for ( const paginationDotName of this._paginationDotNames ) {
                let dot = this.owningGameObject.getObject( paginationDotName );

                if ( dot === undefined ) {
                    throw new Error( "Pagination dot not found: " + paginationDotName + " in " + this.owningGameObject.name );
                }

                this._paginationDots.push( dot );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new PaginationBehavior( this._config as PaginationBehaviorConfig );
        }

        private onScrollUpdated( msg: IMessage ): boolean {
            let scrollPanelName: string = msg.parcel.name;

            if ( scrollPanelName === this._scrollPanelName ) {
                let percentH: number = msg.parcel.percentH;
                let index = NumberUtilities.clamp( Math.floor( percentH * this._paginationDots.length ), 0, this._paginationDots.length - 1 );

                for ( const paginationDot of this._paginationDots ) {
                    paginationDot.alpha = this._inactiveAlpha;
                }

                this._paginationDots[index].alpha = this._activeAlpha;

                return true;
            }

            return false;
        }
    }
}