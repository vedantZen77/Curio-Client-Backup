module Zen {

    /**
     * Provides browser detection information to be used when determining what browser is being used to run the engine.
     */
    export class BrowserDetectInformation {

        private _browser: Browser;
        private _userAgentCriteria: string[] = [];
        private _appNameCriteria: string[] = [];
        private _isLowSpec: boolean;
        private _requireMobile: boolean;

        /**
         * Creates a new browser information object.
         * @param browser The browser associated with this object.
         * @param userAgentCriteria Criteria which will be looked for in the user agent string when determining if this browser is being used.
         * @param appNameCriteria Criteria to look for in the appName string when determining if this browser is being used. Coupled with userAgentCriteria.
         * @param isLowSpec Indicates whether this browser requires low spec mode to be used.
         * @param requireMobile Indicates if this browser is mobile only.
         */
        public constructor( browser: Browser, userAgentCriteria: string[], appNameCriteria: string[], isLowSpec: boolean, requireMobile: boolean = false ) {
            this._browser = browser;
            if ( userAgentCriteria !== undefined ) {
                this._userAgentCriteria = userAgentCriteria;
            }

            if ( appNameCriteria !== undefined ) {
                this._appNameCriteria = appNameCriteria;
            }

            this._requireMobile = requireMobile;
            this._isLowSpec = isLowSpec;
        }

        /**
         * The browser being used.
         */
        public get browser(): Browser {
            return this._browser;
        }

        /**
         * Indicates whether this browser requires low spec mode to be used.
         */
        public get isLowSpec(): boolean {
            return this._isLowSpec;
        }

        /**
         * Indicates if this browser is mobile only.
         */
        public get requiresMobile(): boolean {
            return this._requireMobile;
        }

        /**
         * Indicates if the user's browser matches the criteria of this browser.
         * @param deviceType Indicates if the device running this engine is mobile or desktop.
         */
        public meetsCriteria( deviceType: BasicDeviceType ): boolean {
            if ( this._requireMobile && deviceType === BasicDeviceType.DESKTOP ) {
                return false;
            }
            if ( this._appNameCriteria !== undefined ) {
                for ( let c of this._appNameCriteria ) {
                    if ( navigator.appName === c ) {
                        zenDiagnostics.debug( "Meets app name criteria:", c );
                        if ( this._userAgentCriteria.length > 0 ) {
                            if ( this.meetsUserAgentCriteria() ) {
                                return true;
                            }
                        } else {
                            return true;
                        }
                    }
                }
            }

            if ( this.meetsUserAgentCriteria() ) {
                return true;
            }

            return false;
        }

        private meetsUserAgentCriteria(): boolean {
            if ( this._userAgentCriteria !== undefined ) {
                for ( let c of this._userAgentCriteria ) {
                    if ( navigator.userAgent.indexOf( c ) >= 0 ) {
                        zenDiagnostics.debug( "Meets user agent criteria:", c );
                        return true;
                    }
                }
            }

            return false;
        }
    }
}