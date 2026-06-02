module Zen.Console {

    /**
     * Distributes the center console bar items, while accounting for the left and right justified items and the configurable
     * spin button.
     */
    export class ConsoleBarDistributorBehavior extends TriggerOnMessageBehavior {

        private _leftContainer: UIPanel;
        private _centerContainer: UIPanel;
        private _rightContainer: UIPanel;
        private _leftContainerName: string;
        private _centerContainerName: string;
        private _rightContainerName: string;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ConsoleBarDistributorBehaviorConfig ) {
            super( config );

            this._leftContainerName = config.leftContainerName;
            this._centerContainerName = config.centerContainerName;
            this._rightContainerName = config.rightContainerName;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this._leftContainer = undefined;
            this._centerContainer = undefined;
            this._rightContainer = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            this._leftContainer = this.owningGameObject.getObject( this._leftContainerName ) as UIPanel;
            this._centerContainer = this.owningGameObject.getObject( this._centerContainerName ) as UIPanel;
            this._rightContainer = this.owningGameObject.getObject( this._rightContainerName ) as UIPanel;
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            // Early return if any of our containers are undefined
            if ( this._leftContainer === undefined || this._centerContainer === undefined || this._rightContainer === undefined ) {
                return;
            }

            // Get the contents width of the left-justified container
            const leftWidth = this.getContainerContentsWidth( this._leftContainer );

            // Get the contents width of the right-justifed container
            const rightWidth = this.getContainerContentsWidth( this._rightContainer );

            // Get the contents width of the center-justified container
            const occupiedWidth = this.getContainerContentsWidth( this._centerContainer );

            // Get the amount of available width to distribute our contents 
            const availableWidth = this._centerContainer.size.width - leftWidth - rightWidth;

            // Get the amount of available space for all combined gaps
            const availableGapWidth = availableWidth - occupiedWidth;

            // Get the number of visible controls in our center container to distribute
            const numItems = this.getNumVisibleControls( this._centerContainer );

            // Get the number of gaps that will be applied
            const numGaps = numItems + 1;

            // Get the width of an individual gap
            const gapWidth = availableGapWidth / numGaps;

            // Get the total width of all gaps combined
            const innerTotalGapWidth = gapWidth * ( numItems - 1 );

            // Get the total width of our contents and the gaps
            const totalWidth = occupiedWidth + innerTotalGapWidth;

            // Get the start position of our distributed items
            const startPosition = ( ( this._centerContainer.size.width ) / 2 ) - ( totalWidth / 2 );

            // Loop through all center contents items
            for ( let i = 0; i < this._centerContainer.content.children.length; i++ ) {
                let childControl = this._centerContainer.content.children[i] as UIControl;

                // Ignore non-visible items
                if ( childControl.isVisible ) {

                    // Get the previous visible sibling
                    let previousChildControl = this.getPreviousVisibleSibling( i, this._centerContainer );

                    // If a item has a previous sibling, position relative to it, otherwise initialize its position to the start position
                    if ( previousChildControl ) {
                        childControl.transform.position.x = previousChildControl.transform.position.x + previousChildControl.size.width;
                        childControl.transform.position.x += gapWidth;
                        childControl.transform.position.x -= previousChildControl.pivot.x;
                    } else {
                        childControl.transform.position.x = startPosition;
                    }

                    // Must account for pivots in order to distribute correctly
                    childControl.transform.position.x += childControl.pivot.x;
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new ConsoleBarDistributorBehavior( this._config as ConsoleBarDistributorBehaviorConfig );
        }

        /**
         * Gets the number of visible controls within a container.
         * @param container Container to search within.
         */
        private getNumVisibleControls( container: UIPanel ): number {
            let output = 0;
            for ( const child of container.content.children ) {
                let childControl: UIControl = child as UIControl;
                if ( childControl.isVisible ) {
                    output++;
                }
            }
            return output;
        }

        /**
         * Gets the previous visible sibling of an item within a container.
         * @param index         Index of the item to check against.
         * @param container     Container to search within.
         */
        private getPreviousVisibleSibling( index: number, container: UIPanel ): UIControl | undefined {
            for ( let i = index - 1; i >= 0; i-- ) {
                if ( container.content.children[i].isVisible ) {
                    return container.content.children[i] as UIControl;
                }
            }

            return undefined;
        }

        /**
         * Gets the combined contents width of a container, accounting for only visible
         * items and also their margins.
         * @param container Container to search within.
         */
        private getContainerContentsWidth( container: UIPanel ): number {
            let output = 0;

            for ( const child of container.content.children ) {
                let childControl: UIControl = child as UIControl;
                if ( childControl.isVisible ) {
                    output += childControl.size.width;
                    output += childControl.margin.left;
                    output += childControl.margin.right;
                }
            }

            return output;
        }
    }
}