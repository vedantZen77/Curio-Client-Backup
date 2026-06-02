module Zen.Slots {

    /**
     * Represents the configuration for free games.
     */
    export class FreeGamesConfig {

        /** The features in which free games actions may be executed. */
        public allowedFeatures: string[] = [];

        /** The names of features in which the expiration/resume/accept new offer screens are allowed. */
        public allowedExpirationFeatures: string[] = [];

        /** The names of features where the win amount is cleared upon activation */
        public clearWinAmountOnActivationFeatures: string[] = [];

        /** The names of features where the rubbish bin should be shown. In most cases, this is just the base game (or transition back to). */
        public rubbishBinAllowedFeatures: string[] = [];

        /** The names of features in which updates to the free games console are allowed. */
        public allowedConsoleUpdateFeatures: string[] = [];

        /**
         * Parses the provided JSON to fill out the properties of this configuration.
         * @param json The JSON to be parsed.
         */
        public populateFromJson( json: any ): void {
            if ( Utilities.exists( json.allowedFeatures ) ) {
                this.allowedFeatures = json.allowedFeatures as string[];
            } else {
                throw new Error( "FreeGamesConfig: Property 'allowedFeatures' must be defined as a string[]" );
            }

            if ( Utilities.exists( json.allowedExpirationFeatures ) ) {
                this.allowedExpirationFeatures = json.allowedExpirationFeatures as string[];
            } else {
                throw new Error( "FreeGamesConfig: Property 'allowedExpirationFeatures' must be defined as a string[]" );
            }

            if ( Utilities.exists( json.clearWinAmountOnActivationFeatures ) ) {
                this.clearWinAmountOnActivationFeatures = json.clearWinAmountOnActivationFeatures as string[];
            } else {
                throw new Error( "FreeGamesConfig: Property 'clearWinAmountOnActivationFeatures' must be defined as a string[]" );
            }

            if ( Utilities.exists( json.rubbishBinAllowedFeatures ) ) {
                this.rubbishBinAllowedFeatures = json.rubbishBinAllowedFeatures as string[];
            } else {
                throw new Error( "FreeGamesConfig: Property 'rubbishBinAllowedFeatures' must be defined as a string[]" );
            }

            if ( Utilities.exists( json.allowedConsoleUpdateFeatures ) ) {
                this.allowedConsoleUpdateFeatures = json.allowedConsoleUpdateFeatures as string[];
            } else {
                throw new Error( "FreeGamesConfig: Property 'allowedConsoleUpdateFeatures' must be defined as a string[]" );
            }
        }

        /**
         * Checks to see if the provided feature should clear its win amount upon activation of free games.
         * @param featureName The name of the feature to check.
         */
        public shouldClearWinAmountOnFreeGamesActivation( featureName: string ): boolean {
            return this.clearWinAmountOnActivationFeatures.indexOf( featureName ) !== -1;
        }

        /**
         * Checks to see if the provided feature should allow expiration/resume/accept new offer screens.
         * @param featureName The name of the feature to check.
         */
        public doesFeatureAllowExpiration( featureName: string ): boolean {
            return this.allowedExpirationFeatures.indexOf( featureName ) !== -1;
        }
    }
}