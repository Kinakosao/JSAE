import attackSpeedBonus from "../server/src/domain/bonus/AttackSpeedBonus.ts";
import type Bonus from "../server/src/domain/bonus/Bonus.ts";
import damageBonus from "../server/src/domain/bonus/DamageBonus.ts";
import speedBonus from "../server/src/domain/bonus/SpeedBonus.ts";

type BonusConstructor = new (...args: any[]) => Bonus;
export const BONUS_TYPE: BonusConstructor[] = [attackSpeedBonus, damageBonus, speedBonus];