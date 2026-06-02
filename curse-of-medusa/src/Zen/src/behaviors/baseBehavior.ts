/// <reference path="../../interfaces/core/IGameObject.ts" />
/// <reference path="../../interfaces/components/IComponent.ts" />
/// <reference path="../math/transform.ts" />
/// <reference path="../utils/diagnostics.ts" />
/// <reference path="../core/baseSubscribable.ts" />

module Zen {

    /**
     * Base behavior.
     */
    export abstract class BaseBehavior extends BaseSubscribable implements IBehavior {

        /**
         * Reference to the object's configuration object.
         */
        protected _config: IBehaviorConfig;

        /**
         * The name of this behavior.
         */
        public name: string;

        /**
         * Indicates whether this behavior is currently active. Inactive behaviors do not update.
         */
        public isActive: boolean;

        /**
         * The entity this behavior has been added to.
         */
        public owner: IGameEntity;

        /**
         * Constructs a behavior.
         * @param config The configuration for this behavior.
         */
        public constructor( config: IBehaviorConfig ) {
            super();

            this.name = config.name;
            this._config = config;
            this.isActive = true;

            if ( config.isActive !== undefined ) {
                this.isActive = config.isActive;
            }
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            this.owner = owner;

            // Only register this behavior to listen for device overrides if it has the proper configuration
            if ( this._config.deviceOverrides !== undefined && this._config.deviceOverrides.mobile !== undefined ) {
                if ( this._config.deviceOverrides.mobile.landscape !== undefined ||
                    this._config.deviceOverrides.mobile.portrait !== undefined ) {
                    this.owner.registerListener( SignalType.HANDLE_DEVICE_OVERRIDE, this, this.handleDeviceOverride.bind( this ) );
                }
            }
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
        }

        /**
         * Performs update routines on this behavior.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public update( dt: number ): void {
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            // Only unregister this behavior's listener if it has the proper configuration
            if ( this.owner !== undefined ) {
                this.owner.unregisterListener( SignalType.HANDLE_DEVICE_OVERRIDE, this );
                this.owner = undefined;
            }

            this._config = undefined;
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public abstract clone(): IBehavior;

        /**
         * Gets the game object that this behavior is attached to, automatically digging the extra step
         * up the tree if this is attached to a component, instead returning the owning component's object.
         */
        public get owningGameObject(): IGameObject {
            if ( this.owner instanceof BaseComponent ) {
                return this.owner.gameObject;
            } else {
                return this.owner as IGameObject;
            }
        }

        /**
         * Clones values from the source behavior to this component.
         * @param source The source behavior to clone from.
         */
        protected cloneFrom( source: BaseBehavior ): void {
            this.name = source.name;
            this.owner = source.owner;
        }

        /**
         * Get the device override config 
         * @param deviceOverride 
         */
        protected getDeviceOverrideConfig( deviceOverride: any ): any {
            if ( this._config.deviceOverrides !== undefined && this._config.deviceOverrides.mobile !== undefined ) {
                const orientationConfig = this._config.deviceOverrides.mobile[deviceOverride];
                return orientationConfig;
            }

            return undefined;
        }

        /**
         * This is a wrapper to the "trigger" method above that can be used for message registrations
         * @param message 
         */
        protected onTriggerMessage( message: IMessage ): boolean {
            this.trigger( message );

            if ( this._config.destroyAfterTrigger ) {
                this.destroy();
            }

            return true;
        }

        /**
         * Listener for device overrides.
         * @param deviceOverride The overrides for mobile.
         */
        protected handleDeviceOverride( deviceOverride: any ): void {
            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );
            if ( orientationConfig !== undefined ) {
                if ( orientationConfig.isActive !== undefined ) {
                    this.isActive = orientationConfig.isActive;
                }
            }
        }
    }
}