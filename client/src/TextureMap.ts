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
    const [bullet, player, backgroundS, backgroundM, backgroundC] = await Promise.all([
        loadImage("assets/bullet.png"),
        loadImage("assets/pixilart-layers/Sol.png"),
        loadImage("assets/pixilart-layers/montagne.png"),
        loadImage("assets/pixilart-layers/ciel.png"),
        loadImage("assets/player(Blue).png"),
        loadImage("assets/background.jpg")
    ]);

    TextureMap.set("bullet", bullet);
    TextureMap.set("player", player);
    TextureMap.set("backgroundS", backgroundS);
    TextureMap.set("backgroundM", backgroundM);
    TextureMap.set("backgroundC", backgroundC);
};