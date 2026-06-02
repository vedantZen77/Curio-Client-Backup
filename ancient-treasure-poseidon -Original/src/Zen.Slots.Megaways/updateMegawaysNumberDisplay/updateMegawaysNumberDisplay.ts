/// <reference path="../interfaces/IMegawaysInfo.ts" />

module Zen.Slots.Megaways {

    /**
     * // TODO Insert functionality
     */
    export class UpdateMegawaysNumberDisplayBehavior extends TriggerOnMessageBehavior {

        /**
         * The owning entity of for this behavior, casted as a text component.
         * This behavior must be attached
         */
        private _castedOwner: ITextComponent;

        /**
         * Casted config instance for local references.
         */
        protected _config: UpdateMegawaysNumberDisplayBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: UpdateMegawaysNumberDisplayBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            // Ensure we're attached to a text component.
            assert( this.owner instanceof BaseTextComponent, "UpdateMegawaysNumberDisplayBehavior:: Must be attached to a text component." );
            this._castedOwner = ( this.owner as BaseTextComponent );

            // Subscribe to reset messages. 
            for ( let message of this._config.resetMessages ) {
                this.subscribe( message, this.onResetMessage.bind( this ) );
            }

            // If a final reel index was not manually configured, instead use the highest reel index from the megaways info.
            if ( this._config.finalReelIndex === undefined ) {
                const megaWaysInfo: GameServiceAdapter.IMegawaysInfo = DataManager.getValue<GameServiceAdapter.IMegawaysInfo>(
                    GameServiceData.FEATURE_INFO, "megawaysInfo" );
                this._config.finalReelIndex = megaWaysInfo.mainVisSize.x - 1;
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            super.trigger( userData );

            // Determine the reel index we should update to.
            let index: number;

            // If the parcel is blank, it's a generic update message, so update to the final result.
            if ( userData === undefined || ObjectUtilities.isObjectEmpty( userData ) ) {
                index = this._config.finalReelIndex;
            }

            // If it's not clearly a generic update, try to find a reel index specified.
            if ( index === undefined ) {

                // If the message parcel is a number, use that. Otherwise this should be a matrix animator completion message, so pull the animator index.
                if ( typeof userData === "number" ) {
                    index = Number( userData );
                } else {
                    const animator = ( userData as Zen.Slots.ISymbolMatrixAnimator );
                    index = animator?.attachedSymbolGroup?.groupIndex;
                }

                // If the parcel didn't specify a reel index, it's a generic update message with some other kind of parcel we don't know about,
                // so update to the final result.
                if ( index === undefined || isNaN( index ) ) {
                    index = this._config.finalReelIndex;
                }
            }

            // Now that we know the index, verify that we should be listening for this one in the current context.
            if ( this._config.collapseInQuickSpin ) {

                // If we're in quick spin and this is not the final reel, return.
                const inQuickSpin: boolean = DataManager.getValue<boolean>( GameData.DO_QUICK_SPIN );
                if ( inQuickSpin && index !== this._config.finalReelIndex ) {
                    return;
                }
            }
            if ( this._config.collapseInQuickStop ) {

                // If we're in quick stop and this is not the final reel, return.
                const inQuickStop: boolean = DataManager.getValue<boolean>( GameData.DO_QUICK_STOP );
                if ( inQuickStop && index !== this._config.finalReelIndex ) {
                    return;
                }
            }

            // Set the attached component text to the new megaways count.
            const count: number = DataManager.getValue<number[]>( MegawaysData.MEGAWAYS_COUNTS )[index];
            this._castedOwner.text = String( count );
            this._castedOwner.displayObject.alpha = 1.0;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new UpdateMegawaysNumberDisplayBehavior( this._config );
        }

        /**
         * Listens for messages to trigger the reset of the display.
         * @param message The received message.
         */
        private onResetMessage( message: IMessage ): boolean {

            // If we're not fading out, reset the value now.
            if ( this._config.resetFadeDuration <= 0 ) {
                this.resetDisplayValue();
                return true;
            }

            // Start the tween to fade out the text, and callback for the value reset.
            Tween.to( this._castedOwner.displayObject, this._config.resetFadeDuration, { alpha: 0 }, { onComplete: this.resetDisplayValue.bind( this ) } );

            return true;
        }

        /**
         * Resets the displayed value of the text element.
         */
        private resetDisplayValue() {
            const resetString: string = ( this._config.resetToZero ? "0" : "" );
            this._castedOwner.text = String( resetString );
        }
    }
}