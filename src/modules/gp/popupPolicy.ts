/** While you race, the screen is yours: no hints, no cards, no banners. One small corner pill is all that may appear. */
export interface HudSettings { showHints: boolean; immersive: boolean }
export const DEFAULTS: HudSettings = { showHints: false, immersive: false };
export const RADIO_MAX = 2.5, HINT_WINDOW = 5;
export const hintsAllowed = (set: HudSettings, seconds: number, touched: boolean): boolean => set.showHints || (seconds < HINT_WINDOW && !touched);
export const radioAllowed = (set: HudSettings, solo: boolean, asked: boolean): boolean => !solo && (asked || set.showHints);
