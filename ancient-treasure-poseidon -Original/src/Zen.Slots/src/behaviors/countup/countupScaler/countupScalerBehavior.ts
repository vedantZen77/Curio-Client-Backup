module Zen.Slots {

    /**
     * New behavior for scaling the win count up, usually at the top of the game.
     * This is generally attached to the game object itself, while the rich count
     * up behavior is attached to the bitmapTextComponent child.
     */
    export class CountupScalerBehavior extends BaseBehavior implements ICountupHandler {

        private _resetMessages: string[];
        private _setValueMessage: string;
        private _resetGameStates: string[];
        private _tweenDuration: number;
        private _tiers: ICountupScalerTier[];
        private _linkedCountups: string[];
        private _lastScaleValue: number;
        private _defaultScale: number;

        private _currentTween: Tween;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: CountupScalerBehaviorConfig ) {
            super( config );

            this._resetMessages = config.resetMessages;
            this._setValueMessage = config.setValueMessage;
            this._resetGameStates = config.resetGameStates;
            this._tweenDuration = config.tweenDuration;
            this._tiers = config.tiers;
            this._linkedCountups = config.linkedCountups;
            this._defaultScale = config.defaultScale;
            this._lastScaleValue = this._defaultScale;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this.destroyTween();
            this._tiers = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );

            if ( this._resetMessages !== undefined ) {
                for ( let code of this._resetMessages ) {
                    this.subscribe( code, this.onResetMessage.bind( this ) );
                }
            }

            if ( this._setValueMessage !== undefined ) {
                this.subscribe( this._setValueMessage, this.onSetValueMessage.bind( this ) );
            }
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            if ( this._linkedCountups ) {
                for ( let name of this._linkedCountups ) {
                    Message.postPriority( RichCountupBehavior.MESSAGE_REGISTER_HANDLER_PREFIX + name, this );
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new CountupScalerBehavior( this._config as CountupScalerBehaviorConfig );
        }

        /**
         * Handler for when the rich count up is updated
         * @param value The value
         */
        public updateValue( value: number ): void {
            const betSize = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
            const betMultiplier = ( value / betSize );
            let currentTier;
            let scale: number = this._defaultScale;
            if ( value > 0 ) {
                for ( let tier of this._tiers ) {
                    if ( tier.betMultiplier <= betMultiplier ) {
                        scale = tier.scale;
                        currentTier = tier;
                    } else {
                        break;
                    }
                }
            }

            if ( ( value === 0 ) || ( scale > this._lastScaleValue ) ) {
                // zenDiagnostics.warn( "CountupScaler: Scale to " + String( scale ) );
                if ( Zen.Utilities.exists( currentTier ) ) {
                    Message.postPackages( currentTier.onHitMessages );
                }

                if (
                    ( value === 0 ) ||
                    ( this._lastScaleValue === undefined )
                ) {
                    this.performTween( undefined, scale );
                } else {
                    this.performTween( this._tweenDuration, scale );
                }
                this._lastScaleValue = scale;
            }

            // zenDiagnostics.warn( value );
        }

        private destroyTween(): void {
            if ( this._currentTween !== undefined ) {
                this._currentTween.destroy();
                this._currentTween = undefined;
            }
        }

        private performTween( duration: number, scale: number ): void {
            this.destroyTween();

            if ( ( duration === undefined ) || ( duration <= 0 ) ) {
                duration = 0.001;
            }

            this._currentTween = Tween.to( this.owner, duration, {
                "transform.scale.x": scale,
                "transform.scale.y": scale,
            } ).onComplete( this.onTweenComplete.bind( this ) );

            this._lastScaleValue = scale;
        }

        private onTweenComplete(): void {
            this._currentTween = undefined;
        }

        private onResetMessage( msg: IMessage ): boolean {
            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            if (
                ( this._resetGameStates === undefined ) ||
                ( this._resetGameStates.indexOf( gameState ) >= 0 )
            ) {
                this.performTween( undefined, this._defaultScale );
            }
            return true;
        }

        private onSetValueMessage( msg: IMessage ): boolean {
            if ( msg && ( msg.parcel !== undefined ) ) {
                if ( typeof ( msg.parcel ) === "number" ) {
                    this.updateValue( Number( msg.parcel ) );
                } else if ( msg.parcel.value !== undefined ) {
                    this.updateValue( Number( msg.parcel.value ) );
                }
            }
            return true;
        }
    }
}