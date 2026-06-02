/// <reference path="../utils/diagnostics.ts" />

module Zen {

    /**
     * Screen resolution mapper class implementation.
     * This class attempts to match an asset folder to the current client device's resolution.
     * Knowing this information allows us to load assets that matches (as close as possible) the screen resolution.
     */
    export class ResolutionMapper {
        /**
         * The maximum tolerance amount for the difference in aspect ratio when searching for valid resolutions.
         */
        private static _aspectTolerance: number = 0.2;

        private _supportedResolutionList: Resolution[];
        private _currentResolution: Resolution;

        /**
         * Creates an instance of the resolution mapper class.
         * @param resList - The supported list of game screen resolutions.
         * @param res - The device resolution
         */
        public constructor( resList: Resolution[], res: Resolution ) {
            this._supportedResolutionList = resList;
            this._currentResolution = this.changeResolutionR( res );
        }

        /**
         * Returns the mapped resolution.
         */
        public get resolution(): Resolution {
            return this._currentResolution;
        }

        /**
         * Do not change the design resolution at runtime.  It is auto-detected.
         */
        public set resolution( value: Resolution ) {
            throw new Error( "Do not change the design resolution at runtime.  It is auto-detected." );
        }

        /**
         * Remaps the given screen resolution.
         * @param r - The screen resolution
         */
        public changeResolutionR( r: Resolution ): Resolution {
            // $dbg=zenDiagnostics.log("ResolutionMapper::changeResolutionR: " + r.x + "x" + r.y);
            this._currentResolution = this.getClosestResolution( r );
            return this._currentResolution;
        }

        private getClosestResolution( sourceRes: Resolution ): Resolution {

            const clientMode = Zen.DataManager.getValue<DeviceClientType>( Zen.DeviceClientInfo.CLIENT_MODE );
            if ( clientMode === DeviceClientType.DESKTOP ) {
                sourceRes.type = ResolutionType.DESKTOP;
            } else if ( clientMode === DeviceClientType.MOBILE ) {
                sourceRes.type = ResolutionType.PHONE;
            } else {
                if ( DeviceCapabilities.deviceType === DeviceType.TABLET ) {
                    sourceRes.type = ResolutionType.TABLET;
                } else if ( DeviceCapabilities.deviceType === DeviceType.PHONE ) {
                    sourceRes.type = ResolutionType.PHONE;
                } else {
                    sourceRes.type = ResolutionType.DESKTOP;
                }
            }

            // available resolutions by device type
            let availRes: Resolution[] = this.getAvailDeviceResolutions( sourceRes.type );

            if ( availRes.length < 1 ) {
                throw new Error( "ResolutionMapper : No resolutions provided for device type: " + sourceRes.type );
            }

            // aspect diff tracker.
            let aspectDiff = 9999;
            // Sort resolutions by aspect ratio.
            let resolutionsByAspect = availRes.sort( ( a, b ) => {
                if ( a.aspect !== b.aspect ) {
                    return ( ( a.aspect > b.aspect ) ? 1 : -1 );
                }
                return 0;
            } );
            // Now find the ones closest to the aspect ratio we are looking for. Once there, search for the best resolution match.
            let aspectRes: Resolution[] = new Array<Resolution>();
            for ( let res of availRes ) {

                let curDiff = Math.abs( sourceRes.aspect - res.aspect );

                if ( res.x === sourceRes.x && res.y === sourceRes.y ) {
                    // $dbg=zenDiagnostics.log("picked exact aspect res (0)");
                    return res;
                }

                // If we are within tolerance, add to our list.
                if ( curDiff <= ResolutionMapper._aspectTolerance ) {
                    aspectRes[aspectRes.length] = res;
                    continue;
                }
            }

            let validResolutions: Resolution[] = new Array<Resolution>();
            if ( aspectRes.length > 0 ) {
                for ( let i: number = 0; i < aspectRes.length; i++ ) {
                    // Compare target to current. Relevance is a percentage difference between the two areas.
                    let relevance = ( aspectRes[i].x * aspectRes[i].y ) / ( sourceRes.x * sourceRes.y );
                    if ( relevance >= 1.0 ) {
                        aspectRes[i].relevance = relevance;
                        validResolutions.push( aspectRes[i] );
                    }

                    if ( i === aspectRes.length - 1 ) {
                        if ( validResolutions.length === 0 ) {
                            // This is to catch an edge case, which is if we haven't found any "valid" resolutions at this point, 
                            // force this last one as the resolution so we have something to work with. We can also boot out early in this case
                            // since it's the only resolution we could have if we hit this.

                            // zenDiagnostics.warn( "resolutionFinder::getClosestResolution() - no valid resolutions found within tolerances." +
                            //     " Forcing a resolution of " + aspectRes[i].x + "x" + aspectRes[i].y + "." );
                            return aspectRes[i];
                        }
                    }
                }

                aspectRes.length = 0;
                // If we get here, no exact match was found. Sort the array now by relevance, and select the one closest to 0, but positive.
                // This means that the asset resolution is higher, but as close as possible given aspect ratio and resolution size.
                validResolutions = validResolutions.sort( ( a, b ) => {
                    if ( a.relevance > b.relevance ) {
                        return 1;
                    }
                    if ( a.relevance < b.relevance ) {
                        return -1;
                    }
                    return 0;
                } );

                zenDiagnostics.log( "ResolutionMapper valid resolutions:" );
                zenDiagnostics.log( validResolutions );

                // Simply grab the top one off the stack.
                return validResolutions[0];
            } else if ( resolutionsByAspect.length > 0 ) {
                zenDiagnostics.warn( "ResolutionMapper::getClosestResolution() - no valid resolutions exist." +
                    " Forcing to default resolution on top of stack. Current aspect: " + resolutionsByAspect[0].aspect +
                    ", x:" + resolutionsByAspect[0].x + ", y:" + resolutionsByAspect[0].y );
                // $dbg=zenDiagnostics.log("supportedResolutions:");
                // zenDiagnostics.info(resolutionsByAspect);
                return resolutionsByAspect[0];
            } else {
                // default to desktop?
                if ( this._currentResolution ) {
                    // zenDiagnostics.warn( "ResolutionMapper::getClosestResolution() - no valid resolutions exist." +
                    //     " Forcing default desktop resolution. Current aspect: " + this._currentResolution.aspect );
                    return this._currentResolution;
                }
            }

            return undefined;
        }

        private getAvailDeviceResolutions( resType: ResolutionType ): Resolution[] {

            let availRes: Resolution[] = new Array<Resolution>();

            for ( let res of this._supportedResolutionList ) {

                if ( ( resType === ResolutionType.ANY ) || ( res.type === ResolutionType.ANY ) || ( res.type === resType ) ) {
                    availRes.push( res );
                }
            }

            return availRes;
        }

    }
}