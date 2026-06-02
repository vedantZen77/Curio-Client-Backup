module Zen.Paytable {

    /**
     * Simplified paytable manager
     */
    export class SimplifiedPaytableManager extends BaseSubscribable {

        /**
         * Message ID to open the paytable
         */
        public static readonly PAYTABLE_OPEN: string = "SimplifiedPaytableManager.Open";
        /**
         * Message ID to close the paytable
         */
        public static readonly PAYTABLE_CLOSE: string = "SimplifiedPaytableManager.Close";

        private static readonly HTML_START: string = "<!-- HTML_START -->";
        private static readonly HTML_END: string = "<!-- HTML_END -->";
        private static readonly PAYTABLE_CONFIG: string = "paytableConfig.json";

        private static _instance: SimplifiedPaytableManager;

        private _config: SimplifiedPaytableConfig;
        private _baseHtml: string;
        private _styleSheetContainer: HTMLElement;
        private _screenContainer: HTMLElement;
        private _hasAnteBet: boolean = false;
        private _hasAnteBetInitialized: boolean = false; // Track if we've initialized from a toggle

        private constructor() {
            super();
        }

        /**
         * Initialize the paytable manager by registering to all relevant messages
         */
        public static initialize(): void {
            if ( SimplifiedPaytableManager._instance === undefined ) {
                SimplifiedPaytableManager._instance = new SimplifiedPaytableManager();
                SimplifiedPaytableManager._instance.initializeInternal();
            }
        }

        private initializeInternal(): void {
            this.subscribe( SimplifiedPaytableManager.PAYTABLE_OPEN, this.onPaytableOpen.bind( this ) );
            this.subscribe( SimplifiedPaytableManager.PAYTABLE_CLOSE, this.onPaytableClose.bind( this ) );
            this.subscribe( Zen.SystemMessage.WINDOW_SIZE_CHANGED, this.onWindowSizeChanged.bind( this ) );
            this.subscribe( Zen.ViewportMessage.RECALCULATE, this.onWindowSizeChanged.bind( this ) );
            
            // Listen for ante bet toggle to refresh paytable if it's open
            this.subscribe( "Config.AntiBet.Operations.DO_TOGGLE_TO_ON", this.onAnteBetToggled.bind( this ) );
            this.subscribe( "Config.AntiBet.Operations.DO_TOGGLE_TO_OFF", this.onAnteBetToggled.bind( this ) );

            if ( Zen.ClientManager.client !== undefined ) {
                this.onClientServiceRegistered( undefined );
            } else if ( AssetManager.isAssetLoaded( SimplifiedPaytableManager.PAYTABLE_CONFIG ) ) {
                this.onClientServiceRegistered( undefined );
            } else {
                this.subscribe(
                    Zen.ClientServiceMessage.CLIENT_REGISTERED,
                    this.onClientServiceRegistered.bind( this )
                );
            }
        }

        /**
         * Called when ante bet is toggled. Refreshes paytable content if it's currently open.
         */
        private onAnteBetToggled( msg: Zen.IMessage ): boolean {
            const isToggleOn = msg.code === "Config.AntiBet.Operations.DO_TOGGLE_TO_ON";
            // console.log( "SimplifiedPaytableManager.onAnteBetToggled : Message = " + msg.code + ", isToggleOn = " + isToggleOn );
            
            // Store the state directly - this is the source of truth
            this._hasAnteBet = isToggleOn;
            this._hasAnteBetInitialized = true; // Mark that we've set it from a toggle
            // console.log( "SimplifiedPaytableManager.onAnteBetToggled : Updated _hasAnteBet to " + this._hasAnteBet + ", _hasAnteBetInitialized = " + this._hasAnteBetInitialized );
            
            // Update the data value for other systems that might use it
            Zen.DataManager.setValue( "Game.General.Data.HAS_ANTE_BET", isToggleOn );
            
            // If paytable is open, refresh it immediately
            if ( Utilities.exists( this._screenContainer ) && this._screenContainer.style.visibility !== "hidden" ) {
                // console.log( "SimplifiedPaytableManager.onAnteBetToggled : Paytable is open, refreshing with hasAnteBet = " + this._hasAnteBet );
                this.generatePaytableContent();
                if ( Utilities.exists( this._baseHtml ) ) {
                    this._screenContainer.innerHTML = this.generatePaytableHtml();
                }
            } else {
                // console.log( "SimplifiedPaytableManager.onAnteBetToggled : Paytable is not open, no refresh needed" );
            }
            return true;
        }

        private onWindowSizeChanged( msg: IMessage ): boolean {
            this.onContainerResize( undefined );
            return true;
        }

        /**
         * Make the paytable visible and populate it with values
         */
        private onPaytableOpen( msg: Zen.IMessage ): boolean {
            if ( this._config === undefined ) {
                return false;
            }
            if ( !AssetManager.isAssetSetLoaded( this._config.assetSet ) ) {
                return false;
            }

            // Initialize ante bet state from DataManager when paytable opens
            // Only initialize if we haven't already set it from a toggle message
            if ( !this._hasAnteBetInitialized ) {
                // First time, initialize from DataManager
                const dataManagerValue = Zen.DataManager.getValue<boolean>( "Game.General.Data.HAS_ANTE_BET" ) || false;
                this._hasAnteBet = dataManagerValue;
                // console.log( "SimplifiedPaytableManager.onPaytableOpen : Not initialized yet - Initializing HAS_ANTE_BET = " + this._hasAnteBet + " from DataManager" );
            } else {
                // Already initialized from toggle, preserve current value
                // console.log( "SimplifiedPaytableManager.onPaytableOpen : Already initialized from toggle - Preserving HAS_ANTE_BET = " + this._hasAnteBet );
            }

            this.generatePaytableContent();

            if ( !Utilities.exists( this._screenContainer ) ) {
                let containerId: string = this._config.paytableContainer;

                let divContainer = document.getElementById( containerId );
                if ( divContainer ) {
                    divContainer.innerHTML = this.generatePaytableHtml();

                    if ( this._config.backButtonId !== undefined ) {
                        let divElement = document.getElementById( this._config.backButtonId );
                        if ( divElement ) {
                            divElement.onclick = this.onBackButton.bind( this );
                        }
                    }

                    if ( this._config.responsibleGamingId !== undefined ) {
                        let divElement = document.getElementById( this._config.responsibleGamingId );
                        if ( divElement ) {
                            divElement.onclick = this.onResponsibleGaming.bind( this );
                        }
                    }
                }

                this._screenContainer = divContainer;

                if ( Zen.Engine.game.gameConfig.useExternalScaler ) {
                    window.addEventListener( "resize", SimplifiedPaytableManager.onContainerResizeStatic );
                    this.onContainerResize( undefined );
                }
            }

            if ( Utilities.exists( this._screenContainer ) ) {
                if ( this._config.paytableRootId !== undefined ) {
                    let divRoot = document.getElementById( this._config.paytableRootId );
                    if ( divRoot ) {
                        divRoot.scrollTo( 0, 0 );
                    }
                }
                this._screenContainer.style.visibility = "";

                if ( this._config.openPaytableMessages ) {
                    for ( let code of this._config.openPaytableMessages ) {
                        Message.postPriority( code );
                    }
                }
            }

            return true;
        }

        private onPaytableClose( msg: Zen.IMessage ): boolean {
            if ( this._config === undefined ) {
                return false;
            }

            if ( Utilities.exists( this._screenContainer ) ) {
                if ( Zen.Engine.game.gameConfig.useExternalScaler ) {
                    window.removeEventListener( "resize", SimplifiedPaytableManager.onContainerResizeStatic );
                }

                this._screenContainer.style.visibility = "hidden";
                this._screenContainer = undefined;

                if ( this._config.closePaytableMessages ) {
                    for ( let code of this._config.closePaytableMessages ) {
                        Message.postPriority( code );
                    }
                }

                const removeEscHandler = ( window as any ).__zenPaytableRemoveEscHandler;
                if ( typeof removeEscHandler === "function" ) {
                    removeEscHandler();
                }

                Message.post( Zen.ViewportMessage.RECALCULATE );
                BrowserManager.refreshScroll();
            }

            return true;
        }

        private static onContainerResizeStatic( e: Event ): void {
            SimplifiedPaytableManager._instance.onContainerResize( e );
        }

        private onContainerResize( e: Event ): void {
            if ( Zen.Engine.game.gameConfig &&
                Zen.Engine.game.gameConfig.useExternalScaler &&
                Utilities.exists( this._screenContainer )
            ) {
                let divParent: HTMLElement;

                let renderer = RenderManager.getRenderer();
                if ( renderer !== undefined ) {
                    divParent = renderer.canvas;
                }
                if ( !Utilities.exists( divParent ) ) {
                    let viewportId = Zen.DataManager.getValue<string>( Zen.Data.Engine.VIEWPORT_ID );
                    if ( viewportId !== undefined ) {
                        divParent = document.getElementById( viewportId );
                    }
                }


                if ( Utilities.exists( divParent ) ) {
                    while ( Utilities.exists( divParent ) && ( divParent.style.width === "" ) ) {
                        divParent = divParent.parentElement;
                    }

                    /** BEGIN VIEWPORT SUPPORT */
                    if ( Utilities.exists( divParent ) ) {
                        const viewport = Zen.DataManager.getValue<Padding>( Zen.ViewportData.VIEWPORT_OFFSETS );
                        const safeArea = Zen.DataManager.getValue<Padding>( Zen.ViewportData.SAFE_AREA );

                        this._screenContainer.style.left = String( viewport?.left ?? 0 ) + "px";
                        this._screenContainer.style.top = String( viewport?.top ?? 0 ) + "px";
                        this._screenContainer.style.width = divParent.style.width;
                        this._screenContainer.style.height = divParent.style.height;

                        let divElement = document.getElementById( "ZenBottomBar" );
                        if ( divElement ) {
                            divElement.style.marginBottom = String( viewport?.bottom ?? 0 ) + "px";
                            divElement.style.paddingBottom = String(
                                Math.max( safeArea?.bottom ?? 0, this._config.bottomMinimumSpacing )
                            ) + "px";
                        }

                        switch ( this._config.paytableBackButtonType ) {
                            case PaytableBackButtonType.CLASSIC:
                                {
                                    divElement = document.getElementById( "ZenBackButton" );
                                    if ( !divElement ) {
                                        divElement = document.getElementById( this._config.backButtonId );
                                        if ( divElement ) {
                                            divElement = divElement.parentElement;
                                        }
                                    }
                                    if ( divElement ) {
                                        divElement.style.marginLeft = String( viewport?.left ?? 0 ) + "px";
                                        divElement.style.paddingLeft = String( safeArea?.left ?? 0 ) + "px";
                                    }
                                    break;
                                }
                            case PaytableBackButtonType.TOP_RIGHT:
                            default:
                                {
                                    divElement = document.getElementById( this._config.backButtonId );
                                    if ( divElement ) {
                                        divElement.style.marginTop = String( viewport?.top ?? 0 ) + "px";
                                        divElement.style.marginRight = String( viewport?.right ?? 0 ) + "px";
                                    }
                                    break;
                                }
                        }
                    }
                    /** END VIEWPORT SUPPORT */
                }
            }
        }

        private onBackButton( e: Event ): boolean {
            if ( e instanceof Event ) {
                e.stopPropagation();
            }

            if ( Utilities.exists( this._config.backButtonMessage ) ) {
                Message.postPriority( this._config.backButtonMessage );
            }
            Message.postPriority( SimplifiedPaytableManager.PAYTABLE_CLOSE );
            return false;
        }

        private onResponsibleGaming( e: Event ): boolean {
            if ( e instanceof Event ) {
                e.stopPropagation();
            }

            Message.postPriority( Zen.Slots.ClientMessage.RESPONSIBLE_GAMING );
            Message.postPriority( SimplifiedPaytableManager.PAYTABLE_CLOSE );
            return false;
        }

        private onPaytableConfigLoaded( msg: IMessage ): boolean {
            let assetData = AssetManager.getAssetData( SimplifiedPaytableManager.PAYTABLE_CONFIG );
            if ( assetData === undefined ) {
                return false;
            }

            this._config = new SimplifiedPaytableConfig();
            this._config.populateFromJson( assetData );

            let clientMode = Zen.DataManager.getValue<string>( Zen.DeviceClientInfo.CLIENT_MODE );

            this._config.cssFile = StringUtilities.replace( this._config.cssFile, "{LANGUAGE}", LocalizationManager.languageCode );
            this._config.cssFile = StringUtilities.replace( this._config.cssFile, "{DEVICE}", clientMode );

            this._config.htmlFile = StringUtilities.replace( this._config.htmlFile, "{LANGUAGE}", LocalizationManager.languageCode );
            this._config.htmlFile = StringUtilities.replace( this._config.htmlFile, "{DEVICE}", clientMode );

            if ( this._config.listenToFullScreenEvents ) {
                this.subscribe( Zen.FullscreenMessage.ENTERED, this.onPaytableClose.bind( this ) );
                this.subscribe( Zen.FullscreenMessage.EXITED, this.onPaytableClose.bind( this ) );
                this.subscribe( Zen.FullscreenMessage.OVERLAY_SHOWN, this.onPaytableClose.bind( this ) );
            }

            if ( AssetManager.isAssetSetLoaded( this._config.assetSet ) ) {
                this.onPaytableAssetSetLoaded( undefined );
            } else {
                this.subscribe(
                    AssetManager.Messages.AssetSetLoaded + ":" + this._config.assetSet,
                    this.onPaytableAssetSetLoaded.bind( this )
                );
            }

            return true;
        }

        private onClientServiceRegistered( msg: Zen.IMessage ): boolean {
            if ( AssetManager.isAssetLoaded( SimplifiedPaytableManager.PAYTABLE_CONFIG ) ) {
                this.onPaytableConfigLoaded( undefined );
            } else {
                this.subscribe(
                    AssetManager.Messages.AssetLoaded + ":" + SimplifiedPaytableManager.PAYTABLE_CONFIG,
                    this.onPaytableConfigLoaded.bind( this )
                );
            }
            return true;
        }

        private onPaytableAssetSetLoaded( msg: IMessage ): boolean {

            if ( this._config === undefined ) {
                throw new Error( "SimplifiedPaytableManager.onPaytableAssetSetLoaded : asset set loaded before configuration" );
            }

            const asset = AssetManager.getAsset( this._config.cssFile );
            if ( asset ) {
                this.attachStyleSheet( asset );
            }

            return true;
        }

        private generatePaytableContent(): void {
            // Check if ante bet is on - use stored value
            const hasAnteBet = this._hasAnteBet;
            // console.log( "SimplifiedPaytableManager.generatePaytableContent : HAS_ANTE_BET = " + hasAnteBet + " (stored: " + this._hasAnteBet + ")" );

            const asset = AssetManager.getAsset( this._config.htmlFile );
            if ( asset ) {
                let html: string = String( asset.assetData );

                let indexPosition = html.indexOf( SimplifiedPaytableManager.HTML_START );
                if ( indexPosition >= 0 ) {
                    html = html.substr( indexPosition + SimplifiedPaytableManager.HTML_START.length );
                }
                indexPosition = html.indexOf( SimplifiedPaytableManager.HTML_END );
                if ( indexPosition >= 0 ) {
                    html = html.substr( 0, indexPosition );
                }

                if ( this._config.conditionalSections !== undefined ) {
                    for ( let key of Object.keys( this._config.conditionalSections ) ) {
                        html = this.processConditionalSection( html, key, this._config.conditionalSections[key].evaluate() );
                    }
                }

                html = this.stringReplace( html, "images/", AssetManager.getAssetPath( "paytable/images/" ) );

                // Remove Wild section when ante bet is OFF, keep it when ante bet is ON
                if ( !hasAnteBet ) {
                    // console.log( "SimplifiedPaytableManager.generatePaytableContent : Ante bet is OFF - Removing Wild section" );
                    html = this.removeWildSection( html );
                } else {
                    // console.log( "SimplifiedPaytableManager.generatePaytableContent : Ante bet is ON - Keeping Wild section visible" );
                }

                html = this.removeAllComments( html );

                this._baseHtml = html.trim();
            } else {
                zenDiagnostics.warn( "SimplifiedPaytableManager.generatePaytableContent : Paytable HTML not found" );
            }
        }

        /**
         * Attach a CSS file to the HTML page's header
         * @param asset The asset ID of the CSS to attach
         */
        private attachStyleSheet( asset: Asset ): void {
            if ( !this._styleSheetContainer && asset ) {
                let link = document.createElement( "link" );
                link.type = "text/css";
                link.rel = "stylesheet";
                link.href = AssetManager.getAssetPath( asset.url );
                link.id = asset.assetId;
                document.head.appendChild( link );
            }
        }

        /**
         * Replace all instances of a string
         * @param source The source text to perform the replacement on
         * @param replace The string to look for
         * @param replaceTo The string to replace with
         */
        private stringReplace( source: string, replace: string, replaceTo: string ): string {
            let lastPosition: number = 0;
            while ( source.indexOf( replace, lastPosition ) >= 0 ) {
                lastPosition = source.indexOf( replace, lastPosition );
                source = source.substr( 0, lastPosition ) + replaceTo + source.substr( lastPosition + replace.length );
                lastPosition += replaceTo.length;
            }
            return source;
        }

        private removeAllComments( html: string ) {
            let tempHtml = String( html );

            let startTag = "<!--";
            let endTag = "-->";

            let startPos = tempHtml.indexOf( startTag );
            while ( startPos >= 0 ) {
                let endPos = tempHtml.indexOf( endTag, startPos );
                if ( endPos < 0 ) {
                    throw new Error( "SimplifiedPaytableManager.removeAllComments: Started comment has no end." );
                }

                tempHtml = tempHtml.substr( 0, startPos ) + tempHtml.substr( endPos + endTag.length );

                startPos = tempHtml.indexOf( startTag );
            }

            return tempHtml;
        }

        /**
         * Removes the Wild Multiplier section from the paytable HTML when ante bet is OFF
         * This section includes the container with Paytable_Wild_Title and the following hr tag
         */
        private removeWildSection( html: string ): string {
            let tempHtml = String( html );

            // console.log( "SimplifiedPaytableManager.removeWildSection : Starting removal" );

            // Find the position of Paytable_Wild_Title
            const wildTitlePattern = /id=["']Paytable_Wild_Title["']/i;
            const wildTitleMatch = tempHtml.match( wildTitlePattern );
            
            if ( !wildTitleMatch || wildTitleMatch.index === undefined ) {
                console.warn( "SimplifiedPaytableManager.removeWildSection : Wild section not found" );
                return tempHtml; // Wild section not found
            }

            const wildTitleIndex = wildTitleMatch.index;
            // console.log( "SimplifiedPaytableManager.removeWildSection : Found Wild section at index " + wildTitleIndex );

            // Find the start of the container div (look backwards for <div class="container">)
            let containerStart = wildTitleIndex;
            let foundContainer = false;
            
            // Look backwards up to 200 characters to find the container div
            for ( let i = wildTitleIndex; i >= 0 && ( wildTitleIndex - i ) < 200; i-- ) {
                if ( tempHtml.substr( i, 5 ) === "<div " || tempHtml.substr( i, 5 ) === "<div>" ) {
                    // Check if this div tag contains "container" class
                    const divTagEnd = tempHtml.indexOf( ">", i );
                    if ( divTagEnd >= 0 ) {
                        const divTag = tempHtml.substr( i, divTagEnd - i + 1 );
                        if ( divTag.indexOf( "container" ) >= 0 ) {
                            containerStart = i;
                            foundContainer = true;
                            // console.log( "SimplifiedPaytableManager.removeWildSection : Found container div at index " + containerStart );
                            break;
                        }
                    }
                }
            }

            if ( !foundContainer ) {
                console.warn( "SimplifiedPaytableManager.removeWildSection : Couldn't find container div" );
                return tempHtml; // Couldn't find container
            }

            // Find the matching closing </div> tag by counting div depth
            let depth = 0;
            let containerEnd = containerStart;
            let inTag = false;
            
            for ( let i = containerStart; i < tempHtml.length; i++ ) {
                const char = tempHtml.substr( i, 1 );
                
                if ( char === "<" ) {
                    inTag = true;
                    // Check if it's a closing div tag
                    if ( tempHtml.substr( i, 6 ) === "</div>" ) {
                        depth--;
                        if ( depth === 0 ) {
                            containerEnd = i + 6;
                            // console.log( "SimplifiedPaytableManager.removeWildSection : Found closing div at index " + containerEnd );
                            break;
                        }
                        i += 5; // Skip past "</div>"
                        continue;
                    }
                    // Check if it's an opening div tag
                    if ( tempHtml.substr( i, 4 ) === "<div" ) {
                        depth++;
                    }
                } else if ( char === ">" && inTag ) {
                    inTag = false;
                }
            }

            // Find the following <hr> tag (skip whitespace)
            let hrStart = containerEnd;
            while ( hrStart < tempHtml.length && /\s/.test( tempHtml.substr( hrStart, 1 ) ) ) {
                hrStart++;
            }
            
            let hrEnd = hrStart;
            if ( hrStart < tempHtml.length && tempHtml.substr( hrStart, 4 ) === "<hr>" ) {
                hrEnd = hrStart + 4;
                // console.log( "SimplifiedPaytableManager.removeWildSection : Found <hr> tag at index " + hrStart );
            } else if ( hrStart < tempHtml.length && tempHtml.substr( hrStart, 5 ) === "<hr " ) {
                const hrTagEnd = tempHtml.indexOf( ">", hrStart );
                if ( hrTagEnd >= 0 ) {
                    hrEnd = hrTagEnd + 1;
                    // console.log( "SimplifiedPaytableManager.removeWildSection : Found <hr> tag (with attributes) at index " + hrStart );
                }
            } else {
                // No hr tag found, just remove the container
                hrEnd = containerEnd;
                // console.log( "SimplifiedPaytableManager.removeWildSection : No <hr> tag found, removing only container" );
            }

            // Remove the section
            const result = tempHtml.substr( 0, containerStart ) + tempHtml.substr( hrEnd );
            // console.log( "SimplifiedPaytableManager.removeWildSection : Removal complete. Original length = " + tempHtml.length + ", new length = " + result.length );
            return result;
        }

        /**
         * Either include or remove a conditional section. Either way, removes the tag that delineated the section.
         * @param html The source text to perform the replacement on
         * @param sectionTag The start and end tags to look for
         * @param isVisible TRUE if the section is to remain, FALSE to remove the entire section.
         */
        private processConditionalSection( html: string, sectionTag: string, isVisible: boolean ): string {

            let tempHtml = String( html );

            let startTag = "<!-- " + sectionTag + " -->";
            let endTag = "<!-- /" + sectionTag + " -->";

            if ( isVisible ) {
                tempHtml = this.stringReplace( tempHtml, startTag, "" );
                tempHtml = this.stringReplace( tempHtml, endTag, "" );
            } else {
                let startPos = tempHtml.indexOf( startTag );
                while ( startPos >= 0 ) {
                    let endPos = tempHtml.indexOf( endTag, startPos );
                    if ( endPos < 0 ) {
                        throw new Error( "SimplifiedPaytableManager.processConditionalSection: section tag '" +
                            sectionTag + "' has a beginning but no ending." );
                    }

                    tempHtml = tempHtml.substr( 0, startPos ) + tempHtml.substr( endPos + endTag.length );

                    startPos = tempHtml.indexOf( startTag );
                }
            }

            return tempHtml;
        }

        private generatePaytableHtml(): string {
            if ( this._config === undefined ) {
                return undefined;
            }
            if ( !AssetManager.isAssetSetLoaded( this._config.assetSet ) ) {
                return undefined;
            }

            let coinSize = DataManager.getValue<number>( Zen.Slots.BetData.COIN_SIZE );
            let numCoins = DataManager.getValue<number>( Zen.Slots.BetData.NUM_COINS );
            let lineBetSize = ( coinSize * numCoins );
            let betSize = DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );

            if ( this._baseHtml === undefined ) {
                return undefined;
            }
            let html = String( this._baseHtml );

            let safeArea: Padding = Zen.DataManager.getValue<Padding>( Zen.ViewportData.SAFE_AREA );
            let spacing: number;

            spacing = ( safeArea?.top ?? 0 );
            spacing += this._config.additionalPaddingTop;
            html = this.stringReplace( html, "{{Padding_Top}}", String( spacing ) );

            spacing = Math.max( safeArea?.bottom ?? 0, this._config.bottomMinimumSpacing );
            spacing += this._config.additionalPaddingBottom;
            html = this.stringReplace( html, "{{Padding_Bottom}}", String( spacing ) );

            // Check if ante bet is on - use stored value
            const hasAnteBet = this._hasAnteBet;
            // const anteBetMultiplier = 1.5;
            const anteBetMultiplier=5;
            // console.log( "SimplifiedPaytableManager.generatePaytableHtml : HAS_ANTE_BET = " + hasAnteBet + " (stored: " + this._hasAnteBet + "), multiplier = " + anteBetMultiplier );

            if ( this._config.progressiveSeeds ) {
                for ( let seed of this._config.progressiveSeeds ) {
                    let seedValue = (
                        Zen.DataManager.getValue<number>( Zen.Slots.RegulatoryData.PROGRESSIVE_SEED_VALUES, seed.progressiveId ) ?? 
                        seed.defaultSeedValue
                    );

                    const originalValue = seedValue;
                    // Divide by 1.5 when ante bet is on
                    if ( hasAnteBet ) {
                        seedValue = seedValue / anteBetMultiplier;
                        // console.log( "SimplifiedPaytableManager.generatePaytableHtml : Progressive seed " + seed.progressiveId + " : " + originalValue + " -> " + seedValue + " (divided by " + anteBetMultiplier + ")" );
                    } else {
                        // console.log( "SimplifiedPaytableManager.generatePaytableHtml : Progressive seed " + seed.progressiveId + " : " + originalValue + " (no change, ante bet is OFF)" );
                    }

                    html = this.stringReplace(
                        html,
                        "{{Seed." + String( seed.progressiveId ) + "}}",
                        CurrencyManager.formatCurrency( seedValue ) );
                }
            }

            if ( this._config.payouts ) {
                for ( let symId of Object.keys( this._config.payouts ) ) {
                    let payoutData = this._config.payouts[symId];

                    for ( let matchId of Object.keys( payoutData ) ) {
                        let matchData = payoutData[matchId];

                        let value: number = 0;
                        if ( matchData.line !== undefined ) {
                            value = Number( matchData.line ) * lineBetSize;
                        } else if ( matchData.bet !== undefined ) {
                            value = Number( matchData.bet ) * betSize;
                        } else if ( matchData.fixed !== undefined ) {
                            value = Number( matchData.fixed );
                        }

                        const originalValue = value;
                        // Divide by 1.5 when ante bet is on
                        if ( hasAnteBet ) {
                            value = value / anteBetMultiplier;
                            // console.log( "SimplifiedPaytableManager.generatePaytableHtml : Payout " + symId + "." + matchId + " : " + originalValue + " -> " + value + " (divided by " + anteBetMultiplier + ")" );
                        } else {
                            // console.log( "SimplifiedPaytableManager.generatePaytableHtml : Payout " + symId + "." + matchId + " : " + originalValue + " (no change, ante bet is OFF)" );
                        }

                        html = this.stringReplace(
                            html,
                            "{{" + symId + "." + matchId + "}}",
                            CurrencyManager.formatCurrency( value ) );
                    }
                }
            }

            return html;
        }
    }

    SimplifiedPaytableManager.initialize();
}