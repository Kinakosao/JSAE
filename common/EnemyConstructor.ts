import type Enemy from "../server/src/domain/Enemy.ts";
import {Plane} from "../server/src/domain/ennemies/Plane.ts";

type EnemyConstructor = new (...args: any[]) => Enemy;
//export const ENEMY_TYPES: EnemyConstructor[] = [Tank, Plane, Bipede, Helico];
export const ENEMY_TYPES: EnemyConstructor[] = [Plane];