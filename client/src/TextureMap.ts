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
    const [bullet, player, backgroundS, backgroundM, backgroundC, plane, bipede, heli, tank,bossBody,bossHandRight,bossHandLeft] = await Promise.all([
        loadImage("assets/bullet.png"),
        loadImage("assets/player(Blue).png"),
        loadImage("assets/pixilart-layers/Sol.png"),
        loadImage("assets/pixilart-layers/montagne.png"),
        loadImage("assets/pixilart-layers/ciel.png"),
        loadImage("sprite/png/avion7-V2.png"),
        loadImage("sprite/png/bipede-V2.png"),
        loadImage("sprite/png/helico6.png"),
        loadImage("sprite/png/tank.png"),
        loadImage("sprite/png/Boss.png"),
        loadImage("sprite/png/Main7.png"),
        loadImage("sprite/png/Main6.png")
    ]);

    TextureMap.set("bullet", bullet);
    TextureMap.set("player", player);
    TextureMap.set("backgroundS", backgroundS);
    TextureMap.set("backgroundM", backgroundM);
    TextureMap.set("backgroundC", backgroundC);
    TextureMap.set("plane", plane);
    TextureMap.set("bipede", bipede);
    TextureMap.set("heli", heli);
    TextureMap.set("tank", tank);
    TextureMap.set("boss",bossBody);
    TextureMap.set("bossHandRight",bossBody);
    TextureMap.set("bossHandLeft",bossBody);
};