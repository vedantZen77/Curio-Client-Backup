/// <reference path="../../messages/financial/financialMessage.ts" />
/// <reference path="../../enums/casinoAdapter/casinoAdapterData.ts" />
/// <reference path="../../enums/regulatory/regulatoryData.ts" />
/// <reference path="../../enums/service/gameServiceData.ts" />
/// <reference path="purchaseOptionsDataConfig.ts" />
module Zen.Slots {

    /**
     * The PurchaseOptionsDataProvider is a data container manages what purchase options are currently allowed based on bet. 
     * This currently applies to BUY and GAMBLE and does not factor in Game State limits.
     * Query this container to know if a purchase option is over limit or not available given environmental or cost limits.
     */
    export class PurchaseOptionsDataProvider extends Zen.BaseSubscribable implements Zen.IDataProvider {

        /**
         * Configuration file name.
         */
        private static readonly CONFIG_FILE_NAME: string = "purchaseOptionsData.json";

        /**
         * Flag to enable static testing mode - set to true for testing
         */
        private static readonly ALLOW_ALL_OPTIONS_IN_TESTING_MODE: boolean = false;

        private _loaded: boolean = false;

        /**
         * Holds if the purchase option is available or not.
         * IsEnabled = _data[@type {Zen.CasinoSystemAdapter.PurchaseOptions}][purchaseId]
         */
        private _purchaseOptionAvailability: Zen.Dictionary<Zen.NumericDictionary<boolean>>;

        /**
         * Store if the purchase type is on at an environmental level. 
         * This cannot change during a session, so this is better than querying the CasinoSystemAdapter every time
         */
        private _isPurchaseTypeEnabled: Zen.Dictionary<boolean>;

        /**
         * The name of this container.
         */
        public readonly name: string = "PurchaseOptionsDataProvider";

        /**
         * Creates a new PurchaseOptionsDataProvider.
         */
        public constructor() {
            super();
            this.subscribe(Zen.ClientServiceMessage.REFRESH_COMPLETE, this.initialize.bind(this));
        }

        /**
         * Gets a value from the purchase options model.
         * @param propertyName Property name
         */
        public getValue<T>(propertyName: string, data?: any): T {
            if (!this._loaded) {
                return undefined;
            }

            let val: any;
            if (propertyName.substr(0, Zen.Slots.PurchaseData.IS_PURCHASE_INDEX_AVAILABLE.length) === Zen.Slots.PurchaseData.IS_PURCHASE_INDEX_AVAILABLE) {
                // If there was data passed, used that as the look up purchase index.
                // Otherwise, attempt to parse it from the message.
                let purchaseIndex: number;
                if (Zen.Utilities.exists(data)) {
                    purchaseIndex = Number(data);
                } else {
                    purchaseIndex = parseInt(propertyName.split(":")[1], 10);
                }

                if (isNaN(purchaseIndex) || purchaseIndex < 0) {
                    zenDiagnostics.error("DataKey Zen.Slots.PurchaseData.IS_PURCHASE_INDEX_AVAILABLE requires a positive numeric purchase index when requesting. This can be provided as a data parameter or consider using '${Zen.Slots.PurchaseData.IS_PURCHASE_INDEX_AVAILABLE}:{purchaseIndex}' instead.");
                    return undefined;
                }
                val = this.getCurrentAvailableState(purchaseIndex);

            } else if (propertyName === Zen.Slots.PurchaseData.MAX_ALLOWED_PURCHASE_COST) {
                let serviceOptions: Zen.Slots.IPurchaseOptionCollection = Zen.DataManager.getValue(Zen.Slots.GameServiceData.PURCHASE_OPTION_COLLECTION);
                // Use fallback data if service options are not available
                if (!Zen.Utilities.exists(serviceOptions)) {
                    serviceOptions = this.getFallbackPurchaseOptions();
                }
                val = serviceOptions.maxCost;
            }

            return val as T;
        }

