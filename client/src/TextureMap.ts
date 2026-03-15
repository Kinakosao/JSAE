export const TextureMap = new Map<string, CanvasImageSource>();

const loadImage = (src: string): Promise<CanvasImageSource> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = src;
        img.onload = () => resolve(img);
        img.onerror = reject;
    });
};

export const loadAssets = async () => {
    const [bullet, player] = await Promise.all([
        loadImage("assets/bullet.png"),
        loadImage("assets/player(Blue).png")
    ]);

    TextureMap.set("bullet", bullet);
    TextureMap.set("player", player);
};