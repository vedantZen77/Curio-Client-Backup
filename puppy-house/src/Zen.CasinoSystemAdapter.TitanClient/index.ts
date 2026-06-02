/// <reference path="TitanClient/TitanAsyncLoader.ts" />

// tslint:disable-next-line: naming-convention
function Titan_InitGame( gameApi: any ): void {
    Zen.CasinoSystemAdapter.TitanAsyncLoader.launchGame( gameApi );
}
