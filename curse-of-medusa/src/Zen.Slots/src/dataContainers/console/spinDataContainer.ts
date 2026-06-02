/// <reference path="../../enums/console/spinData.ts" />
/// <reference path="../../enums/console/spinTimings.ts" />
/// <reference path="../../messages/console/spinMessages.ts" />
/// <reference path="../../messages/reels/reelMessage.ts" />
/// <reference path="spinDataConfig.ts" />

module Zen.Console {

    /**
     * The SpinDataContainer is a data container which stores any values relevant to the spin sequence.
     */
    export class SpinDataContainer extends Zen.BaseSubscribable implements Zen.IDataContainer {

        private static readonly CONFIG_FILE: string; // = "spinConfig.json";

        private _config: SpinDataConfig;
        private _loaded: boolean = false;
        private _timings: Dictionary<number> = {};
        private _reelsInMotion: boolean = false;
        private _packetReceived: boolean = false;
        private _canStartSpin: boolean = false;

        /**
         * Name of the data container
         */
        public readonly name: string = "SpinDataContainer";

        /**
         * Creates a new game data container.
         */
        public constructor() {
            super();

            this.subscribe( Zen.Slots.ReelMessage.SPIN_START, this.onSpinStart.bind( this ) );
            this.subscribe( Zen.Slots.ReelMessage.SPIN_STOP, this.onSpinStop.bind( this ) );
            this.subscribe( Zen.Console.SpinMessage.SPIN_TIMER, this.onSpinTimer.bind( this ) );
            this.subscribe( Zen.ServerMessage.RECEIVED_RESPONSE, this.onServerReceivedResponse.bind( this ) );

            if ( SpinDataContainer.CONFIG_FILE !== undefined ) {
                if ( Zen.AssetManager.isAssetLoaded( SpinDataContainer.CONFIG_FILE ) ) {
                    this.onConfigLoaded( undefined );
                } else {
                    this.subscribe( Zen.AssetManager.Messages.AssetLoaded + ":" + SpinDataContainer.CONFIG_FILE, this.onConfigLoaded.bind( this ) );
                }
            } else {
                this._loaded = true;
            }
        }

        /**
         * Gets a value from the game model.
         * @param propertyName
         */
        public getValue<T>( propertyName: string, data?: any ): T {
            let value: any;

            if ( !this._loaded ) {
                if ( !this.load() ) {
                    return undefined;
                }
            }

            switch ( propertyName ) {
                case SpinData.SPIN_TIME_ELAPSED:
                    value = this.getElapsedSpinTime();
                    break;
                case SpinData.IN_MOTION:
                    value = this._reelsInMotion;
                    break;
                case SpinData.CAN_START_SPIN:
                    value = this._canStartSpin;
                    break;
            }

            return ( value as T );
        }

        /**
         * Sets a value on the game model.
         * @param propertyName Property name
         * @param value Value to set
         * @param param Optional parameter
         */
        public setValue<T>( propertyName: string, value: T, param?: any ): boolean {

            if ( !this._loaded ) {
                if ( !this.load() ) {
                    return undefined;
                }
            }

            switch ( propertyName ) {
                case SpinData.IN_MOTION:
                    this._reelsInMotion = Boolean( value );
                    break;
                case SpinData.CAN_START_SPIN:
                    this._canStartSpin = Boolean( value );
                    break;
            }

            return undefined;
        }

        private load(): boolean {
            if ( !this._loaded ) {
                if ( this._config !== undefined ) {
                    this._loaded = true;
                }
            }

            return this._loaded;
        }

        private getElapsedSpinTime(): number {
            if ( this._timings[SpinTiming.TIME_START] !== undefined ) {
                return Number( TimeUtilities.currentTime - this._timings[SpinTiming.TIME_START] );
            }

            return undefined;
        }

        private onConfigLoaded( msg: IMessage ): boolean {
            let assetData = AssetManager.getAssetData( SpinDataContainer.CONFIG_FILE );
            if ( assetData !== undefined ) {
                this._config = new SpinDataConfig();
                this._config.populateFromJson( assetData );
            }
            return true;
        }

        private onSpinTimer( msg: IMessage ): boolean {
            if ( msg.parcel !== undefined ) {
                const key = String( msg.parcel );

                this._timings[key] = TimeUtilities.currentTime;

                /* DEBUG_START */
                if ( this._timings[SpinTiming.TIME_START] !== undefined ) {
                    zenDiagnostics.debug( "*** SpinTiming - " + key + ": " +
                        String( this._timings[key] - this._timings[SpinTiming.TIME_START] ) );
                } else {
                    zenDiagnostics.debug( "*** SpinTiming - " + key );
                }
                /* DEBUG_END */
            }
            return true;
        }

        private onSpinStart( msg: IMessage ): boolean {
            Zen.DataManager.setValue( SpinData.IN_MOTION, true );

            this._timings = {};
            Zen.Message.postPriority( Zen.Console.SpinMessage.SPIN_TIMER, SpinTiming.TIME_START );
            return true;
        }

        private onSpinStop( msg: IMessage ): boolean {

            Zen.Message.postPriority( Zen.Console.SpinMessage.SPIN_TIMER, SpinTiming.TIME_STOP );

            if ( this._reelsInMotion ) {
                zenDiagnostics.debug( "*** SpinTiming - STOP: " +
                    String( this._timings[SpinTiming.TIME_STOP] - this._timings[SpinTiming.TIME_START] ) );
            }

            Zen.DataManager.setValue( SpinData.IN_MOTION, false );
            return true;
        }

        private onServerReceivedResponse( msg: IMessage ): boolean {
            let request = msg.parcel as Zen.PacketRequestParcel;
            if ( ( request !== undefined ) && ( request.requestType !== Zen.Slots.Messages.REQUEST_PROGRESSIVE_INFO ) ) {
                Zen.Message.postPriority( Zen.Console.SpinMessage.SPIN_TIMER, SpinTiming.TIME_PACKET );

                if ( this._timings[SpinTiming.TIME_START] !== undefined ) {
                    zenDiagnostics.debug( "*** SpinTiming - PACKET: " +
                        String( this._timings[SpinTiming.TIME_PACKET] - this._timings[SpinTiming.TIME_START] ) );
                }
            }

            return true;
        }
    }

    Zen.DataManager.registerContainer( new SpinDataContainer() );
}