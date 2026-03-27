import {type Dimensions} from "./types.ts";

export const gameViewDimensions = {width: 1280, height: 720}
export const uiDimensions = {width: 1280, height: 1000}
export const floorHeight = 60;
export const gameSpeed = 50;
export const serverPort = 6767;
export const serverHost = "http://172.18.48.198";
export const KEYS = ["z", "s", "q", "d"];
export const enemySizes: Map<string, Dimensions> = new Map<string, Dimensions>();
enemySizes.set("avion", {height: 100, width: 100});
enemySizes.set("bipede", {height: 90, width: 45});
enemySizes.set("heli", {height: 45, width: 90});
enemySizes.set("tank", {height: 45, width: 90});
export const ENEMY_SPAWN_X = gameViewDimensions.width + 100;
export const SCROLL_SPEED = 3;