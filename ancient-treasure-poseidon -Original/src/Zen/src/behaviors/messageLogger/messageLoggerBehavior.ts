module Zen {

    /**
     * A behavior that logs configured messages to the console.
     */
    export class MessageLoggerBehavior extends Zen.BaseBehavior {

        /* DEBUG_START */
        private _timeOfMostRecentMessage: number;
        private _timesOfMostRecentSpecificMessages: Dictionary<number> = {};
        private _frameNumberOfMostRecentMessage: number;
        private _frameNumbersOfMostRecentSpecificMessages: Dictionary<number> = {};
        private _maxCodeLength = 0;
        private _subscribedCodes: string[] = [];
        private _hasLoggedHeader = false;
        /* DEBUG_END */

        /* DEBUG_START */
        /**
         * Creates a new message logger behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MessageLoggerBehaviorConfig ) {
            super( config );

            this._subscribedCodes = Zen.ArrayUtilities.clone( config.codes );
            ObjectUtilities.replaceComplexStrings( this._subscribedCodes );

            // Subscribe using the code after complex replacement
            for ( let code of this._subscribedCodes ) {
                this.subscribe( code, this.onMessage.bind( this ) );
            }

            // Get the max code length, and use the originally configured code since that's what will be logged to the console.
            this._maxCodeLength = 0;
            for ( let code of config.codes ) {
                this._maxCodeLength = Math.max( this._maxCodeLength, code.length );
            }
        }
        /* DEBUG_END */

        /** Clones this behavior, standing it up with a fresh instance of it using the same configuration. */
        public clone(): Zen.IBehavior {
            return new MessageLoggerBehavior( this._config as MessageLoggerBehaviorConfig );
        }

        /* DEBUG_START */
        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            for ( let code of this._subscribedCodes ) {
                this.unsubscribe( code );
            }
        }
        /* DEBUG_END */

        /* DEBUG_START */
        /** Logs the received message to the console. */
        private onMessage( msg: IMessage ): boolean {
            let config = this._config as MessageLoggerBehaviorConfig;
            if ( config.enabled ) {

                // Log header
                if ( !this._hasLoggedHeader ) {
                    let paddedLabel = StringUtilities.padEnd( "", this._maxCodeLength, "-" );
                    let header = `${config.label}: ${paddedLabel}`;
                    header += " | \u0394T any   \u0394F any";
                    header += " | \u0394T same \u0394F same";
                    zenDiagnostics.info( header );
                    this._hasLoggedHeader = true;
                }

                let currentTime = TimeUtilities.currentTime;
                let currentFrame = Engine.frameNumber;
                let timeSinceMostRecentMessage = this.getDeltaString( currentTime, this._timeOfMostRecentMessage, true );
                let timeSinceMostRecentSpecificMessage = this.getDeltaString( currentTime, this._timesOfMostRecentSpecificMessages[msg.code], true );
                let framesSinceMostRecentMessage = this.getDeltaString( currentFrame, this._frameNumberOfMostRecentMessage, false );
                let framesSinceMostRecentSpecificMessage = this.getDeltaString( currentFrame, this._frameNumbersOfMostRecentSpecificMessages[msg.code], false );

                // Log message and parcel
                let paddedCode = StringUtilities.padEnd( this.getOriginalConfiguredCode( msg.code ), this._maxCodeLength, " " );
                let outputText = `${config.label}: ${paddedCode}`;
                outputText += ` | ${timeSinceMostRecentMessage} ${framesSinceMostRecentMessage}`;
                outputText += ` | ${timeSinceMostRecentSpecificMessage} ${framesSinceMostRecentSpecificMessage}`;

                let output: any[] = [outputText];
                if ( config.logParcel && Zen.Utilities.exists( msg.parcel ) ) {
                    output.push( msg.parcel );
                }

                if ( config.logStackTrace ) {
                    let stack = new Error().stack.split( "\n    at " );
                    stack.splice( 0, 1 );
                    output.push( { stack } );
                }

                zenDiagnostics.info( ...output );

                // Update previous times and frame numbers
                this._timeOfMostRecentMessage = currentTime;
                this._timesOfMostRecentSpecificMessages[msg.code] = currentTime;
                this._frameNumberOfMostRecentMessage = currentFrame;
                this._frameNumbersOfMostRecentSpecificMessages[msg.code] = currentFrame;
            }

            return true;
        }
        /* DEBUG_END */

        /* DEBUG_START */
        /**
         * Returns the original configured code for the complex-parsed code passed in.  This is used to ensure that
         * the logged code appears in the console the way it was configured.
         */
        private getOriginalConfiguredCode( messageCode: string ): string {
            let index = this._subscribedCodes.indexOf( messageCode );
            if ( index === -1 ) {
                throw new Error( "This should not be called for a message that wasn't subscribed to." );
            }
            return ( this._config as MessageLoggerBehaviorConfig ).codes[index];
        }
        /* DEBUG_END */

        /* DEBUG_START */
        private getDeltaString( currentValue: number, previousValue: number, isTime: boolean ): string {

            let text: string;
            if ( Zen.Utilities.exists( previousValue ) ) {
                const delta = currentValue - previousValue;
                if ( isTime ) {
                    text = delta.toFixed( 3 );
                } else {
                    text = "(" + delta.toString() + ")";
                }
                text = StringUtilities.pad( text, 7, " " );
            } else {
                text = "-------";
            }

            return text;
        }
        /* DEBUG_END */
    }
}