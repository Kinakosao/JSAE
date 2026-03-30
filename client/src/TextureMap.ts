import {Asset, Texture} from "./Texture.ts";

export const TextureMap = new Map<string, Asset>();

export let backgroundPattern: CanvasPattern | null = null;

export const loadAssets = async () => {
    // region Assets definitions
    const player = new Asset(new Map<string, Texture>([
        ["right", new Texture("/assets/Player/player-right.png")],
        ["left", new Texture("/assets/Player/player-left.png")],
        ["up-left", new Texture("/assets/Player/player-up-left.png")],
        ["up-right", new Texture("/assets/Player/player-up-right.png")],
        ["down-left", new Texture("/assets/Player/player-down-left.png")],
        ["down-right", new Texture("/assets/Player/player-down-right.png")],
        ["corner-top-left", new Texture("/assets/Player/player-corner-top-left.png")],
        ["corner-top-right", new Texture("/assets/Player/player-corner-top-right.png")],
        ["corner-bottom-left", new Texture("/assets/Player/player-corner-bottom-left.png")],
        ["corner-bottom-right", new Texture("/assets/Player/player-corner-bottom-right.png")]
    ]));

    const background = new Asset(new Map<string, Texture>([
        ["ground", new Texture("/assets/Background/ground.png")],
        ["mountain", new Texture("/assets/Background/mountain.png")],
        ["cloud", new Texture("/assets/Background/cloud.png")]
    ]));

    const bullet = new Asset(new Map<string, Texture>([
        ["bullet", new Texture("/assets/Bullet/bullet.png")]
    ]));

    const plane = new Asset(new Map<string, Texture>([
        ["left", new Texture("/assets/Plane/plane-left.png")],
        ["right", new Texture("/assets/Plane/plane-right.png")]
    ]));

    const bipede = new Asset(new Map<string, Texture>([
        ["idle", new Texture("/assets/Bipede/bipede-idle.png")],
    ]));

    const heli = new Asset(new Map<string, Texture>([
        ["idle", new Texture("/assets/Heli/heli-idle.png")],
    ]));

    const tank = new Asset(new Map<string, Texture>([
        ["idle", new Texture("/assets/Tank/tank-idle.png")],
    ]));

    const bossBody = new Asset(new Map<string, Texture>([
        ["idle", new Texture("/assets/Boss/boss-body-idle.png")],
    ]));

    const bossRightHand = new Asset(new Map<string, Texture>([
        ["idle", new Texture("/assets/Boss/boss-right-hand-idle.png")],
    ]));

    const bossLeftHand = new Asset(new Map<string, Texture>([
        ["idle", new Texture("/assets/Boss/boss-left-hand-idle.png")],
    ]));

    const lifeEmpty = new Asset(new Map<string, Texture>([
        ["empty", new Texture("/assets/Life/life-empty.png")],
    ]));

    const lifeFull = new Asset(new Map<string, Texture>([
        ["full", new Texture("/assets/Life/life-full.png")],
    ]));

    const bonus = new Asset(new Map<string, Texture>([
        ["speed", new Texture("/assets/Bonus/speed.png")],
        ["damage", new Texture("/assets/Bonus/damage.png")],
        ["attack-speed", new Texture("/assets/Bonus/attack-speed.png")]
    ]))
// endregion

    TextureMap.set("player", player);
    TextureMap.set("background", background);
    TextureMap.set("bullet", bullet);
    TextureMap.set("plane", plane);
    TextureMap.set("bipede", bipede);
    TextureMap.set("heli", heli);
    TextureMap.set("tank", tank);
    TextureMap.set("boss", bossBody);
    TextureMap.set("boss_right_hand", bossRightHand);
    TextureMap.set("boss_left_hand", bossLeftHand);
    TextureMap.set("life_empty", lifeEmpty);
    TextureMap.set("life_full", lifeFull);
    TextureMap.set("bonus", bonus);

    const allTextures: Texture[] = [];
    TextureMap.forEach(asset => {
        asset.textures.forEach(texture => allTextures.push(texture));
    })

    await Promise.all(allTextures.map(t => t.whenLoaded));
    console.log("All textures loaded");
};