module Zen.Console {

    /**
     * Updates the spin button position. 
     */
    export class UpdateSpinButtonPanelConfigurationBehavior extends TriggerOnMessageBehavior {

        private _spinButtonName: string = "";
        private _uiPanelConfigurations: UIPanelConfigurationInfo[] = [];

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: UpdateSpinButtonPanelConfigurationBehaviorConfig ) {
            super( config );

            this._spinButtonName = config.spinButtonName;
            this._uiPanelConfigurations = config.uiPanelConfigurations;
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            // Get control
            const uiControl: UIControl = this.owningGameObject as UIControl;
            const spinButton: UIControl = uiControl.getObject( this._spinButtonName ) as UIControl;
            const index: number = userData.index;

            spinButton.transform.position.setValues( userData.position.x, userData.position.y, 0 );

            const currentConfig: UIPanelConfigurationInfo = this._uiPanelConfigurations[index];

            if ( Utilities.exists( currentConfig ) ) {
                for ( let info of currentConfig.config ) {

                    let control: UIControl = uiControl.getObject( info.name ) as UIControl;

                    if ( control === undefined ) {
                        continue;
                    }

                    if ( info.centerHorizontal ) {
                        control.transform.position.x = uiControl.size.width / 2;
                    } else {
                        control.transform.position.x = spinButton.transform.position.x + info.offset.x;
                    }

                    if ( info.centerVertical ) {
                        control.transform.position.y = uiControl.size.height / 2;
                    } else {
                        control.transform.position.y = spinButton.transform.position.y + info.offset.y;
                    }

                    control.transform.position.y = spinButton.transform.position.y + info.offset.y;

                    for ( let componentName of info.displayComponentNames ) {

                        let component: IComponent = control.getDisplayComponent( componentName );

                        if ( Utilities.exists( component ) ) {
                            let displayObject = component.displayObject;
                            if ( info.rotation ) {
                                displayObject.transform.rotation.z = info.rotation;
                            }

                            if ( info.mirrorHorizontal ) {
                                displayObject.transform.scale.x = -1;
                            } else {
                                displayObject.transform.scale.x = 1;
                            }

                            if ( info.mirrorVertical ) {
                                displayObject.transform.scale.y = -1;
                            } else {
                                displayObject.transform.scale.y = 1;
                            }
                        }
                    }
                }

                for ( let message of currentConfig.postMessages ) {
                    Message.postPriority( message );
                }

                // Component overrides.
                for ( let component of currentConfig.components ) {
                    let currentComponent = uiControl.getComponentByName( component.name ) as BaseComponent;
                    if ( currentComponent !== undefined ) {
                        currentComponent.transform.position.copyFrom( component.position );
                    }
                }
            }

        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new UpdateSpinButtonPanelConfigurationBehavior( this._config as UpdateSpinButtonPanelConfigurationBehaviorConfig );
        }
    }
}