import * as dims from './carDimensions'; import * as physics from './physicsStep'; import * as cam from './cameraRig'; import * as hud from './hudSnapshot'; import { HudOverlay } from './HudOverlay'; import * as popup from './popupPolicy'; import * as signage from './signage';
export type { WorldContract } from './worldContract';
const D = dims.SIZE, T = dims.TUNE;
Object.assign(globalThis, { GP: { ...dims, ...physics, ...cam, ...hud, ...popup, ...signage, HudOverlay }, F1S: { size: D, body: T.body, gears: T.gears, rpm: T.rpm, ers: T.ers, drs: T.drs, brakes: T.brakes, flex: T.flex } });
