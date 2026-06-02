﻿/// <reference path="../../dataTypes/telemetry/IAnalyticsGroup.ts" />

declare var g_versionMap: any;

module Zen {

    /**
     * Analytics component.
     */
    export class AnalyticsHandler extends BaseSubscribable {

        private _group: IAnalyticsGroup;

        private _trackedVariables: Dictionary<any>;

        private _data: Dictionary<any>;

        private _notSetString: string = "notSet";

        /**
         * Constructs an analytics component.
         * @param config The configuration for this component.
         */
        public constructor( group: IAnalyticsGroup ) {
            super();

            this._group = group;

            this._data = {};
            this._trackedVariables = {};
        }

        /**
         * Performs initialization and linking routines on this component.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize(): void {

            this.subscribe( this._group.callMessage, this.collectAnalytics.bind( this ) );

            if ( this._group.betLastSetFrom !== undefined ) {
                this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_BET_LAST_SET_FROM] = this._notSetString;
                for ( const key of Object.keys( this._group.betLastSetFrom ) ) {
                    this.subscribe( key, this.trackBet.bind( this ) );
                }
            }

            if ( this._group.quickSpinLastSetFrom !== undefined ) {
                this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_QUICKSPIN_LAST_SET_FROM] = this._notSetString;
                for ( const key of Object.keys( this._group.quickSpinLastSetFrom ) ) {
                    this.subscribe( key, this.trackQuickSpin.bind( this ) );
                }
            }

            if ( this._group.spinOrigin !== undefined ) {
                this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_SPIN_ORIGIN] = this._notSetString;
                for ( const key of Object.keys( this._group.spinOrigin ) ) {
                    this.subscribe( key, this.trackSpinOrigin.bind( this ) );
                }
            }

            if ( this._group.stopOrigin !== undefined ) {
                this._trackedVariables[AnalyticsKeys.STOP_REQUEST_STOP_ORIGIN] = this._notSetString;
                for ( const key of Object.keys( this._group.stopOrigin ) ) {
                    this.subscribe( key, this.trackStopOrigin.bind( this ) );
                }
            }

            if ( this._group.timers !== undefined ) {
                for ( const key of Object.keys( this._group.timers ) ) {
                    this._trackedVariables[this._group.timers[key]] = undefined;
                    this.subscribe( key, this.startTimer.bind( this ) );
                }
            }
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();

            this._group = undefined;

            this._data = undefined;
            this._trackedVariables = undefined;
        }

        /**
         * Collects relevant analytics data and send it to app insites
         */
        private collectAnalytics( msg: Zen.IMessage ): boolean {

            // Add the parcel fields
            if ( ( this._group.parcelFields !== undefined ) && ( msg.parcel !== undefined ) ) {
                for ( let key of Object.keys( this._group.parcelFields ) ) {
                    let value = msg.parcel[this._group.parcelFields[key]];
                    if ( value !== undefined ) {
                        this._data[key] = value;
                    }
                }
            }

            // First it collects data that can be obtained through the data manager.
            if ( this._group.standardLookUp !== undefined ) {
                for ( let key of Object.keys( this._group.standardLookUp ) ) {
                    let value = Zen.DataManager.getValue( this._group.standardLookUp[key] );
                    if ( value !== undefined ) {
                        this._data[key] = value;
                    }
                }
            }

            // Then it collects any data that differs based on device type.
            if ( DeviceCapabilities.basicDeviceType === BasicDeviceType.DESKTOP ) {
                if ( this._group.desktopStandard !== undefined ) {
                    for ( const key of Object.keys( this._group.desktopStandard ) ) {
                        let value = Zen.DataManager.getValue( this._group.desktopStandard[key] );
                        if ( value !== undefined ) {
                            this._data[key] = value;
                        }
                    }
                }

                if ( this._group.desktopCustom !== undefined ) {
                    for ( const key of Object.keys( this._group.desktopCustom ) ) {
                        let value = this.getCustomLookUp( this._group.desktopCustom[key] );
                        if ( value !== undefined ) {
                            this._data[key] = value;
                        }
                    }
                }
            } else {
                if ( this._group.mobileStandard !== undefined ) {
                    for ( const key of Object.keys( this._group.mobileStandard ) ) {
                        let value = Zen.DataManager.getValue( this._group.mobileStandard[key] );
                        if ( value !== undefined ) {
                            this._data[key] = value;
                        }
                    }
                }

                if ( this._group.mobileCustom !== undefined ) {
                    for ( const key of Object.keys( this._group.mobileCustom ) ) {
                        let value = this.getCustomLookUp( this._group.mobileCustom[key] );
                        if ( value !== undefined ) {
                            this._data[key] = value;
                        }
                    }
                }
            }

            // Then it collects any data that is found elsewhere and/or needs some custom code.
            if ( this._group.customLookUp !== undefined ) {
                for ( let key of Object.keys( this._group.customLookUp ) ) {
                    let value = this.getCustomLookUp( this._group.customLookUp[key] );
                    if ( value !== undefined ) {
                        this._data[key] = value;
                    }
                }
            }

            // If this is Game Ready, it should send the message to get the necessary info from V there.
            if ( this._group.shouldGetVData === true ) {
                this.getClientFields( undefined );
            } else if ( this._group.clientFieldList !== undefined ) {
                this.getClientFields( this._group.clientFieldList );
            }

            // Then send the data to appInsights - wrapped in a try/catch just in case.
            try {
                ( window as any )[AnalyticsManager.APP_INSIGHTS].trackEvent( { name: this._group.eventID, properties: this._data } );
            } catch ( ex ) {
                zenDiagnostics.error( ex );
            }

            // And finally we do any necessary cleanup.
            this._data = {};

            if ( this._group.eventID === Zen.AnalyticsEvents.EVENT_SPIN_REQUEST ) {
                if ( this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_BET_LAST_SET_FROM] !== undefined && this._group.betLastSetFromReset ) {
                    this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_BET_LAST_SET_FROM] = this._notSetString;
                }
                if ( this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_QUICKSPIN_LAST_SET_FROM] !== undefined && this._group.quickSpinLastSetFromReset ) {
                    this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_QUICKSPIN_LAST_SET_FROM] = this._notSetString;
                }
                if ( this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_SPIN_ORIGIN] !== undefined && this._group.spinOrigin ) {
                    this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_SPIN_ORIGIN] = this._notSetString;
                }
            }

            if ( this._group.eventID === Zen.AnalyticsEvents.EVENT_QUICK_STOP ) {
                if ( this._trackedVariables[AnalyticsKeys.STOP_REQUEST_STOP_ORIGIN] !== undefined && this._group.stopOrigin ) {
                    this._trackedVariables[AnalyticsKeys.STOP_REQUEST_STOP_ORIGIN] = this._notSetString;
                }
            }
            return true;
        }

        /**
         * For miscellaneous data that can't be obtained directly from the data manager, whether it's found elsewhere or needs extra code.
         * @param key 
         */
        private getCustomLookUp( key: string ): any {
            let value: any;
            switch ( key ) {
                case AnalyticsKeys.GAME_READY_ZEN_VERSION:
                    value = Zen.Version.getString();
                    break;

                // Because of how the version map works, game version is currently only available from minified builds.
                case AnalyticsKeys.GAME_READY_GAME_VERSION:
                    if ( ( typeof g_versionMap !== "undefined" ) && ( this._group.gameName !== undefined ) && g_versionMap[this._group.gameName] ) {
                        value = g_versionMap[this._group.gameName];
                    } else {
                        zenDiagnostics.log( "either the build isn't minified or the game name isn't specified in the analytics component" );
                        value = undefined;
                    }
                    break;

                case AnalyticsKeys.GAME_READY_LOAD_TIME:
                    value = this.calculateLoadTime();
                    break;

                case AnalyticsKeys.GAME_READY_SCREEN_SIZE:
                    let screenSize: string = window.screen.width + " x " + window.screen.height + " x " + Math.round( window.devicePixelRatio );
                    value = screenSize;
                    break;

                case AnalyticsKeys.GAME_READY_DEVICE_BROWSER:
                    value = DeviceCapabilities.detectedBrowser;
                    break;

                case AnalyticsKeys.GAME_READY_DEVICE_TYPE:
                    value = DeviceCapabilities.detectedDeviceName;
                    break;

                case AnalyticsKeys.GAME_READY_DEVICE_OS:
                    value = DeviceCapabilities.detectedOperatingSystemName;
                    break;

                case AnalyticsKeys.GAME_READY_IS_LOW_SPEC:
                    value = String( DeviceCapabilities.isLowSpec );
                    break;

                // If it's until stop, spins total will be undefined.
                case AnalyticsKeys.AUTOPLAY_SELECTED_SPINS:
                    value = Zen.DataManager.getValue<number>( Zen.Slots.AutoPlayData.SPINS_TOTAL );
                    if ( value === undefined ) {
                        value = "UntilStop";
                    }
                    break;

                // We want whether sounds are muted, while it stores whether sounds are on, which is the opposite.
                case AnalyticsKeys.SPIN_REQUEST_MUTE_ALL_SOUNDS:
                    value = ( Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SOUND_ENABLE_ALL ) !== true );
                    break;

                // To figure out whether we're in free games or not, the best way to tell is if there's an offer ID active.
                case AnalyticsKeys.SPIN_REQUEST_IS_FREEGAMES:
                    value = ( Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID ) !== undefined );
                    break;

                case AnalyticsKeys.SPIN_REQUEST_BET_LAST_SET_FROM:
                    value = this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_BET_LAST_SET_FROM];
                    break;

                case AnalyticsKeys.SPIN_REQUEST_QUICKSPIN_LAST_SET_FROM:
                    value = this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_QUICKSPIN_LAST_SET_FROM];
                    break;

                case AnalyticsKeys.SPIN_REQUEST_SPIN_ORIGIN:
                    value = this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_SPIN_ORIGIN];
                    break;

                case AnalyticsKeys.STOP_REQUEST_STOP_ORIGIN:
                    value = this._trackedVariables[AnalyticsKeys.STOP_REQUEST_STOP_ORIGIN];
                    break;

                case AnalyticsKeys.SPIN_REQUEST_GAME_MODE:
                    let mode: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );

                    // Giving it a default fall back just in case something happens, but it should be mapped.
                    if ( this._group.gameModeMap !== undefined ) {
                        value = this._group.gameModeMap[mode];
                    } else {
                        zenDiagnostics.warn( "gameModeMap doesn't exist..." );
                        value = mode;
                    }
                    break;

                case AnalyticsKeys.SPIN_REQUEST_ORIENTATION:
                    if ( DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE ) {
                        value = DeviceCapabilities.getDeviceInformation().orientation;
                    } else {
                        value = BasicDeviceType.DESKTOP;
                    }
                    break;

                // Spin button position depends on orientation.  ...And is also mapped, because that's what they want.
                case AnalyticsKeys.SPIN_REQUEST_SPIN_BUTTON_POSITION:
                    let num: number;
                    if ( DeviceCapabilities.getDeviceInformation().orientation === Orientation.PORTRAIT ) {
                        num = Zen.DataManager.getValue<number>( Zen.Slots.SystemSettingData.SPIN_POSITION_PORTRAIT );
                        if ( this._group.portraitSpinButtonMap[num] ) {
                            value = this._group.portraitSpinButtonMap[num];
                        } else {
                            value = num;
                        }
                    } else {
                        num = Zen.DataManager.getValue<number>( Zen.Slots.SystemSettingData.SPIN_POSITION_LANDSCAPE );
                        if ( this._group.landscapeSpinButtonMap[num] ) {
                            value = this._group.landscapeSpinButtonMap[num];
                        } else {
                            value = num;
                        }
                    }
                    break;

                default:
                    zenDiagnostics.warn( "Custom look up key " + key + " not found!" );
            }
            return value;
        }

        /**
         * A call for data obtained directly from external clients, such as V or ASF
         * @param fields Array of fields to include. If "undefined", include all
         */
        private getClientFields( fields: string[] ): void {
            let values: any = {};

            Zen.Message.postPriority( Zen.Slots.ClientMessage.REQUEST_ANALYTICS_DATA, values );
            for ( let key of Object.keys( values ) ) {
                if ( ( fields === undefined ) || ( fields.indexOf( key ) >= 0 ) ) {
                    this._data[key] = values[key];
                }
            }
        }

        /**
         * Called when the bet is changed, this keeps track of where it was changed from.
         * @param msg 
         */
        private trackBet( msg: IMessage ): boolean {
            this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_BET_LAST_SET_FROM] = this._group.betLastSetFrom[msg.code];
            return true;
        }

        /**
         * Called when a spin is queued, this keeps track of where it was queued from.
         * @param msg 
         */
        private trackStopOrigin( msg: IMessage ): boolean {
            this._trackedVariables[AnalyticsKeys.STOP_REQUEST_STOP_ORIGIN] = this._group.stopOrigin[msg.code];
            return true;
        }

        /**
         * Called when a spin is queued, this keeps track of where it was queued from.
         * @param msg 
         */
        private trackSpinOrigin( msg: IMessage ): boolean {
            this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_SPIN_ORIGIN] = this._group.spinOrigin[msg.code];
            return true;
        }

        /**
         * Called when quickspin is set, this keeps track of where it was set from.
         * @param msg 
         */
        private trackQuickSpin( msg: IMessage ): boolean {
            this._trackedVariables[AnalyticsKeys.SPIN_REQUEST_QUICKSPIN_LAST_SET_FROM] = this._group.quickSpinLastSetFrom[msg.code];
            return true;
        }

        /**
         * Starts a timer when a particular message is sent.
         * @param msg
         */
        private startTimer( msg: IMessage ): boolean {
            this._trackedVariables[this._group.timers[msg.code]] = Date.now();
            return true;
        }

        private calculateLoadTime(): number {
            const gameReady = Zen.DataManager.getValue<number>( Zen.AutomationProperties.TIMERS, Zen.AutomationTimers.GAME_READY );
            if ( isNaN( gameReady ) ) {
                return undefined;
            }

            const continueShown = Zen.DataManager.getValue<number>( Zen.AutomationProperties.TIMERS, Zen.AutomationTimers.CONTINUE_SHOWN );

            const timeOrigin = Math.floor( performance.timing.navigationStart );

            if ( !isNaN( continueShown ) ) {
                return Math.floor( ( continueShown * 1000 ) - timeOrigin );
            }

            return Math.floor( ( gameReady * 1000 ) - timeOrigin );
        }
    }
}