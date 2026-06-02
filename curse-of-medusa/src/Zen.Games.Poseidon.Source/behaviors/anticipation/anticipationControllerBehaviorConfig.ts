module Game {

    /**
     * Configuration for the messages to be subscribed to and posted by the {@link AnticipationControllerBehavior}.
     */
    export interface IAnticipationBehaviorMessagesConfig {

        /**
         * Configuration for the messages to be posted.
         */
        post: {

            /**
             * Messages posted when anticipation is first started. Optional.
             */
            onAnticipationStarted: string[];

            /**
             * Messages posted whevever any reel starts anticipation. Optional.
             */
            onAnticipationStartedOnAnyReel: string[];

            /**
             * Messages posted whenever a specific reel starts anticipation. The anticipation
             * id and reel index will be appended to the message codes. Optional.
             * Ex: "<MESSAGE_CODE>:<ANTICIPATION_ID>:<REEL_INDEX>"
             */
            onAnticipationStartedOnExplicitReel: string[];

            /**
             * Messages posted whevever any reel completes anticipation. Optional.
             */
            onAnticipationCompletedOnAnyReel: string[];

            /**
             * Messages posted whenever a specific reel completes anticipation. The anticipation
             * id and reel index will be appended to the message codes. Optional.
             * Ex: "<MESSAGE_CODE>:<ANTICIPATION_ID>:<REEL_INDEX>"
             */
            onAnticipationCompletedOnExplicitReel: string[];

            /**
             * Messages posted whenever anticipation competes in its entirety.
             */
            onAnticipationCompleted: string[];
        };
    }

    /**
     * Represents the configuration for an instance of a {@link AnticipationControllerBehavior}.
     */
    export class AnticipationControllerBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Configuration for the messages to be subscribed to and posted by this behavior.
         */
        public messages: IAnticipationBehaviorMessagesConfig;

        /**
         * Describes the animation states to be applied during anticipation.
         */
        public symbolAnimationStates: {

            /**
             * The animation state to apply to symbols which aren't currently anticipating.
             */
            nonAnticipatedState: string;

            /**
             * The animation state to apply when anticipation ends for a symbol, indexed by anticipation ID.
             */
            outroStateByAnticipationType: Zen.Dictionary<string>;
        };

        /**
         * Asset sets required to be loaded for anticipation to be available.
         */
        public assetDependencies: string[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, ["messages", "assetDependencies"] );
            this.retrieveOptionalFields( jsonConfiguration, ["symbolAnimationStates"] );
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( AnticipationControllerBehaviorConfig, AnticipationControllerBehavior, "anticipationController" )
    );
}