import type {Asset} from "./Texture.ts";
import {SCROLL_SPEED} from "../../common/constant.ts";

let groundPattern: CanvasPattern | null = null;
let mountainPattern: CanvasPattern | null = null;
let cloudPattern: CanvasPattern | null = null;
const BG_WIDTH: number = 1500;

function createPatterns(context: CanvasRenderingContext2D, ground: HTMLImageElement | undefined, mountain: HTMLImageElement | undefined, cloud: HTMLImageElement | undefined) {
    if (ground)
        groundPattern = context.createPattern(ground, "repeat-x");
    if (mountain)
        mountainPattern = context.createPattern(mountain, "repeat-x");
    if (cloud)
        cloudPattern = context.createPattern(cloud, "repeat-x");
}

export function initBackground(context: CanvasRenderingContext2D, TextureMap: Map<string, Asset>) {
    const ground = TextureMap.get("background")?.getTexture("ground")?.image;
    const mountain = TextureMap.get("background")?.getTexture("mountain")?.image;
    const cloud = TextureMap.get("background")?.getTexture("cloud")?.image;

    createPatterns(context, ground, mountain, cloud);
}

let backgroundOffset = 0;

export function renderBackground(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {

    context.clearRect(0, 0, canvas.width, canvas.height);

    if (!groundPattern || !mountainPattern || !cloudPattern) return;

    const offsetS = backgroundOffset % BG_WIDTH;
    const offsetM = (backgroundOffset * 0.5) % BG_WIDTH;
    const offsetC = (backgroundOffset * 0.2) % BG_WIDTH;

    renderBackgroundLayer(context, offsetC, canvas, cloudPattern);
    renderBackgroundLayer(context, offsetM, canvas, mountainPattern);
    renderBackgroundLayer(context, offsetS, canvas, groundPattern);

    backgroundOffset += SCROLL_SPEED;
}

function renderBackgroundLayer(context: CanvasRenderingContext2D, offset: number, canvas: HTMLCanvasElement, fillStyle: CanvasPattern) {
    context.save();
    context.translate(-offset, 0);
    context.fillStyle = fillStyle;
    context.fillRect(0, 0, canvas.width + BG_WIDTH, canvas.height);
    context.restore();
}