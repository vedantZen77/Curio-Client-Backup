module Zen {
    /**
     * Fit a display component to text area size behavior
     * This behavior will fit a display component size to fit a uiLabel text's component size
     * that triggered the behavior.
     */
    export class FitDisplayComponentToTextSizeBehavior extends Zen.BaseBehavior {

        /**
         * Casted config
         */
        protected _config: FitDisplayComponentToTextSizeBehaviorConfig;

        /**
         *  Target text component to fit display component
         */
        protected _targetTextComponent: ISystemTextComponent;

        /**
         * The display component that will change size to match target text area size
         */
        protected _displayComponent: IComponent;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: FitDisplayComponentToTextSizeBehaviorConfig ) {
            super( config );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._targetTextComponent = undefined;
            this._displayComponent = undefined;
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {

            const label: UILabel = this.owningGameObject.getParent().getObject( this._config.targetUILabelName ) as UILabel;

            if ( label === undefined ) {
                throw new Error(
                    `MatchSizeOnMessageBehavior unable to find target object (${this._config.targetUILabelName}) in parent` +
                    ` ${this.owningGameObject.getParent().name}.` );
            }

            for ( const component of label.components ) {
                if ( component instanceof SystemTextComponent ) {
                    this._targetTextComponent = component as ISystemTextComponent;
                    break;
                }
            }

            this._displayComponent = ( this.owningGameObject as UIControl ).display.getComponentByName( this._config.displayComponentName );

            if ( this._displayComponent === undefined ) {
                throw new Error(
                    `MatchSizeOnMessageBehavior unable to find target component (${this._config.displayComponentName}) in` +
                    ` ${this.owningGameObject.name}.` );
            }
        }

        /**
         * Performs update routines on this behavior.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public update( dt: number ): void {

            if ( this._targetTextComponent !== undefined &&
                this._displayComponent !== undefined ) {

                let targetTextDisplayObject = this._targetTextComponent.displayObject;
                let displayComponentDisplayObject = this._displayComponent.displayObject;

                const posXPadding = targetTextDisplayObject.transform.position.x - this._config.paddingX / 2;
                const posYPadding = targetTextDisplayObject.transform.position.y - this._config.paddingY / 2;

                if ( targetTextDisplayObject.width !== displayComponentDisplayObject.width ||
                    targetTextDisplayObject.height !== displayComponentDisplayObject.height ||
                    posXPadding !== displayComponentDisplayObject.transform.position.x ||
                    posYPadding !== displayComponentDisplayObject.transform.position.y ) {

                    displayComponentDisplayObject.width = targetTextDisplayObject.width + this._config.paddingX;
                    displayComponentDisplayObject.height = targetTextDisplayObject.height + this._config.paddingY;

                    displayComponentDisplayObject.transform.position.x = posXPadding;
                    displayComponentDisplayObject.transform.position.y = posYPadding;
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new FitDisplayComponentToTextSizeBehavior( this._config as FitDisplayComponentToTextSizeBehaviorConfig );
        }
    }
}