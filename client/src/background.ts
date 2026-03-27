import type {Asset} from "./Texture.ts";
import {SCROLL_SPEED} from "../../common/constant.ts";

let groundPattern: CanvasPattern | null = null;
let mountainPattern: CanvasPattern | null = null;
let cloudPattern: CanvasPattern | null = null;

export function initBackground(context: CanvasRenderingContext2D, TextureMap: Map<string, Asset>) {
    const ground = TextureMap.get("background")?.getTexture("ground")?.image;
    const mountain = TextureMap.get("background")?.getTexture("mountain")?.image;
    const cloud = TextureMap.get("background")?.getTexture("cloud")?.image;
    if (ground)
        groundPattern = context.createPattern(ground, "repeat-x");
    if (mountain)
        mountainPattern = context.createPattern(mountain, "repeat-x");
    if (cloud)
        cloudPattern = context.createPattern(cloud, "repeat-x");
}

let backgroundOffset = 0;

export function renderBackground(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (groundPattern && mountainPattern && cloudPattern) {
        context.save();

        const offsetS = backgroundOffset % canvas.width;
        const offsetM = (backgroundOffset * 0.5) % canvas.width;
        const offsetC = (backgroundOffset * 0.2) % canvas.width;

        context.translate(-offsetC, 0);
        context.fillStyle = cloudPattern;
        context.fillRect(0, 0, canvas.width * 2, canvas.height);

        context.restore();
        context.save();

        context.translate(-offsetM, 0);
        context.fillStyle = mountainPattern;
        context.fillRect(0, 0, canvas.width * 2, canvas.height);

        context.restore();
        context.save();

        context.translate(-offsetS, 0);
        context.fillStyle = groundPattern;
        context.fillRect(0, 0, canvas.width * 2, canvas.height);

        context.restore();

        backgroundOffset += SCROLL_SPEED;
    }
}