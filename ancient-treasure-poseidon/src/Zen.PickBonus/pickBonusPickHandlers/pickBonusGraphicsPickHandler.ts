namespace Zen.PickBonus {

    /**
     * The type used to map colors of selectable items to their components.
     */
    interface IGraphicColorEntry {

        /**
         * The resulting item IDs which should use this entry's color when selected.
         */
        itemIds: string[];

        /**
         * The color matching items should become when selected.
         */
        color: any;
    }

    /**
     * A pick bonus handler for handling objects which are using graphics components for part of their display.
     * This handler assumes that pick items have a graphics component attached are operate on them accordingly.
     * 
     * This handler is mainly useful when working with a pick bonus whose assets are not yet completed, allowing
     * you to prototype the feature using graphics objects of varying colors for different selection states.
     */
    export class PickBonusGraphicsPickHandler implements IPickBonusPickHandler {

        /**
         * A set of entries pairing a color with a set of result item IDs that should use the color once picked.
         */
        protected _colorsById: IGraphicColorEntry[];

        /**
         * The color pick items should be set to when they are reset.
         */
        protected _resetColor: any;

        /**
         * The color pick items should be set to when they are picked for selection but the pick result hasn't come back yet.
         */
        protected _prePickColor: any;

        /**
         * The string type used to denote via config that this pick handler type should be used.
         */
        public type: string = "graphicsPickHandler";

        /**
         * The signal that will be emitted from when this handler completes.
         */
        public onPickHandlingComplete: Zen.BaseSignal;

        /**
         * Constructs a new instance of this pick item handler. This is a factory product and as such configurable
         * properties must be passed via {@link applyParams}.
         */
        public constructor() {
            this.onPickHandlingComplete = new Zen.BaseSignal();
        }

        /**
         * Called by the pick manager when an item should be reset to its default, unselected state.
         * @param item The item whose state should be set.
         */
        public onReset( item: PickBonusItem ): void {

            // Set the color of any graphics components on the target.
            for ( const component of item.components ) {
                if ( component instanceof Zen.GraphicsComponent ) {
                    component.color = this._resetColor;
                    break;
                }
            }
        }

        /**
         * Called by the pick manager when an item is selected for pick, right before the pick request is sent.
         * @param item The game object representing the item that was selected to be picked.
         */
        public onPrePick( item: PickBonusItem ): void {

            // Set the color of any graphics components on the target.
            for ( const component of item.components ) {
                if ( component instanceof Zen.GraphicsComponent ) {
                    component.color = this._prePickColor;
                    break;
                }
            }
        }

        /**
         * Called by the pick manager when an item is successfully picked, after the server response comes in.
         * @param item The game object representing the item that was successfully picked.
         * @param pick The resulting pick data, parsed from the server response.
         */
        public onPick( item: PickBonusItem, pick: Zen.Slots.IBonusPick ): void {
            for ( const colorEntry of this._colorsById ) {
                if ( colorEntry.itemIds.indexOf( pick.results[0].id ) < 0 ) {
                    continue;
                }

                // Set the color of any graphics components on the target.
                for ( const component of item.components ) {
                    if ( component instanceof Zen.GraphicsComponent ) {
                        component.color = colorEntry.color;
                    }
                }

                break;
            }

            this.onPickHandlingComplete.emit();
        }

        /**
         * Loads the settings from the provided config into this object.
         * @param params The config to populate from.
         */
        public applyParams( params: any ): void {
            this._colorsById = params.colorsById;
            this._resetColor = ( params._resetColor ?? 0x000000 );
            this._prePickColor = ( params.prePickColor ?? 0x555555 );
        }
    }

    Zen.Factory.register( PickBonusGraphicsPickHandler, "graphicsPickHandler" );
}