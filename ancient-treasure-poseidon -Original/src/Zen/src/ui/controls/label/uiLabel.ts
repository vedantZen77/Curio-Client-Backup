/// <reference path="../uiControl.ts" />

module Zen {

    /**
     * A UI Label control.
     */
    export class UILabel extends UIControl {

        /**
         * The base of message codes priority-posted when the UI label's text is changed.  The UI label's name is added to the end.
         */
        public static readonly MESSAGE_TEXTCHANGED = "UILabel:textChanged:";

        private _textComponent: ISystemTextComponent;
        private _uiLabelConfig: UILabelConfig;
        private _format: UITextFormat;
        private _text: string;
        private _currentInterpolatedValue: number;
        private _dynamicHitArea: boolean;
        private _notifyOnTextChanges: boolean;
        private _notifyDuringTweens: boolean;
        private _textChangedMessage: string;
        private _activeTweens: Tween[];

        /**
         * The id of the localized string key.
         */
        public stringId: string;

        /**
         * Constructs a new instance of a UI Label control.
         * @param config
         */
        public constructor( config: UILabelConfig ) {
            super( config );

            this._uiLabelConfig = config as UILabelConfig;
            this._format = config.format;
            this._activeTweens = [];

            let textConfig = new SystemTextComponentConfig();
            textConfig.text = this._uiLabelConfig.text;
            textConfig.font = this._uiLabelConfig.font;
            textConfig.fill = this._uiLabelConfig.fill;
            textConfig.style = this._uiLabelConfig.style;
            textConfig.wordWrapWidth = this._uiLabelConfig.wordWrapWidth;
            textConfig.deviceOverrides = this._config.deviceOverrides;

            this._textComponent = new SystemTextComponent( textConfig );
            this.addComponent( this._textComponent );

            this.text = config.text;

            this._dynamicHitArea = this._uiLabelConfig.dynamicHitArea;

            this._notifyOnTextChanges = this._uiLabelConfig.notifyOnTextChanges;
            if ( this._notifyOnTextChanges ) {
                this._textChangedMessage = UILabel.MESSAGE_TEXTCHANGED + this.name;
            }
            this._notifyDuringTweens = this._uiLabelConfig.notifyDuringTweens;
        }

        /**
         * Cleanup
         */
        public destroy(): void {
            this._textComponent = undefined;
            super.destroy();
        }

        /**
         * Performs initialization and component linking operations.
         * @param components The dictionary of components to link against.
         * @param behaviors The dictionary of behaviors to link against.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );
            this._textComponent.initialize( components, behaviors );
        }

        /**
         * Creates and returns a clone of this component.
         */
        public clone(): UILabel {
            let clone = new UILabel( this._uiLabelConfig );
            clone.text = this._text;
            return clone;
        }

        /**
         * Returns the text value of this label.
         */
        public get text(): any {
            return this._text;
        }

        /**
         * Sets the text value for this label, which will be auto-formatted.
         */
        public set text( value: any ) {
            if ( this._format !== UITextFormat.NONE ) {
                if ( isNaN( parseFloat( value ) ) ) {
                    throw new Error( "Text values with a format other than none must be a number. (text=" + value + ")" );
                }
            }

            this._text = value;

            switch ( this._format ) {
                case UITextFormat.CURRENCY:
                    this._textComponent.text = CurrencyManager.formatCurrency( parseFloat( this._text ) );
                    break;
                case UITextFormat.COINS:
                    this._textComponent.text = CurrencyManager.formatCoins( parseFloat( this._text ) );
                    break;
                default:
                    this._textComponent.text = this._text;
                    break;
            }

            this.onTextChanged();

            this.invalidate();
        }

        /**
         * Returns the formatted text of this label.
         */
        public get formattedText(): string {
            switch ( this._format ) {
                case UITextFormat.CURRENCY:
                    return CurrencyManager.formatCurrency( parseFloat( this._text ) );
                case UITextFormat.COINS:
                    return CurrencyManager.formatCoins( parseFloat( this._text ) );
                default:
                    return this._text;
            }
        }

        /**
         * Sets the text fill color.
         */
        public set fill( value: string ) {
            this._textComponent.style.fill = value;
            this._textComponent.fill = value;
        }

        /**
         * Returns the text fill color.
         */
        public get fill(): string {
            return this._textComponent.style.fill;
        }

        /**
         * Invoked after the game object is loaded and one frame before the update cycle begins.
         */
        public preupdate(): void {
            if ( !this._isLoaded ) {
                this._isPreupdatePending = true;
                return;
            }

            super.preupdate();
            this.invalidate();
        }

