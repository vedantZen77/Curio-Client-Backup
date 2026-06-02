/// <reference path="../Zen.Hotfixes/paytableBackButtonType.ts" />

module Zen.Paytable {

    /**
     * Interface for progressive seed values
     */
    export interface IProgressiveSeedValue {
        /**
         * The progressive ID
         */
        progressiveId: number;

        /**
         * The default seed value if none is provided in the API
         */
        defaultSeedValue: number;
    }

    /**
     * Configuration specific to simplified paytables
     */
    export class SimplifiedPaytableConfig {

        /**
         * The asset name of the CSS file to use
         */
        public cssFile: string;

        /**
         * The asset name of the HTML file to use
         */
        public htmlFile: string;

        /**
         * The asset set that makes up the paytable
         */
        public assetSet: string;

        /**
         * The ID of the paytable DIV container
         * @default "paytableContainer"
         */
        public paytableContainer: string = "paytableContainer";

        /**
         * The ID of the paytable root scroll container
         */
        public paytableRootId: string;

        /**
         * The ID of the back button
         */
        public backButtonId: string;

        /**
         * The ID of the back button
         */
        public paytableBackButtonType: PaytableBackButtonType = PaytableBackButtonType.TOP_RIGHT;

        /**
         * The message code sent when the back button is clicked
         */
        public backButtonMessage: string;

        /**
         * The ID of the "responsible gaming" link
         */
        public responsibleGamingId: string;

        /**
         * Collection of values used to calculate payouts
         */
        public payouts: Dictionary<any>;

        /**
         * Array of messages sent when the paytable is opened
         */
        public openPaytableMessages: string[];

        /**
         * Array of messages sent when the paytable is closed
         */
        public closePaytableMessages: string[];

        /**
         * The Additional amount of space we want to add to the top padding offset, this is combined with the offset sent from V.
         */
        public additionalPaddingTop: number = 0;

        /**
         * The Additional amount of space we want to add to the bottom padding offset, this is combined with the offset sent from V.
         */
        public additionalPaddingBottom: number = 0;

        /**
         * Conditional sections of the paytable
         */
        public conditionalSections: Dictionary<Zen.Conditional> = {};

        /**
         * TRUE if the simplified paytable system should listen to fullscreen events and close the paytable.
         */
        public listenToFullScreenEvents: boolean = false;

        /**
         * The minimum amount of spacing to add to the bottom of paytable elements
         */
        public bottomMinimumSpacing: number = 0;

        /**
         * Array of progressive seed value defaults
         */
        public progressiveSeeds: IProgressiveSeedValue[] = [];

        /**
         * Populates this simplified paytable configuration from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration from which this configuration will be built.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( Utilities.exists( jsonConfiguration.cssFile ) ) {
                this.cssFile = String( jsonConfiguration.cssFile );
            }

            if ( Utilities.exists( jsonConfiguration.htmlFile ) ) {
                this.htmlFile = String( jsonConfiguration.htmlFile );
            }

            if ( Utilities.exists( jsonConfiguration.assetSet ) ) {
                this.assetSet = String( jsonConfiguration.assetSet );
            }

            if ( Utilities.exists( jsonConfiguration.paytableContainer ) ) {
                this.paytableContainer = String( jsonConfiguration.paytableContainer );
            }

            if ( Utilities.exists( jsonConfiguration.backButtonId ) ) {
                this.backButtonId = String( jsonConfiguration.backButtonId );
            }

            if ( Utilities.exists( jsonConfiguration.paytableBackButtonType ) ) {
                this.paytableBackButtonType = jsonConfiguration.paytableBackButtonType;
            }

            if ( Utilities.exists( jsonConfiguration.backButtonMessage ) ) {
                this.backButtonMessage = String( jsonConfiguration.backButtonMessage );
            }

            if ( Utilities.exists( jsonConfiguration.responsibleGamingId ) ) {
                this.responsibleGamingId = String( jsonConfiguration.responsibleGamingId );
            }

            if ( Utilities.exists( jsonConfiguration.payouts ) ) {
                this.payouts = jsonConfiguration.payouts;
            }

            if ( Utilities.exists( jsonConfiguration.openPaytableMessages ) ) {
                this.openPaytableMessages = jsonConfiguration.openPaytableMessages;
            }

            if ( Utilities.exists( jsonConfiguration.closePaytableMessages ) ) {
                this.closePaytableMessages = jsonConfiguration.closePaytableMessages;
            }

            if ( Utilities.exists( jsonConfiguration.additionalPaddingTop ) ) {
                this.additionalPaddingTop = jsonConfiguration.additionalPaddingTop;
            }
            if ( Utilities.exists( jsonConfiguration.additionalPaddingBottom ) ) {
                this.additionalPaddingBottom = jsonConfiguration.additionalPaddingBottom;
            }

            if ( Utilities.exists( jsonConfiguration.bottomMinimumSpacing ) ) {
                this.bottomMinimumSpacing = jsonConfiguration.bottomMinimumSpacing;
            }

            if ( Utilities.exists( jsonConfiguration.conditionalSections ) ) {
                for ( let key of Object.keys( jsonConfiguration.conditionalSections ) ) {
                    this.conditionalSections[key] = new Zen.Conditional( jsonConfiguration.conditionalSections[key] );
                }
            }

            if ( Utilities.exists( jsonConfiguration.listenToFullScreenEvents ) ) {
                this.listenToFullScreenEvents = Boolean( jsonConfiguration.listenToFullScreenEvents );
            }

            if ( Utilities.exists( jsonConfiguration.progressiveSeeds ) ) {
                this.progressiveSeeds = jsonConfiguration.progressiveSeeds;
            }
        }
    }
}