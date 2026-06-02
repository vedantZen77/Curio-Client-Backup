/// <reference path="./pickBonusManager.ts" />

namespace Zen.PickBonus {

    /**
     * Represents the configuration for an instance of the PickBonusManager game object class.
     */
    export class PickBonusManagerConfig extends Zen.GameObjectConfig {

        /**
         * (Optional). The IDs of the bonus games which this manager may handle.
         * If not present then it will handle the current game when triggered regardless of its ID.
         */
        public bonusGameIds: string[];

        /**
         * The conditions under which the bonus should be considered completed.
         * This will be checked after each pick returns and used to determine if the bonus should be cleaned up.
         */
        public bonusCompleteConditions: Zen.IConditionalDefinition;

        /**
         * (Optional) The amount of time in seconds that the first pick should be delayed by after auto pick is enabled. This
         * will only be applied if a pick wasn't already in progress when auto pick was requested for activation. Auto pick
         * can be enabled by posting the {@link Zen.PickBonus.PickBonusMessage.DO_AUTO_PICK} message while the bonus is active.
         */
        public autoPickDelayBeforeFirstPick: number;

        /**
         * (Optional) The amount of time in seconds that the next pick should be delayed by after a pick completes with auto
         * pick enabled. Auto pick can be enabled by posting the {@link Zen.PickBonus.PickBonusMessage.DO_AUTO_PICK} message
         * while the bonus is active.
         */
        public autoPickDelayBetweenPicks: number;

        /**
         * (Optional) The amount of time in seconds before the 
         */
        public delayBeforeCompletion: number;

        /**
         * The messages which should trigger the manager to read the current bonus game data and update its
         * state based on its contained bonus game data.
         */
        public updateStateMessages: string[];

        /** 
         * The name of the component to use as the hit area for the pick item.
         * If this is provided and it isn't present in the pickItemConfig's component array, it will be added automatically.
         */
        public hitComponent: string;

        /**
         * The raw config of the pick item game entity.
         */
        public pickItemConfig: Zen.IGameObjectConfig;

        /**
         * The raw config of the pick various pick handlers.
         */
        public pickItemHandlers: any[];

        /**
         * The layout handler for laying out this manager's pick items. 
         */
        public pickItemLayoutHandler: any;

        /** 
         * (Optional) The messages to send when a pick object is clicked to request a pick.
         * The picked object will be the default parcel.
         */
        public messagesOnPrePick: Zen.MessagePackage[];

        /** 
         * (Optional) The messages to send when any pick object is successfully picked, after the server request returns.
         * The picked object will be the default parcel.
         */
        public messagesOnAnyPickResolve: Zen.MessagePackage[];

        /** 
         * (Optional) The messages to send when a pick object is successfully picked, after the server request returns.
         * The keys should be the IDs of pick results mapped to the messages to send when picking that result.
         * The picked object will be the default parcel.
         */
        public messagesOnPickResolve: Zen.Dictionary<Zen.MessagePackage[]>;

        /**
         * (Optional) A mapping of bonus game IDs to messages to send when the game with that ID completes.
         */
        public messagesOnComplete: Zen.Dictionary<Zen.MessagePackage[]>;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Default the item config to be that of a pick bonus item.
            if ( !Zen.Utilities.exists( jsonConfiguration.pickItemConfig.type ) ) {
                jsonConfiguration.pickItemConfig.type = "pickBonusItem";
            }

            this.retrieveRequiredFields( jsonConfiguration, ["pickItemConfig", "pickItemHandlers", "bonusCompleteConditions"] );
            this.retrieveOptionalFields( jsonConfiguration, ["autoPickDelayBeforeFirstPick", "autoPickDelayBetweenPicks", "bonusGameIds", "delayBeforeCompletion"] );
            this.verifyRequiredFields( jsonConfiguration, ["layout"] );

            this.pickItemLayoutHandler = jsonConfiguration.layout;
            this.updateStateMessages = Zen.Utilities.valueOrDefault( jsonConfiguration.updateStateMessages, [] );

            this.messagesOnPrePick = Zen.MessagePackage.fromJsonArray( jsonConfiguration.messagesOnPrePick );
            this.messagesOnAnyPickResolve = Zen.MessagePackage.fromJsonArray( jsonConfiguration.messagesOnAnyPickResolve );

            this.messagesOnPickResolve = {};
            if ( jsonConfiguration.messagesOnPickResolve !== undefined ) {
                for ( const gameId of Object.keys( jsonConfiguration.messagesOnPickResolve ) ) {
                    this.messagesOnPickResolve[gameId] = Zen.MessagePackage.fromJsonArray( jsonConfiguration.messagesOnPickResolve[gameId] );
                }
            }

            this.messagesOnComplete = {};
            if ( jsonConfiguration.messagesOnComplete !== undefined ) {
                for ( const gameId of Object.keys( jsonConfiguration.messagesOnComplete ) ) {
                    this.messagesOnComplete[gameId] = Zen.MessagePackage.fromJsonArray( jsonConfiguration.messagesOnComplete[gameId] );
                }
            }

            if ( jsonConfiguration.hitComponent !== undefined ) {
                this.hitComponent = jsonConfiguration.hitComponent;
                if ( this.pickItemConfig.components === undefined ) {
                    this.pickItemConfig.components = [this.hitComponent];
                } else {
                    this.pickItemConfig.components.push( this.hitComponent );
                }
            }
        }
    }

    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( PickBonusManagerConfig, PickBonusManager, "pickBonusManager" ) );
}