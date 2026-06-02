module Zen.Console {

    /**
     * Represents the configuration for an instance of the UpdateSpinButtonPanelConfigurationBehavior class.
     */
    export class UpdateSpinButtonPanelConfigurationBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * The spin button name
         */
        public spinButtonName: string = "";

        /**
         * Array of spin button panel configuration info
         */
        public uiPanelConfigurations: UIPanelConfigurationInfo[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.spinButtonName ) ) {
                this.spinButtonName = jsonConfiguration.spinButtonName;
            } else {
                throw new Error( "UpdateSpinButtonPanelConfigurationBehavior requires 'spinButtonName'" );
            }

            if ( Utilities.exists( jsonConfiguration.panelConfigurations ) ) {
                for ( let index of jsonConfiguration.panelConfigurations ) {

                    let panelConfig: UIPanelConfigurationInfo = new UIPanelConfigurationInfo();

                    if ( Utilities.exists( index.postMessages ) ) {
                        panelConfig.postMessages = index.postMessages;
                    }

                    if ( Utilities.exists( index.config ) ) {
                        for ( let buttonConfig of index.config ) {

                            let info: UISpinButtonPanelConfigurationInfo = new UISpinButtonPanelConfigurationInfo();

                            if ( Utilities.exists( buttonConfig.name ) ) {
                                info.name = buttonConfig.name;
                            }

                            if ( Utilities.exists( buttonConfig.offset ) ) {
                                info.offset = buttonConfig.offset;
                            }

                            if ( Utilities.exists( buttonConfig.centerHorizontal ) ) {
                                info.centerHorizontal = buttonConfig.centerHorizontal;
                            }

                            if ( Utilities.exists( buttonConfig.centerVertical ) ) {
                                info.centerVertical = buttonConfig.centerVertical;
                            }

                            if ( Utilities.exists( buttonConfig.mirrorHorizontal ) ) {
                                info.mirrorHorizontal = buttonConfig.mirrorHorizontal;
                            }

                            if ( Utilities.exists( buttonConfig.mirrorVertical ) ) {
                                info.mirrorVertical = buttonConfig.mirrorVertical;
                            }

                            if ( Utilities.exists( buttonConfig.displayComponentNames ) ) {
                                for ( let componentName of buttonConfig.displayComponentNames ) {
                                    info.displayComponentNames.push( componentName );
                                }
                            }

                            if ( Utilities.exists( buttonConfig.rotation ) ) {
                                info.rotation = ( Math.PI / 180 ) * buttonConfig.rotation;
                            }

                            if ( Utilities.exists( buttonConfig.rotation ) ) {
                                info.rotation = ( Math.PI / 180 ) * buttonConfig.rotation;
                            }

                            if ( Utilities.exists( buttonConfig.postMessages ) ) {
                                info.postMessages = buttonConfig.postMessages;
                            }

                            if ( Utilities.exists( buttonConfig.isVisible ) ) {
                                info.isVisible = Boolean( buttonConfig.isVisible );
                            }

                            panelConfig.config.push( info );
                        }

                        // Component config overrides.
                        if ( Utilities.exists( index.components ) ) {
                            for ( let component of index.components ) {
                                let componentConfig = new UIComponentConfigurationInfo();
                                if ( Utilities.exists( component.name ) ) {
                                    componentConfig.name = String( component.name );
                                } else {
                                    throw new MissingConfigFieldError( component, undefined, "name" );
                                }

                                if ( Utilities.exists( component.position ) ) {
                                    componentConfig.position = Vector3.fromJson( component.position );
                                } else {
                                    throw new MissingConfigFieldError( component, undefined, "position" );
                                }

                                panelConfig.components.push( componentConfig );
                            }
                        }
                    }

                    this.uiPanelConfigurations.push( panelConfig );
                }
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( UpdateSpinButtonPanelConfigurationBehaviorConfig, UpdateSpinButtonPanelConfigurationBehavior,
            "updateSpinButtonPanelConfiguration" ) );
}