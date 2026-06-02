module Zen {
    /**
     * The messages used by DaisyWheelAction
     */
    export enum DaisyWheelMessages {
        /**
         * Sent when the daisy wheel animation should be made visible
         */
        DAISY_WHEEL_ON = "DAISY_WHEEL_ON",

        /**
         * Sent when the daisy wheel animation should be made invisible
         */
        DAISY_WHEEL_OFF = "DAISY_WHEEL_OFF",

        /**
         * Sent when the daisy wheel loop animation should play
         */
        DAISY_WHEEL_ROTATION = "DAISY_WHEEL_ROTATION"
    }

    /**
     * Triggers a daisy wheel that waits for the specified asset sets to load
     */
    export class DaisyWheelAction extends BaseAction {
        private _actionQueue: IActionQueue;
        private _assetSets: string[];

        /**
         * Constructs an instance of DaisyWheelAction
         * @param assetSets The asset sets to wait for before continuing
         */
        public constructor( assetSets: string[] ) {
            super();
            this._assetSets = assetSets;
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): DaisyWheelAction {
            return new DaisyWheelAction( ArrayUtilities.wrapAsArray( jsonConfiguration.assetSets ) as string[] );
        }

        /**
         * Executes this action. Waits for the configured asset sets before continuing.
         */
        public execute(): void {

            let isPending: boolean = false;
            for ( let assetSet of this._assetSets ) {
                if ( !AssetManager.isAssetSetLoaded( assetSet ) ) {
                    isPending = true;
                    break;
                }
            }

            if ( isPending ) {
                this._actionQueue = new ActionQueue( "DaisyWheel_ActionQueue" );

                // Start the animation
                this._actionQueue.add( new MessagePostAction( DaisyWheelMessages.DAISY_WHEEL_ON ) );
                this._actionQueue.add( new MessagePostAction( DaisyWheelMessages.DAISY_WHEEL_ROTATION, true ) );
                this._actionQueue.add( new TimerSecondsAction( "daisyWheelTimer", 1 ) );

                // Verify the assets
                this._actionQueue.add( new VerifyAssetSetsAction( this._assetSets, true ) );

                // Stop the animation
                this._actionQueue.add( new Zen.MessagePostAction( DaisyWheelMessages.DAISY_WHEEL_ROTATION, false ) );
                this._actionQueue.add( new Zen.MessagePostAction( DaisyWheelMessages.DAISY_WHEEL_OFF ) );

                // Complete
                this._actionQueue.add( new CallbackAction( this.complete.bind( this ) ) );

                // Execute the sub-queue immediately
                this._actionQueue.execute();
            } else {
                this.complete();
            }
        }
    }

    ActionManager.registerFactory( DaisyWheelAction.fromJson, "daisyWheel" );
}