import type Enemy from "../server/src/domain/Enemy.ts";
import {Plane} from "../server/src/domain/ennemies/Plane.ts";
import {Heli} from "../server/src/domain/ennemies/Heli.ts";
import {Tank} from "../server/src/domain/ennemies/Tank.ts";
import {Bipede} from "../server/src/domain/ennemies/Bipede.ts";

type EnemyConstructor = new (...args: any[]) => Enemy;
export const ENEMY_TYPES: EnemyConstructor[] = [Tank, Plane, Bipede, Heli];