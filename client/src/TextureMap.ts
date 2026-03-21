export const TextureMap = new Map<string, CanvasImageSource>();

export let backgroundPattern: CanvasPattern | null = null;

const loadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = (err) => reject(`Failed to load image (${src}) : ${err}`);
        img.src = src;
    });
};

export const loadAssets = async () => {
    const [bullet, player, backgroundS, backgroundM, backgroundC, plane, planeLeft, bipede, heli, tank,bossBody,bossHandRight,bossHandLeft,lifeEmpty,lifeFull] = await Promise.all([
        loadImage("assets/bullet.png"),
        loadImage("assets/playerV2.png"),
        loadImage("assets/layers/solV2.png"),
        loadImage("assets/layers/montagne.png"),
        loadImage("assets/layers/ciel.png"),
        loadImage("sprite/png/Plane.png"),
        loadImage("sprite/png/Plane-left.png"),
        loadImage("sprite/png/Bipede.png"),
        loadImage("sprite/png/Helico.png"),
        loadImage("sprite/png/Tank.png"),
        loadImage("sprite/png/Boss.png"),
        loadImage("sprite/png/Hand-7.png"),
        loadImage("sprite/png/Hand-6.png"),
        loadImage("sprite/png/lifeEmpty.png"),
        loadImage("sprite/png/lifeFull.png")
    ]);

    TextureMap.set("bullet", bullet);
    TextureMap.set("player", player);
    TextureMap.set("backgroundS", backgroundS);
    TextureMap.set("backgroundM", backgroundM);
    TextureMap.set("backgroundC", backgroundC);
    TextureMap.set("plane", plane);
    TextureMap.set("plane-left", planeLeft);
    TextureMap.set("bipede", bipede);
    TextureMap.set("heli", heli);
    TextureMap.set("tank", tank);
    TextureMap.set("boss",bossBody);
    TextureMap.set("bossHandRight",bossHandRight);
    TextureMap.set("bossHandLeft",bossHandLeft);
    TextureMap.set("lifeEmpty", lifeEmpty);
    TextureMap.set("lifeFull", lifeFull);
};