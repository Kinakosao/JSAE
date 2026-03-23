import attackSpeedBonus from "../server/src/domain/bonus/attackSpeedBonus.ts";
import type Bonus from "../server/src/domain/bonus/Bonus.ts";
import damageBonus from "../server/src/domain/bonus/damageBonus.ts";
import speedBonus from "../server/src/domain/bonus/speedBonus.ts";

type BonusConstructor = new (...args: any[]) => Bonus;
export const BONUS_TYPE: BonusConstructor[] = [attackSpeedBonus, damageBonus, speedBonus];