        /**
         * Provides fallback purchase options when service data is not available
         */
        private getFallbackPurchaseOptions(): Zen.Slots.IPurchaseOptionCollection {
            return this.filterPurchaseOptions({
                id: "PurchaseOptions",
                options: {
                    "0": {
                        id: 0,
                        name: "Free Spins Buy – Standard",
                        multiplier: 10.0,
                        ignoreMaxCost: 1,
                        outcomeState: "FreeSpins",
                    },
                    "1": {
                        id: 1,
                        name: "Free Spins Buy – Enhanced",
                        multiplier: 20.0,
                        ignoreMaxCost: 1,
                        outcomeState: "FreeSpins",
                    }
                },
                maxCost: 10,
            });
        }

        private initialize(message: Zen.IMessage): boolean {

            this.unsubscribe(Zen.ClientServiceMessage.REFRESH_COMPLETE);

            // Load up the configuration, since it should be available at this point.
            // If it does not exist, this game must not use it.
            let json: any = Zen.AssetManager.getAssetData(PurchaseOptionsDataProvider.CONFIG_FILE_NAME);
            if (!Zen.Utilities.exists(json)) {
                Zen.DataManager.unregisterProvider(this);
                this.destroy();
                return false;
            }

            // the configuration is only needed for start up.
            const config = new PurchaseOptionsDataConfig();
            config.populateFromJson(json);

            // Stand up the data to the initial values. Check if the type is currently allowed also.
            this._purchaseOptionAvailability = {};
            this._isPurchaseTypeEnabled = {};
            for (const purchaseType in config.availableOptionIds) {
                if (!config.availableOptionIds.hasOwnProperty(purchaseType)) {
                    continue;
                }

                this._purchaseOptionAvailability[purchaseType] = {};
                this._isPurchaseTypeEnabled[purchaseType] = false;
                this._isPurchaseTypeEnabled[purchaseType] = Zen.DataManager.getValue(Zen.Slots.RegulatoryData.PURCHASE_OPTION, purchaseType);

                let added = 0;
                for (const index of config.availableOptionIds[purchaseType]) {
                    if (added >= 2) {
                        break;
                    }
                    if (index >= 2) {
                        continue;
                    }
                    this._purchaseOptionAvailability[purchaseType][index] = this._isPurchaseTypeEnabled[purchaseType];
                    added++;
                }
            }

            this._loaded = true;
            const bet = Zen.DataManager.getValue<Zen.Slots.IBetData>(Zen.Slots.BetData.CURRENT_BET);
            this.processBetChange(bet);
            this.subscribe(Zen.Slots.FinancialMessage.BET_CHANGED, this.onChangeBet.bind(this));
            return true;
        }

        /**
         * Handler for a bet change.
         * @param message The message received
         */
        private onChangeBet(message: Zen.IMessage): boolean {
            this.processBetChange(message.parcel);
            return true;
        }

