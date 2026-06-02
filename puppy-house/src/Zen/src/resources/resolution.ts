module Zen {

    /** Resolution type */
    export enum ResolutionType {
        /** Unknown */
        UNKNOWN = "unknown",
        /** Desktop */
        DESKTOP = "desktop",
        /** Phone */
        PHONE = "phone",
        /** Tablet */
        TABLET = "tablet",
        /** Any */
        ANY = "any"
    }

    /**
     *  Holds information about a specific resolution
     */
    export class Resolution {

        /**
         * X value of the resolution
         */
        private _resX: number;

        /**
         * Y value of the resolution
         */
        private _resY: number;

        /**
         * Aspect ratio
         */
        private _aspect: number;

        /**
         * Asset path of the resolution
         */
        private _assetPath: string;

        /**
         * Relevance of the resolution
         */
        private _relevance: number;

        /**
         * Type of the resolution
         */
        private _resolutionType: ResolutionType = ResolutionType.ANY;

        /**
         * @param resX - X value of the resolution
         * @param resY - Y value of the resolution
         * @param assetPath - Path to the asset
         * @param consoleAssetPath - Path to the console asset
         * @param resType - Type of resolution
         */
        public constructor( resX: number, resY: number, assetPath: string, resType: ResolutionType ) {
            this._resX = resX;
            this._resY = resY;
            this._aspect = ( this._resX > this._resY ? ( this._resX / this._resY ) : ( this._resY / this._resX ) );
            this._assetPath = ( assetPath ? assetPath : String( resX ) + "x" + String( resY ) );
            this._relevance = 0;
            this._resolutionType = ( resType ? resType : ResolutionType.ANY );
            // $dbg = zenDiagnostics.debug("new Resolution() - resX:" + resX + ", resY:" + resY + ", aspect:" + this._aspect);
        }

        /**
         * Returns x value of resolution
         */
        public get x(): number {
            return this._resX;
        }

        /**
         * Returns y value of resolution
         */
        public get y(): number {
            return this._resY;
        }

        /**
         * Returns aspect ratio of resolution
         */
        public get aspect(): number {
            return this._aspect;
        }

        /**
         * Returns asset path of resolution
         */
        public get assetPath(): string {
            return this._assetPath;
        }

        /**
         * Returns the relevance of the resolution
         */
        public get relevance(): number {
            return this._relevance;
        }

        /**
         * Sets the relevance of the resolution
         * @param rel - The relevance of the resolution
         */
        public set relevance( rel: number ) {
            this._relevance = rel;
        }

        /**
         * Returns the type of the resolution
         */
        public get type(): ResolutionType {
            return this._resolutionType;
        }

        /**
         * Sets the type of the resolution
         * @param value - The type of resolution
         */
        public set type( value: ResolutionType ) {
            this._resolutionType = value;
        }

    }
}