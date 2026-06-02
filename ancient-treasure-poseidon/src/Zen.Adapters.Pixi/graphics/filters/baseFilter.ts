module Zen {

    /**
     * Represents a base class from which all filter classes should inherit.
     */
    export abstract class PixiBaseFilter implements IFilter {
        
        /** Whether the filter is loaded. */
        protected _isLoaded: boolean;

        /** Whether the filter is dirty. */
        protected _isDirty: boolean;

        /** The internal filter. */
        protected _internalFilter: any;

        /**
         * Creates a new instance of a base filter. Marked as protected to prohibit instantiation.
         */
        protected constructor() {
            this._isDirty = true;
            this._isLoaded = false;
        }

        /**
         * Releases resources held by this filter.
         */
        public destroy(): void {
            this._internalFilter = undefined;
        }

        /**
         * Gets the amount of extra space to add to the width and height of this filter application area.
         */
        public get padding(): number {
            return this._internalFilter.padding;
        }

        /**
         * Sets the amount of extra space to add to the width and height of this filter application area.
         * @param value The amount of extra space to add to the width and height of this filter application area.
         */
        public set padding( value: number ) {
            this._internalFilter.padding = value;
        }

        /**
         * Returns the internal adapter object for this filter.
         */
        public get internalData(): any {
            return this._internalFilter;
        }

        /**
         * Performs loading routines on this filter.
         */
        public load(): void {
            this._isLoaded = true;
        }

        /**
         * Performs unloading routines on this filter.
         */
        public unload(): void {
            this._isLoaded = false;
        }

        /**
         * Performs update routines on this filter.
         * @param dt The delta time since the last frame in milliseconds.
         */
        public update( dt: number ): void {
            if ( this._isLoaded && this._isDirty ) {
                this.apply();
            }
        }

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        public apply(): void {
            this._isDirty = false;
        }
    }
}