module Zen.Slots {

    /**
     * Behavior for showing ways win info
     * Can also include a sprite of the symbols won
     */
    export class WaysWinPresentationBehavior extends Zen.BaseBehavior {

        private _totalDuration: number;
        private _timeElapsed: number;
        private _timePerWin: number;
        private _sequenceIndex: number;
        private _currentSequence: IWinSequence;
        private _sequences: IWinSequence[];
        private _localizedMessage: string;
        private _localizedMessageSingular: string;
        private _textComponent: Zen.BaseTextComponent;
        private _currentSprite: SpriteComponent;
        private _showWinningSymbol: boolean;

        /**
         * Casted config
         */
        protected _config: WaysWinPresentationBehaviorConfig;

        public constructor( config: WaysWinPresentationBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Initializes behavior, sets up localization strings and total time for presentation
         * @param owner IComponent behavior belongs to
         * @param components ComponentDictionary of ComponentDefinitions
         * @param behaviors BehaviorDictionary of BehaviorDefinitions
         */
        public initialize( owner: Zen.IComponent, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary ) {
            super.initialize( owner, components, behaviors );

            // Determine whether to show winning symbols and which localization to use.
            this._showWinningSymbol = this._config.showWinningSymbol.getValue();
            this._localizedMessage = Zen.LocalizationManager.getString( this._config.localizationKey.getValue(), "", true );
            this._localizedMessageSingular = Zen.LocalizationManager.getString( this._config.localizationKeySingular.getValue(), this._localizedMessage, true );

            // Total time for presentation based on config.presentationDuration
            this._totalDuration = this._config.presentationDuration;

            if ( this._showWinningSymbol && this._config.spriteMap === undefined ) {
                throw new Zen.MissingConfigFieldError( this._config, this.name, "spriteMap", "'spriteMap' is required if 'showWinningSymbol' is true." );
            }
        }

        /**
         * Called before first update. Used to hide sprites, reset text, and listen for messages
         */
        public preupdate(): void {
            super.preupdate();

            // Find the text component to use for messages
            this._textComponent = this.owningGameObject.getComponentByName( this._config.textComponentName );
            assert(
                Utilities.exists( this._textComponent ),
                `WaysWinPresentationBehaviorConfig::initialize(): Could not find text component ${this._config.textComponentName}`
            );

            // Reset text
            this._textComponent.text = "";

            // Subscribe to display and clear messages from config
            this.subscribeAll( this._config.clearMessages, this.clearWaysPresentation.bind( this ) );
            this.subscribe( this._config.displayMessage, this.showWaysPresentation.bind( this ) );

            // Hide all symbol sprite graphics
            for ( let key in this._config.spriteMap ) {
                if ( this._config.spriteMap.hasOwnProperty( key ) ) {
                    // Get SpriteComponent based on symbol key
                    const sprite = this.getMappedSpriteComponent( key );
                    sprite.isVisible = false;
                }
            }

            this.owningGameObject.isVisible = false;
        }

        /**
         * Checking for sequences and when to switch the pay display
         * @param dt time in seconds
         */
        public update( dt: number ) {
            // Only update time for when we have a sequence to show
            if ( this._currentSequence === undefined ) {
                return;
            }

            this._timeElapsed += dt;

            // Time per win is total / sequence.length
            // We need to go onto the next sequence
            if ( this._timeElapsed >= this._timePerWin ) {
                this._timeElapsed -= this._timePerWin;
                this._sequenceIndex++;

                this.showCurrentSequence();
            }
        }

        /**
         * Clean up references for GC
         */
        public destroy(): void {
            super.destroy();

            this._currentSprite = undefined;
            this._currentSequence = undefined;
            this._sequences = undefined;
            this._textComponent = undefined;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new WaysWinPresentationBehavior( this._config );
        }

        /**
         * Clears presentation elements off the screen from incoming config.clearMessages
         * @param message IMessage
         */
        private clearWaysPresentation( message: Zen.IMessage ): void {
            // Clear text
            this._textComponent.text = "";

            // Clear the current sequence to stop updates
            this._currentSequence = undefined;

            // Clear and hide current symbol sprite
            this.hideCurrentSymbol();
            this._currentSprite = undefined;

            this.owningGameObject.isVisible = false;
        }

        /**
         * Sets the first sequence up which starts updating based on '_currentSequence' cascades.
         * Started by incoming config.displayMessage
         * @param message IMessage
         */
        private showWaysPresentation( message: Zen.IMessage ): void {
            // Reset what cascade we are looking at
            this._sequenceIndex = 0;

            // Reset total time elapsed in between cascade wins
            this._timeElapsed = 0;

            const sequences: IWinSequence[] = message.parcel.cascades?.winSequences?.sequences ?? message.parcel;
            if ( sequences === undefined || !Array.isArray( sequences ) || sequences.length === 0 ) {
                return;
            }

            // Get the sequences from the message data
            if ( this._showWinningSymbol ) {
                this._sequences = sequences;
            } else {
                this._sequences = [
                    sequences.reduce( ( previous: IWinSequence, current: IWinSequence ) => {
                        return {
                            ...previous,
                            numberOfWins: previous.numberOfWins + current.numberOfWins,
                            winAmount: previous.winAmount + current.winAmount,
                            positions: [...previous.positions, ...current.positions],
                            symbols: [...previous.symbols, ...current.symbols],
                        };
                    }, {
                        payline: -1,
                        id: "CondensedSequence",
                        numberOfWins: 0,
                        winAmount: 0,
                        positions: [],
                        symbols: [],
                        isFeatureTrigger: false
                    } )
                ];
            }

            this._timePerWin = this._totalDuration / this._sequences.length;

            this.owningGameObject.isVisible = true;
            this.showCurrentSequence();
        }

        /**
         * Sets the text and displays symbol sprite for the current
         * win data from the config.displayMessage
         */
        private showCurrentSequence(): void {
            // Hide the current showing symbol if it is there
            this.hideCurrentSymbol();

            // Make sure if we have reached the end of the sequences
            // reset back to start
            if ( this._sequenceIndex > this._sequences.length - 1 ) {
                this._sequenceIndex = 0;
            }

            // Set the current sequence to start updating
            this._currentSequence = this._sequences[this._sequenceIndex];

            let textValue = "";
            if ( this._currentSequence.winAmount > 0 ) {

                // Localized string for pays on the way win.
                textValue = ( this._currentSequence.numberOfWins ?? 1 ) === 1 ? this._localizedMessageSingular : this._localizedMessage;

                // Replace the various string tokens with their values.
                textValue = textValue.replace( this._config.valueToken,
                    Zen.CurrencyManager.formatCurrency( this._currentSequence.winAmount, false )
                );
                textValue = textValue.replace( this._config.symbolToken, "" );
                textValue = textValue.replace( this._config.numberOfWaysToken, this._currentSequence.numberOfWins.toString() );

                // If we can show the symbol sprite turn on the one based on the winning symbol.
                if ( this._showWinningSymbol ) {
                    this._currentSprite = this.getMappedSpriteComponent( this._currentSequence.symbols[0] );
                    this._currentSprite.isVisible = true;
                }
            }

            this._textComponent.text = textValue;
        }

        /**
         * Helper for hiding current symbol sprite
         */
        private hideCurrentSymbol() {
            if ( Utilities.exists( this._currentSprite ) ) {
                this._currentSprite.isVisible = false;
            }
        }

        /**
         * Returns a SpriteComponent based on symbolName string. The spriteMap is defined in the config
         * and the symbolName is based on symbol names in the game
         * @param symbolName String symbol name mapped to component name ("High1" -> "spriteComponentNameInConfig")
         */
        private getMappedSpriteComponent( symbolName: string ): SpriteComponent {
            // Make sure we have an existing symbol name
            assert(
                Utilities.exists( symbolName ),
                "WaysWinPresentationBehavior::getMappedSpriteComponent(): Passed in symbolName is undefined"
            );

            // Sprite component mapped to symbol name
            const spriteName = this._config.spriteMap[symbolName];
            const spriteComponent = this.owningGameObject.getComponentByName( spriteName ) as SpriteComponent;

            // Make sure sprite exists
            assert(
                Utilities.exists( spriteComponent ),
                `WaysWinPresentationBehavior::getMappedSpriteComponent(): Could not find sprite component named: ${spriteName}`
            );

            return spriteComponent;
        }
    }
}