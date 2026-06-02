namespace Zen.Slots.Jackpot {

    /**
     * Configuration for the messages to be sent by the jackpot component.
     */
    export class JackpotMessageConfig extends BaseConfig {

        /**
         * The fields optional in this config.
         */
        private _optionalFields: string[] = ["onTokenAward", "onPotGrowth", "onStart", "onReveal", "onAward", "onComplete", "onRemoveJackpotAward"];

        /**
         * The message(s) to be posted when a token is awarded.
         */
        public onTokenAward: IMessagePackage[];

        /**
         * The message(s) to be posted when the jackpot's tier grows.
         */
        public onPotGrowth: IMessagePackage[];

        /**
         * The message(s) to be posted when the jackpot is triggered and a presentation begins.
         */
        public onStart: IMessagePackage[];

        /**
         * The message(s) to be posted when the jackpot reveal animation starts.
         */
        public onReveal: IMessagePackage[];

        /**
         * The message(s) to be posted when the jackpot presents the final reveal screen.
         */
        public onAward: IMessagePackage[];

        /**
         * The message(s) to be posted when the jackpot fully completes its sequence.
         */
        public onComplete: IMessagePackage[];

        /**
         * Sent when the jackpot award value is removed from the screen
         */
        public onRemoveJackpotAward: IMessagePackage[];

        /**
         * Constructs an instance of this config.
         * @param jsonConfiguration The JSON configuration to populate this object from.
         */
        public constructor( jsonConfiguration: any ) {
            super();
            this.populateFromJson( jsonConfiguration );
        }

        /**
         * Populates this config's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );

            // Convert all message types to packages.
            for ( const messageCategory of this._optionalFields ) {
                this.convertToPackages( messageCategory );
            }
        }

        /**
         * Converts a collection of configured messages to message package objects.
         * @param messageCategory The category name of messages to convert.
         */
        private convertToPackages( messageCategory: string ) {
            let configObject = ( this as any );
            configObject[messageCategory] = MessagePackage.fromJsonArray( configObject[messageCategory] );
        }
    }
}