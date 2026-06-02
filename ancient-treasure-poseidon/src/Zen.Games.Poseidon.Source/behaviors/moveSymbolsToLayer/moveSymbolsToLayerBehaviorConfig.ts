module Game {

    /**
     * Represents the configuration for an instance of the MoveSymbolsToLayer class.
     */
    export class MoveSymbolsToLayerBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * Name of symbol matrix
         */
        public symbolMatrixName: string;

        /**
         * The symbol type to target
         * If none is given, all will be moved
         */
        public symbolName: string;

        /**
         * Messages that can interrupt
         */
        public interruptMessages: string[] = [];

        /**
         * Columns which can have symbols stolen from them.
         */
        public targetColumns: number[];

        /**
         * The symbol state to swap to when the symbols are moved to this layer
         * If none is given, the existing state will be used
         */
        public startSymbolState: string;

        /**
         * The symbol state to swap to when the symbols are moved back to their original layer
         * If none is given, the existing state will be used
         */
        public stopSymbolState: string;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.symbolMatrixName ) ) {
                this.symbolMatrixName = jsonConfiguration.symbolMatrixName;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.symbolName ) ) {
                this.symbolName = jsonConfiguration.symbolName;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.interruptMessages ) ) {
                this.interruptMessages = jsonConfiguration.interruptMessages;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.targetColumns ) ) {
                this.targetColumns = jsonConfiguration.targetColumns;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.startSymbolState ) ) {
                this.startSymbolState = jsonConfiguration.startSymbolState;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.stopSymbolState ) ) {
                this.stopSymbolState = jsonConfiguration.stopSymbolState;
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        MoveSymbolsToLayerBehaviorConfig, MoveSymbolsToLayerBehavior, "moveSymbolsToLayer" ) );
}