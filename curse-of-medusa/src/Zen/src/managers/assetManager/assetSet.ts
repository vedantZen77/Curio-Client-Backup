/// <reference path="assetState.ts" />

module Zen {

    /**
     * A class that defines a group of asset IDs in Zen
     */
    export class AssetSet {

        /**
         * The list of assets in a given asset set
         */
        public assetList: string[];

        /**
         * The unique ID of the asset set
         */
        public setId: string;

        /**
         * The asset set's current state
         */
        public state: AssetState;

        /**
         * Flag that defines whether the items in an asset set are part of the preloader. This is used to determine the 
         * completion percentage for the on screen loading bar.
         */
        public isPreloadedSet: boolean;

        /**
         * Array of dependencies before the asset set attempts to load
         */
        public dependencies: string[];

        /**
         * Reference count for the asset set. Used to manager whether it is actively loading or not.
         */
        public referenceCount: number;

        /**
         * Flag to force "load on demand". If TRUE, will not be set to load automatically once primary assets are loaded.
         */
        public loadOnDemand: boolean;

        /**
         * Creates a new asset set which stores a list of assets as references by name.
         * @param id The unique ID of the asset set.
         */
        public constructor( id?: string ) {
            this.setId = id;
            this.assetList = [];
            this.isPreloadedSet = false;
            this.state = AssetState.PENDING;
            this.referenceCount = 0;
            this.loadOnDemand = false;
        }

        /**
         * Returns the number of pending assets in the set. Used to calculate the number of assets that are actually pending
         * to adjust the progress bar accordingly.
         * @returns The number of assets still pending in the asset set
         */
        public get assetCount(): number {
            return this.assetList.length;
        }

        /**
         * Adds an asset to the asset set and clears the completion flag.
         * @param assetId The unique ID of the asset
         */
        public addAsset( assetId: string ): void {
            if ( this.assetList !== undefined && ( this.assetList.indexOf( assetId ) === -1 ) ) {
                this.assetList.push( assetId );
            }
        }

        /**
         * Removes an asset from the asset set and, if all assets are loaded, sets the completion flag.
         * @param assetId The unique ID of the asset
         * @returns True if the asset was found and removed.
         */
        public removeAsset( assetId: string ): boolean {
            if ( this.assetList !== undefined ) {
                let pos = this.assetList.indexOf( assetId );
                if ( pos >= 0 ) {
                    this.assetList.splice( pos, 1 );
                    return true;
                }
            }

            return false;
        }

        /**
         * Analyzes the dependency list of all the assets in the asset set.
         * @returns An array of assets that are ready to be loaded
         */
        public scanAssets(): Asset[] {
            let assetList: Asset[] = [];

            if ( this.assetList.length > 0 ) {
                for ( let assetName of this.assetList ) {
                    const asset = AssetManager.getAsset( assetName );

                    // Skip assets that aren't pending anymore or that are already loading.
                    if ( asset.state !== AssetState.PENDING ) {
                        continue;
                    }

                    // Ensure the dependencies are loaded for the iterated asset
                    if ( asset.dependencies && ( asset.dependencies.length > 0 ) ) {
                        let j = 0;
                        while ( j < asset.dependencies.length ) {

                            // Dependencies can either be an asset OR asset set (by ID) so check for both.
                            if ( AssetManager.isAssetLoaded( asset.dependencies[j] ) || AssetManager.isAssetSetLoaded( asset.dependencies[j] ) ) {
                                asset.dependencies.splice( j, 1 );
                            } else {
                                j++;
                            }
                        }

                        // If it has any dependencies left, we must skip it.
                        if ( asset.dependencies.length > 0 ) {
                            continue;
                        }
                    }

                    assetList.push( asset );
                }
            }

            return ( ( assetList.length > 0 ) ? assetList : undefined );
        }
    }
}