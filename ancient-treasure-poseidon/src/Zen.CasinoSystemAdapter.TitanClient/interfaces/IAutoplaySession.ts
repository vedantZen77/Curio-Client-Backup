module Zen.CasinoSystemAdapter {

    /**
     * Titan interface for menu items. No further documentation is provided
     */
    // tslint:disable: completed-docs naming-convention
    export interface IAutoplaySession {
        betSize?: number;
        betSizeOptions?: number[];
        selectedCoinsBet?: number;
        coinSizeOptions?: number[];
        selectedCoinSize?: number;
        numPaylines?: number;
        spins?: number;
        winLimit?: number | string;
        lossLimit?: number | string;
        stopOnJackpotWin?: boolean;
        isJackpotAvailable?: boolean;
        sideBet?: number;
        spinLimitOffset?: number;
    }
}