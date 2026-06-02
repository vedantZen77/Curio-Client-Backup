module Zen {

    /**
     * Base filter component.
     */
    export abstract class BaseFilterComponent extends BaseComponent {

        /**
         * The base filter. Derived classes must instantiate as whichever type is needed.
         */
        protected _filter: IFilter;

        /**
         * Creates a new Base Filter component.
         * @param config The configuration for this component.
         */
        public constructor( config: BaseComponentConfig ) {
            super( config );
        }

        /**
         * Gets a reference to the filter object.
         */
        public get filter(): IFilter {
            return this._filter;
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {
            super.load();
            this._filter.load();
        }

        /**
         * Performs unload operations on this component.
         */
        public unload(): void {
            if ( this._isLoaded ) {
                if ( this._filter ) {
                    this._filter.destroy();
                    this._filter = null;
                }
                super.unload();
            }
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            if ( this._filter ) {
                this._filter.destroy();
                this._filter = null;
            }

            super.destroy();
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public abstract clone(): BaseFilterComponent;
    }
}
