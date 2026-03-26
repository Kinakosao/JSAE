export class Texture {
    image: HTMLImageElement;
    whenLoaded: Promise<void>

    constructor(source: string) {
        this.image = new Image();
        this.whenLoaded = new Promise((resolve, reject) => {
            this.image.onload = () => resolve();
            this.image.onerror = (err) => reject(`Failed to load image (${source}) : ${err}`);
        });
        this.image.src = source;
    }
}

export class Asset {
    textures: Map<string, Texture>;

    /**
     * Creates a new Asset.
     * WARNING: textures cannot be an empty Map.
     * @param textures the textures of this asset (cannot be empty).
     */
    constructor(textures: Map<string, Texture>) {
        this.textures = textures;
    }

    getTexture(name: string): Texture | undefined{
        return this.textures.get(name);
    }

    getDefault(): Texture {
        const defaultTextureName = this.textures.keys().next().value!;
        return this.getTexture(defaultTextureName)!;
    }
}