import {type Dimensions} from "./types.ts";

export const canvasDimensions = {width: 1280, height: 720}
export const floorHeight = 60;
export const gameSpeed = 50;
export const MaxPlayerAllowed = 2;
export const serverPort = 6767;
export const serverHost = "http://localhost";
export const playerDimensions = {width: 45, height: 90};
export const KEYS = ["z", "s", "q", "d"];
export const enemyTextures: string[] = ["avion", "bipede", "heli", "tank"];
export const enemySizes: Map<string, Dimensions> = new Map<string, Dimensions>();
enemySizes.set("avion", {height: 100, width: 100});
enemySizes.set("bipede", {height: 90, width: 45});
enemySizes.set("heli", {height: 45, width: 90});
enemySizes.set("tank", {height: 45, width: 90});
export const BASE_ENEMY_HEALTH = 100;
export const BASE_ENEMY_DAMAGE = 1;
export const ENEMY_SPAWN_X = canvasDimensions.width + 100;
export const SCROLL_SPEED = 3;