        private processBetChange(bet: Zen.Slots.IBetData): void {
            let serviceOptions: Zen.Slots.IPurchaseOptionCollection = Zen.DataManager.getValue(Zen.Slots.GameServiceData.PURCHASE_OPTION_COLLECTION);
            serviceOptions = this.filterPurchaseOptions(serviceOptions);

            // console.log("[DEBUG] serviceOptions:", serviceOptions);

            // Use fallback data if service options are not available
            if (!Zen.Utilities.exists(serviceOptions)) {
                serviceOptions = this.getFallbackPurchaseOptions();
                // console.log("[LOG] Using fallback purchase options:", serviceOptions);
            }

            // console.log("[LOG] Not using fallback purchase options:", serviceOptions);

            for (const purchaseType in this._purchaseOptionAvailability) {
                // ignore if the purchase type is disabled.
                if (!this._purchaseOptionAvailability.hasOwnProperty(purchaseType) ||
                    !this._isPurchaseTypeEnabled[purchaseType]) {
                    continue;
                }

                // Check for max cost limits
                for (const purchaseId in this._purchaseOptionAvailability[purchaseType]) {
                    if (!this._purchaseOptionAvailability[purchaseType].hasOwnProperty(purchaseId)) {
                        continue;
                    }
                    
                    if (Number(purchaseId) >= 2) {
                        // Ignore any entries beyond the first two options
                        continue;
                    }

                    const option = this.getPurchaseOption(Number(purchaseId), serviceOptions);

                    // Fixed: Proper logic for ignoreMaxCost
                    let isWithinLimits: boolean = false;
                    if (option) {
                        if (option.ignoreMaxCost === 1) {
                            // If ignoreMaxCost is 1, always allow regardless of maxCost
                            isWithinLimits = true;
                        } else {
                            // Otherwise, check against maxCost
                            const optionCost = this.calculateOptionCost(option, bet);
                            // If maxCost isn't provided by the service, treat as unlimited.
                            // Without this, optionCost <= undefined will always be false and disable all buys.
                            isWithinLimits =
                                !Zen.Utilities.exists(serviceOptions.maxCost) ||
                                optionCost <= serviceOptions.maxCost;
                        }
                    }

                    // console.log("[DEBUG] isWithinLimits?:", isWithinLimits);
                    // console.log("[DEBUG] option:", option);

                    if (PurchaseOptionsDataProvider.ALLOW_ALL_OPTIONS_IN_TESTING_MODE) {
                        isWithinLimits = true;
                    }

                    this._purchaseOptionAvailability[purchaseType][purchaseId] = isWithinLimits;
                }
            }
        }

        /**
         * Always limit purchase options to the first two entries (drop jackpot/extra options)
         * Handles both current 3-option payloads and future 2-option math files.
         */
        private filterPurchaseOptions<T extends Zen.Slots.IPurchaseOptionCollection>(collection: T): T {
            if (!Zen.Utilities.exists(collection) || !Zen.Utilities.exists(collection.options)) {
                return collection;
            }

            const filtered: Zen.NumericDictionary<Zen.Slots.IPurchaseOption> = {};
            let count = 0;
            for (const key in collection.options) {
                if (!collection.options.hasOwnProperty(key)) {
                    continue;
                }
                const option = collection.options[key];
                if (count < 2) {
                    filtered[option.id] = option;
                    count++;
                }
            }

            // Return a new object to avoid mutating readonly options
            return {
                ...collection,
                options: filtered
            } as T;
        }

        /**
         * Calculate the cost of a purchase option based on current bet
         * Cost = multiplier * current bet amount * 10
         */
        private calculateOptionCost(option: Zen.Slots.IPurchaseOption, bet: Zen.Slots.IBetData): number {
            return option.multiplier * bet.betSize;
        }

        private getPurchaseOption(targetId: number, serviceOptions: Zen.Slots.IPurchaseOptionCollection): Zen.Slots.IPurchaseOption {
            if (isNaN(targetId)) {
                zenDiagnostics.error("Unknown target option for PurchaseOptionsDataProvider.getPurchaseOption.");
                return undefined;
            }

            for (const optionKey in serviceOptions.options) {
                if (!serviceOptions.options.hasOwnProperty(optionKey)) {
                    continue;
                }
                const option: Zen.Slots.IPurchaseOption = serviceOptions.options[optionKey];
                if (targetId === option.id) {
                    return option;
                }
            }
            zenDiagnostics.error("Unknown option for PurchaseOptionsDataProvider.getPurchaseOption.");
            return undefined;
        }

        private getCurrentAvailableState(purchaseIndex: number): boolean {
            for (const typeId in this._purchaseOptionAvailability) {
                if (!this._purchaseOptionAvailability.hasOwnProperty(typeId)) {
                    continue;
                }
                const availableValue = this._purchaseOptionAvailability[typeId][purchaseIndex];

                // if undefined, this wasn't the right purchase type.
                if (!Zen.Utilities.exists(availableValue)) {
                    continue;
                }

                return availableValue;
            }

            zenDiagnostics.error("Unknown purchaseIndex for PurchaseOptionsDataProvider.getCurrentAvailableState.");
            return false;
        }
    }

    Zen.DataManager.registerProvider(new PurchaseOptionsDataProvider());
}