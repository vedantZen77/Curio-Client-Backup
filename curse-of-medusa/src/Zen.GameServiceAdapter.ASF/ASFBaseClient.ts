/// <reference path="config/ASFConfiguration.ts" />
/// <reference path="translator/ASFTranslator.ts" />

module Zen.GameServiceAdapter {

    /**
     * The abstract class definition for the ASF adapter
     * This is used by both the native ASF client as well as Recode
     */
    export abstract class ASFBaseClient<TConfig extends ASFConfiguration> extends BaseGameService implements IGameService {

        private static _dataCollection: Dictionary<IASFDataContainer> = {};

        private static _betSettings: Dictionary<ASFBet> = {};

        private static readonly DEFAULT_OFFER_ID: string = "Default";

        /**
         * The ASF configuration
         */
        public configuration: TConfig;

        /**
         * Gets a data container from the collection
         * @param key The data container ID
         */
        public static getContainer<T extends IASFDataContainer>( key: ASFCollection ): T {
            return ( ASFClient._dataCollection[key] as T );
        }

        /**
         * Adds a data container to the collection
         * @param container The data container
         */
        public static addContainer( container: IASFDataContainer ): void {
            ASFClient._dataCollection[container.id] = container;
        }

        /**
         * Removes a data container from the collection
         * @param id The ID of the container to remove
         */
        public static removeContainer( id: string ): void {
            delete ASFClient._dataCollection[id];
        }

        /**
         * ASFClient Constructor.
         */
        public constructor( clientName: string, serviceType: string ) {
            super( clientName, serviceType );
        }

        /**
         * Configure the adapter using the provided JSON configuration
         * @param json The JSON configuration
         */
        public configureFromJSON( json: any ): void {

            if ( json.service !== this.name ) {
                throw new Error( "ASFBaseClient.configureFromJSON: JSON configuration provided is not ASF - " + String( json.service ) );
            }

            this.configuration.configureFromJSON( json );

            // Setting a default bet; necessary for when packets can't actually be sent
            let bet = new ASFBet();
            bet.coinSize = 1;
            bet.numCoins = 1;
            bet.paylines = ( ( this.configuration.gameType === ASFGameType.LINES ) ? this.configuration.paylines : 1 );
            bet.paylineCost = this.configuration.paylineCost;
            ASFClient.setBetSettings( undefined, bet );
        }

        /**
         * Activates this service provider
         */
        public activate(): void {
            if ( !this.configuration ) {
                throw new Error( "ASFBaseClient.activate: Configuration not provided" );
            }

            DataManager.registerContainer( new ASFTranslator( "ASFTranslator", this.name, this.configuration ) );
            ServerManager.registerHandler( new ASFSlotHandler( this.configuration ) );

            zenDiagnostics.debug( this.name + " is ready." );
            this.isReady = true;
        }

        /********************************************************************/

        /**
         * Get the bet settings for a given offer ID
         * @param offerId The offer ID
         * @returns the bet settings for the given offer ID
         */
        public static getBetSettings( offerId: string ): ASFBet {
            if ( offerId === undefined ) {
                offerId = ASFClient.DEFAULT_OFFER_ID;
            }

            if ( ASFClient._betSettings[offerId] !== undefined ) {
                return ASFClient._betSettings[offerId].clone();
            }
            return undefined;
        }

        /**
         * Set the bet settings for a given offer ID
         * @param offerId The offer ID
         * @param value The bet settings for the given offer ID
         */
        public static setBetSettings( offerId: string, value: ASFBet ): void {
            if ( offerId === undefined ) {
                offerId = ASFClient.DEFAULT_OFFER_ID;
            }

            if ( value === undefined ) {
                delete ASFClient._betSettings[offerId];
            } else {
                ASFClient._betSettings[offerId] = value.clone();
                ASFClient._betSettings[offerId].offerId = offerId;
            }
        }
    }

}