        /**
         * Routine to layout this control. Gets called when this control is dirty.
         */
        public layout(): void {
            super.layout();

            let textDisplayObject = this._textComponent.displayObject;

            if ( Utilities.exists( this._uiLabelConfig.fitToSize ) && this._uiLabelConfig.fitToSize ) {

                textDisplayObject.transform.scale.x = 1;
                textDisplayObject.transform.scale.y = 1;

                let ratioX = this.size.x / textDisplayObject.width;
                let ratioY = this.size.y / textDisplayObject.height;
                let ratio = Math.min( ratioX, ratioY );

                if ( ratio < 1 ) {
                    textDisplayObject.transform.scale.x = ratio;
                    textDisplayObject.transform.scale.y = ratio;
                }

            } else {

                this.size.width = textDisplayObject.width;
                this.size.height = textDisplayObject.height;
            }

            switch ( this._uiLabelConfig.hAlign ) {
                case HorizontalAlignment.CENTER:
                    let marginOffset = ( ( this.size.x - this.margin.right ) / 2 ) + this.margin.left;
                    textDisplayObject.transform.position.x = marginOffset - ( textDisplayObject.width / 2 );
                    break;
                case HorizontalAlignment.RIGHT:
                    textDisplayObject.transform.position.x = this.size.x - this.margin.right - textDisplayObject.width;
                    break;
                default:
                    textDisplayObject.transform.position.x = this.margin.left;
                    break;
            }

            switch ( this._uiLabelConfig.vAlign ) {
                case VerticalAlignment.MIDDLE:
                    let marginOffset = ( ( this.size.y - this.margin.bottom ) / 2 ) + this.margin.top;
                    textDisplayObject.transform.position.y = marginOffset - ( textDisplayObject.height / 2 );
                    break;
                case VerticalAlignment.BOTTOM:
                    textDisplayObject.transform.position.y = this.size.y - this.margin.bottom - textDisplayObject.height;
                    break;
                default:
                    textDisplayObject.transform.position.y = this.margin.top;
                    break;
            }

            this.transform.position.x = Math.floor( this.transform.position.x );
            this.transform.position.y = Math.floor( this.transform.position.y );

            if ( Utilities.exists( this._hitAreaObject ) && this._dynamicHitArea ) {

                let hitArea = new RectangleHitArea(
                    new Vector3( 0, 0, 0 ),
                    new Vector3( textDisplayObject.width, textDisplayObject.height, 0 ) );

                this._hitAreaObject.hitArea = hitArea;

                this._hitAreaObject.transform.position.x = textDisplayObject.transform.position.x;
                this._hitAreaObject.transform.position.y = textDisplayObject.transform.position.y;
            }
        }

        /**
         * Interpolates the text value over time.
         * @param value The new value to tween to.
         * @param time The time the tween should take in seconds.
         * @param delay The delay before the tween should start in seconds.
         */
        public interpolateText( value: number, time: number = 0, delay: number = 0 ): void {
            this._currentInterpolatedValue = parseFloat( this._text );

            if ( this._currentInterpolatedValue !== value ) {

                // Temporary hack. Ideally, tweens should accept 0 and immediately complete. This way we can leverage
                // the delay property (or others), even if the time value is 0.
                if ( ( time <= 0 ) && ( delay > 0 ) ) {
                    time = 0.001;
                }

                if ( ( time <= 0 ) && ( delay <= 0 ) ) {
                    this.text = value.toString();
                    this.onTextChanged();
                } else {
                    this._activeTweens.push( Tween.to( this, time, { _currentInterpolatedValue: value }, { delay } )
                        .onUpdate( () => {

                            // When configured, prevent text changed events while the value is tweening
                            let savedNotify = this._notifyOnTextChanges;
                            if ( !this._notifyDuringTweens ) {
                                this._notifyOnTextChanges = false;
                            }
                            this.text = this._currentInterpolatedValue.toString();
                            this._notifyOnTextChanges = savedNotify;
                        } )
                        .onComplete( () => {
                            this.text = value.toString();
                            this.onTextChanged();
                        } ) );
                }
            }
        }

        /**
         * Skips all active tweens on the UI label.
         */
        public skipInterpolations(): void {
            for ( const tween of this._activeTweens ) {
                tween.seek( 0 );
                tween.destroy();
            }
            this._activeTweens.length = 0;
        }

        /**
         * Creates a hit area on this UIControl.
         */
        protected createHitArea(): void {

            if ( !this._dynamicHitArea ) {
                super.createHitArea();
            } else {

                // Create a hit area if one isn't present.
                if ( !Zen.Utilities.exists( this._hitAreaObject ) ) {
                    this._hitAreaObject = RenderManager.getRenderer().getContainer();
                    this._hitAreaObject.name = this.name + "_hit";
                    this._container.addChildAt( this._hitAreaObject, 0 );
                }

                let hitArea: IHitArea;
                let textDisplayObject = this._textComponent.displayObject;

                hitArea = new RectangleHitArea(
                    new Vector3( 0, 0, 0 ),
                    new Vector3( textDisplayObject.width, textDisplayObject.height, 0 ) );

                this._hitAreaObject.hitArea = hitArea;
                this._hitAreaObject.transform.position.x = textDisplayObject.transform.position.x;
                this._hitAreaObject.transform.position.y = textDisplayObject.transform.position.y;
            }
        }

        /**
         * Determines whether a message should be posted, and if so posts a text changed message with the new text as the payload.
         */
        protected onTextChanged(): void {
            if ( !this._notifyOnTextChanges ) {
                return;
            }
            Message.postPriority( this._textChangedMessage, {
                text: this._text
            } );
        }
    }
}
