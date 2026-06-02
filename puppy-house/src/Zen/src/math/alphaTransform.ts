/// <reference path="transform.ts" />

module Zen {

    /**
     * A specialized transform which includes an alpha property.
     * NOTE: This is used to retrieve bone position and state from spine, among other things
     */
    export class AlphaTransform extends Transform {

        /**
         * Value change code for the alpha
         */
        public static valueChangeCodeAlpha: number = 0;

        private _alpha: number;
        private _eventListener: ( code: number, oldValue: any, newValue: any ) => void;

        /**
         * Indicates whether changes to this object should trigger notifications. Default: true
         */
        public eventListenerEnabled: boolean = true;

        /**
         * Clean up event listener
         * NOTE: Any object that calls setEventListener on position, rotation scale or alpha needs to call destroy
         * on this transform when it is destroyed
         */
        public destroy(): void {
            this._eventListener = undefined;
            super.destroy();
        }

        /**
         * Determines equality between this transform and the provided transform
         * @param transform The transform being checked against.
         * @returns True if the passed the super class passes, and if the alpha is the same
         */
        public equals( transform: AlphaTransform ): boolean {
            return (
                super.equals( transform ) &&
                ( transform.alpha === this.alpha ) );
        }        

        /**
         * Gets the alpha value of this transform.
         */
        public get alpha(): number {
            return this._alpha;
        }

        /**
         * Sets the alpha value of this transform.
         * @param value The alpha value of this transform.
         */
        public set alpha( value: number ) {
            let oldAlpha: number = this._alpha;
            this._alpha = value;
            this.notifyPropertyChanged( AlphaTransform.valueChangeCodeAlpha, oldAlpha, this._alpha );
        }

        /**
         * Configures this transform from the provided JSON.
         * @param json The JSON to use during configuration.
         */
        public configureFromJSON( json: any ): void {
            super.configureFromJSON( json );

            if ( json.alpha !== undefined ) {
                this.alpha = json.alpha as number;
            }
        }

        /**
         * Copies the values from the source transform to this transform. Returns true if this transform was updated; otherwise false.
         * @param source The source transform to copy values from.
         * @returns True if this transform was updated; otherwise false.
         */
        public copyFrom( source: Zen.Transform ): boolean {
            let hasBeenUpdated: boolean = super.copyFrom( source );

            if ( source instanceof AlphaTransform ) {
                let sourceAlpha = source as AlphaTransform;
                if ( this._alpha !== sourceAlpha.alpha ) {
                    this._alpha = sourceAlpha.alpha;
                    hasBeenUpdated = true;
                }
            }

            return hasBeenUpdated;
        }

        /**
         * Makes and returns a new AlphaTransform with this one's properties copied into it.
         * @returns The duplicate transform.
         */
        public clone(): AlphaTransform {
            const clone = new AlphaTransform();
            clone.copyFrom( this );
            return clone;
        }        

        /**
         * Sets an event listener for this Vector3 when it is changed.
         * @param eventListener - Event listener to be set
         */
        public setEventListener( eventListener: ( code: number, oldValue: any, newValue: any ) => void ) {
            this._eventListener = eventListener;
        }

        private notifyPropertyChanged( code: number, oldValue: any, newValue: any ) {
            if ( this._eventListener && this.eventListenerEnabled ) {
                this._eventListener( code, oldValue, newValue );
            }
        }
    }
}