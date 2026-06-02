module Zen.Console {

    declare const PIXI: any;

    export class KeyboardFocusHaloBehaviorConfig extends Zen.BaseBehaviorConfig {
        public focusOnMessages: string[] = [];
        public focusOffMessages: string[] = [];
        public lineColor: number = 0xffff66;
        public fillColor: number = 0xffffff;
        public fillAlpha: number = 0.25;
        public haloAlpha: number = 0.85;
        public padding: number = 20;
        public cornerRadiusRatio: number = 0.25;
        public tweenDuration: number = 0.18;

        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.focusOnMessages = jsonConfiguration.focusOnMessages || [];
            this.focusOffMessages = jsonConfiguration.focusOffMessages || [];
            this.lineColor = KeyboardFocusHaloBehaviorConfig.parseColor( jsonConfiguration.lineColor, 0xffff66 );
            this.fillColor = KeyboardFocusHaloBehaviorConfig.parseColor( jsonConfiguration.fillColor, 0xffffff );
            this.fillAlpha = KeyboardFocusHaloBehaviorConfig.parseNumber( jsonConfiguration.fillAlpha, 0.25 );
            this.haloAlpha = KeyboardFocusHaloBehaviorConfig.parseNumber( jsonConfiguration.haloAlpha, 0.85 );
            this.padding = KeyboardFocusHaloBehaviorConfig.parseNumber( jsonConfiguration.padding, 20 );
            this.cornerRadiusRatio = KeyboardFocusHaloBehaviorConfig.parseNumber( jsonConfiguration.cornerRadiusRatio, 0.25 );
            this.tweenDuration = KeyboardFocusHaloBehaviorConfig.parseNumber( jsonConfiguration.tweenDuration, 0.18 );
        }

        private static parseColor( value: any, fallback: number ): number {
            if ( typeof value === "number" ) {
                return value;
            }
            if ( typeof value === "string" ) {
                const sanitized = value.trim();
                if ( sanitized.length > 1 && sanitized[0] === "#" ) {
                    const parsed = parseInt( sanitized.substring( 1 ), 16 );
                    return isNaN( parsed ) ? fallback : parsed;
                }
                if ( sanitized.length > 2 && sanitized.substring( 0, 2 ).toLowerCase() === "0x" ) {
                    const parsed = parseInt( sanitized.substring( 2 ), 16 );
                    return isNaN( parsed ) ? fallback : parsed;
                }
                const parsed = parseInt( sanitized, 10 );
                return isNaN( parsed ) ? fallback : parsed;
            }
            return fallback;
        }

        private static parseNumber( value: any, fallback: number ): number {
            if ( typeof value === "number" && !isNaN( value ) ) {
                return value;
            }
            return fallback;
        }
    }

    /**
     * Draws and animates a PIXI.Graphics halo on the owning game object in response to keyboard focus messages.
     */
    export class KeyboardFocusHaloBehavior extends Zen.BaseBehavior {

        protected _config: KeyboardFocusHaloBehaviorConfig;
        private _haloGraphic: any;
        private _tween?: Zen.Tween;

        public constructor( config: KeyboardFocusHaloBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        public destroy(): void {
            this.clearHalo();
            super.destroy();
        }

        public preupdate(): void {
            super.preupdate();
            if ( this._config.focusOnMessages?.length ) {
                this.subscribeAll( this._config.focusOnMessages, this.onFocusOn.bind( this ) );
            }
            if ( this._config.focusOffMessages?.length ) {
                this.subscribeAll( this._config.focusOffMessages, this.onFocusOff.bind( this ) );
            }
        }

        private onFocusOn(): boolean {
            if ( typeof PIXI === "undefined" ) {
                return false;
            }

            const container = this.getContainer();
            if ( !this.tryEnsureHalo( container ) ) {
                return false;
            }

            this.drawHalo( container );

            this._haloGraphic.visible = true;
            this.startTween( this._config.haloAlpha );
            this.raiseHalo( container );
            return true;
        }

        private onFocusOff(): boolean {
            if ( !this._haloGraphic ) {
                return false;
            }

            this.startTween( 0, true );
            return true;
        }

        private tryEnsureHalo( container: any ): boolean {
            if ( this._haloGraphic ) {
                return true;
            }

            if ( typeof PIXI === "undefined" || !PIXI.Graphics || !this.isDisplayContainer( container ) ) {
                return false;
            }

            this._haloGraphic = new PIXI.Graphics();
            this._haloGraphic.alpha = 0;
            this._haloGraphic.visible = false;
            this._haloGraphic.interactive = false;
            this._haloGraphic.eventMode = "none";

            container.addChild( this._haloGraphic );
            return true;
        }

        private drawHalo( container: any ): void {
            if ( !this._haloGraphic ) {
                return;
            }

            const fallbackWidth = container?.width ?? 0;
            const fallbackHeight = container?.height ?? 0;
            const fallbackBounds = {
                x: -fallbackWidth / 2,
                y: -fallbackHeight / 2,
                width: fallbackWidth,
                height: fallbackHeight
            };
            const bounds = container.getLocalBounds?.() ?? fallbackBounds;
            const padding = this._config.padding ?? 0;
            const x = ( bounds?.x ?? 0 ) - padding;
            const y = ( bounds?.y ?? 0 ) - padding;
            const width = ( bounds?.width ?? 0 ) + padding * 2;
            const height = ( bounds?.height ?? 0 ) + padding * 2;
            const radius = Math.min( width, height ) * ( this._config.cornerRadiusRatio ?? 0.25 );

            this._haloGraphic.clear();
            this._haloGraphic.lineStyle( 4, this._config.lineColor, 1 );
            this._haloGraphic.beginFill( this._config.fillColor, this._config.fillAlpha );
            this._haloGraphic.drawRoundedRect( x, y, width, height, radius );
            this._haloGraphic.endFill();
        }

        private startTween( targetAlpha: number, hideOnComplete: boolean = false ): void {
            if ( !this._haloGraphic ) {
                return;
            }

            if ( this._tween ) {
                this._tween.destroy();
                this._tween = undefined;
            }

            this._tween = Zen.Tween.to(
                this._haloGraphic,
                this._config.tweenDuration ?? 0.15,
                { alpha: targetAlpha },
                {
                    ease: hideOnComplete ? Zen.Interpolate.easeIn : Zen.Interpolate.easeOut,
                    onComplete: () => {
                        if ( hideOnComplete && this._haloGraphic ) {
                            this._haloGraphic.visible = false;
                        }
                    }
                }
            );
        }

        private raiseHalo( container: any ): void {
            if ( !this._haloGraphic || !this.isDisplayContainer( container ) || !container.setChildIndex ) {
                return;
            }
            try {
                container.setChildIndex( this._haloGraphic, container.children.length - 1 );
            } catch {
                // ignore
            }
        }

        private clearHalo(): void {
            if ( this._tween ) {
                this._tween.destroy();
                this._tween = undefined;
            }

            if ( this._haloGraphic && this._haloGraphic.parent ) {
                this._haloGraphic.parent.removeChild( this._haloGraphic );
            }
            this._haloGraphic = undefined;
        }

        private getContainer(): any {
            const owner = this.owningGameObject as any;
            const candidates = [
                owner?.container,
                owner?.content,
                owner?.displayObject
            ];

            for ( const candidate of candidates ) {
                if ( this.isDisplayContainer( candidate ) ) {
                    return candidate;
                }
            }

            return undefined;
        }

        private isDisplayContainer( container: any ): boolean {
            if ( typeof PIXI !== "undefined" && PIXI.Container ) {
                return container instanceof PIXI.Container;
            }
            return Boolean( container && typeof container.addChild === "function" && Array.isArray( container.children ) );
        }

        public clone(): Zen.IBehavior {
            return new KeyboardFocusHaloBehavior( this._config );
        }
    }

    // Registration left commented, as in 5 Lions reference.
    // Zen.BehaviorManager.registerFactory(
    //     new Zen.BehaviorFactory( KeyboardFocusHaloBehaviorConfig, KeyboardFocusHaloBehavior, "keyboardFocusHalo" )
    // );
}


