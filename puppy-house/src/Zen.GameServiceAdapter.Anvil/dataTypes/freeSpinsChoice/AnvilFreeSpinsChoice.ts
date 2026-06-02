/// <reference path="AnvilFreeSpinsChoiceOption.ts" />

module Zen.GameServiceAdapter {
  /**
   * Container for Free Spins Choice stage data from Anvil response
   */
  export class AnvilFreeSpinsChoice implements IASFDataContainer {
    /**
     * The collection name for this data container
     */
    public static readonly COLLECTION_NAME: string =
      ASFCollection.FREE_SPINS_CHOICE;

    /**
     * The server response's unique package ID
     */
    public readonly id: ASFCollection = ASFCollection.FREE_SPINS_CHOICE;

    /**
     * Array of available free spins options (7 options)
     */
    public options: AnvilFreeSpinsChoiceOption[];

    /**
     * The selected option index (if any)
     */
    public selectedOptionIndex: number;

    /**
     * Flag indicating whether to use the Max buy auto-resolve flow
     * When 0: normal flow (show picker, transition to FreeSpinsChoice)
     * When 1: auto-resolve flow (skip picker, send double request, go directly to MaxFreeSpins)
     */
    public MaxBuyFlag: number;

    /**
     * Parse the Free Spins Choice data from the packet response
     * @param config The ASF configuration
     * @param packetData The raw packet data
     */
    public parse(config: ASFConfiguration, packetData: any): void {
      this.options = [];
      this.selectedOptionIndex = undefined;
      this.MaxBuyFlag = 0; // Default to 0 (normal flow) for backward compatibility

      // Parse FreeSpinsChoice data from response
      // The structure may vary based on service implementation
      // FreeSpinsChoice data may come from Slot.Stage or a separate response section
      if (Utilities.exists(packetData.Response)) {
        let choiceData: any = undefined;

        // Check for FreeSpinsChoice in Slot.Stage
        if (
          Utilities.exists(packetData.Response.Slot) &&
          Utilities.exists(packetData.Response.Slot.Stage)
        ) {
          const stages = ArrayUtilities.wrapAsArray(
            packetData.Response.Slot.Stage
          );
          for (let stage of stages) {
            if (
              stage.attributes &&
              stage.attributes.name === "FreeSpinsChoice"
            ) {
              choiceData = stage;
              break;
            }
          }
        }

        // Also check for direct FreeSpinsChoice in Response
        if (
          choiceData === undefined &&
          Utilities.exists(packetData.Response.FreeSpinsChoice)
        ) {
          choiceData = packetData.Response.FreeSpinsChoice;
        }

        if (choiceData !== undefined) {
          // Parse options array
          if (
            Utilities.exists(choiceData.Options) &&
            Utilities.exists(choiceData.Options.Option)
          ) {
            const optionsArray = ArrayUtilities.wrapAsArray(
              choiceData.Options.Option
            );

            for (let optionData of optionsArray) {
              const option = new AnvilFreeSpinsChoiceOption();
              option.parse(optionData);
              this.options.push(option);
            }
          }

          // Parse selected option if present
          if (
            Utilities.exists(choiceData.attributes) &&
            Utilities.exists(choiceData.attributes.selectedIndex)
          ) {
            this.selectedOptionIndex = parseInt(
              choiceData.attributes.selectedIndex,
              10
            );
          }

          // Parse MaxBuyFlag
          // 0 = normal flow (show picker), 1 = auto-resolve flow (skip picker, double request)
          if (
            Utilities.exists(choiceData.attributes) &&
            Utilities.exists(choiceData.attributes.MaxBuyFlag)
          ) {
            this.MaxBuyFlag = parseInt(
              choiceData.attributes.MaxBuyFlag,
              10
            );
          } else if (
            Utilities.exists(choiceData.MaxBuyFlag)
          ) {
            // Also check for direct property (non-attribute)
            this.MaxBuyFlag = parseInt(
              String(choiceData.MaxBuyFlag),
              10
            );
          }
        }
      }
    }
  }
}
