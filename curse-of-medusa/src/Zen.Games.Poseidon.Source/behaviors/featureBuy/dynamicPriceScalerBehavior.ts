module Game {
    /**
     * Dynamically scales price text based on the number of digits to maintain consistent visual appearance
     */
    export class DynamicPriceScalerBehavior extends Zen.BaseBehavior {

        protected _config: DynamicPriceScalerBehaviorConfig;
        private _textComponent: Zen.ITextComponent;
        private _lastTextLength: number = 0;

        public constructor(config: DynamicPriceScalerBehaviorConfig) {
            super(config);
        }

        public initialize(owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any): void {
            super.initialize(owner, components, behaviors, other);

            this._textComponent = owner as Zen.ITextComponent;

            if (!this._textComponent) {
                throw new Error("DynamicPriceScalerBehavior can only be attached to text components");
            }

            if (Zen.Utilities.exists(this._config.messages) && this._config.messages.length > 0) {
                this.subscribeAll(this._config.messages, this.onTextUpdate.bind(this));
            }

            // Force initial scale update
            setTimeout(() => {
                const currentText = this._textComponent.text || "";
                this.updateScale(currentText);
                this._lastText = currentText;
            }, 100);
        }


        private _lastText: string = "";

        public update(dt: number): void {
            super.update(dt);

            const currentText = this._textComponent.text || "";
            if (currentText !== this._lastText) {
                this.updateScale(currentText);
                this._lastText = currentText;
            }
        }

        private onTextUpdate(message: Zen.IMessage): void {
            setTimeout(() => {
                const currentText = this._textComponent.text || "";
                this.updateScale(currentText);
                this._lastText = currentText;
            }, 10);
        }



        private updateScale(text: string): void {
            const charCount = text.replace(/\s/g, '').length;
            let scaleX = this._config.defaultScale;
            let scaleY = this._config.defaultScale;

            for (const tier of this._config.scaleTiers) {
                if (charCount >= tier.minDigits && charCount <= tier.maxDigits) {
                    scaleX = tier.scaleX !== undefined ? tier.scaleX : (tier.scale || this._config.defaultScale);
                    scaleY = tier.scaleY !== undefined ? tier.scaleY : (tier.scale || this._config.defaultScale);
                    break;
                }
            }

            if (this._textComponent.displayObject && this._textComponent.displayObject.transform) {
                this._textComponent.displayObject.transform.scale.setValues(scaleX, scaleY, 1);
            }
        }



        private getDigitCount(text: string): number {
            // Remove decimal points, currency symbols, and spaces, then count digits
            const digits = text.replace(/[^\d]/g, '');
            return digits.length;
        }


        public clone(): Zen.IBehavior {
            return new DynamicPriceScalerBehavior(this._config as DynamicPriceScalerBehaviorConfig);
        }
    }
}
