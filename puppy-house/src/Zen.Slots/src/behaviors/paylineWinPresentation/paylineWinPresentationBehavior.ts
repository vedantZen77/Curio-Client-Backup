module Zen.Slots {

    /**
     * Behavior for payline win presentation in console bar
     */
    export class PaylineWinPresentationBehavior extends Zen.BaseBehavior {

        private _textComponent: Zen.BaseTextComponent;
        private _currentSequence: number;
        private _timePerSequence: number;
        private _timeUntilSwap: number;
        private _sequences: Zen.Slots.IWinSequence[];

        /**
         * Casted config
         */
        protected _config: PaylineWinPresentationBehaviorConfig;

        public constructor( config: PaylineWinPresentationBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owningComponent: Zen.IComponent, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary ): void {
            super.initialize( owningComponent, components, behaviors );

            if ( 
                this._config.alwaysShow || 
                ( Zen.DataManager.getValue<string>( Zen.Slots.CasinoAdapterData.PUBLISHER_ID ) === "dgc" ) 
            ) {
                this.subscribeAll( this._config.startMessages, this.startPaylinePresentation.bind( this ) );
                this.subscribeAll( this._config.clearMessages, this.clearPaylinePresentation.bind( this ) );

                this.subscribe( this._config.displayMessage, this.showPaylinePresentation.bind( this ) );
            }
        }

        /**
         * Destroys the behavior
         */
        public destroy(): void {
            super.destroy();
            this._textComponent = undefined;
            this._config = undefined;
            this._sequences = undefined;
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            this._textComponent = ( this.owner as Zen.BaseTextComponent );
            this._textComponent.text = "";
        }

        /**
         * Perform the update
         * @param dt Time since last frame
         */
        public update( dt: number ): void {
            super.update( dt );

            if ( this._sequences !== undefined ) {
                this._timeUntilSwap -= dt;

                while ( this._timeUntilSwap <= 0 ) {
                    this._currentSequence = ( this._currentSequence + 1 ) % this._sequences.length;
                    if ( ( this._currentSequence === 0 ) && !this._config.isLooping ) {
                        this._sequences = undefined;
                        this.showCurrentSequence( undefined );
                        break;
                    } else {
                        this._timeUntilSwap += this._timePerSequence;
                        this.showCurrentSequence( this._sequences[this._currentSequence] );
                    }
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new PaylineWinPresentationBehavior( this._config );
        }

        private showCurrentSequence( sequence: Zen.Slots.IWinSequence ): void {
            let textValue: string = "";

            if ( this._textComponent !== undefined ) {
                if ( sequence !== undefined ) {
                    if ( ( sequence.payline < 0 ) && ( sequence.winAmount > 0 ) ) {
                        textValue = Zen.LocalizationManager.getString( "Modal_ScatterPaysValue", "", true );

                        textValue = textValue.replace( "${Scatter_Value}", Zen.CurrencyManager.formatCurrency( sequence.winAmount, false ) );
                    } else {
                        textValue = Zen.LocalizationManager.getString( "Modal_LineNumberPaysValue", "", true );

                        textValue = textValue.replace( "${Line_Number}", String( sequence.payline + 1 ) );
                        textValue = textValue.replace( "${Pays_Value}", Zen.CurrencyManager.formatCurrency( sequence.winAmount, false ) );
                    }
                }

                this._textComponent.text = textValue;
            }
        }

        private startPaylinePresentation( msg: Zen.IMessage ): boolean {
            const spinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT ) as Zen.Slots.ISpinResult;

            this._sequences = [];
            if ( spinResult.winSequences !== undefined && spinResult.winSequences.sequences !== undefined ) {
                this._sequences.push( ...spinResult.winSequences.sequences );
            }
            if ( spinResult.specialSequences !== undefined && spinResult.specialSequences.sequences !== undefined ) {
                this._sequences.push( ...spinResult.specialSequences.sequences );
            }
            if ( spinResult.triggerSequences !== undefined && spinResult.triggerSequences.sequences !== undefined ) {
                this._sequences.push( ...spinResult.triggerSequences.sequences );
            }

            if ( this._sequences.length === 0 ) {
                this._sequences = undefined;
                this.showCurrentSequence( undefined );
            } else {
                if ( this._config.cycleDuration !== undefined ) {
                    this._timePerSequence = ( this._config.cycleDuration / this._sequences.length );
                    this._timeUntilSwap = this._timePerSequence;
                } else {
                    this._timePerSequence = undefined;
                    this._timeUntilSwap = undefined;
                }

                this._currentSequence = 0;
                this.showCurrentSequence( this._sequences[this._currentSequence] );
            }

            return true;
        }

        private showPaylinePresentation( msg: Zen.IMessage ): boolean {
            this._sequences = undefined;
            this.showCurrentSequence( msg.parcel );
            return true;
        }

        private clearPaylinePresentation( msg: Zen.IMessage ): boolean {
            if ( this._textComponent !== undefined ) {
                this._textComponent.text = "";
            }
            this._sequences = undefined;
            return true;
        }
    }
}