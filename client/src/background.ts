
    let backgroundPatternS: CanvasPattern | null = null;
let backgroundPatternM: CanvasPattern | null = null;
let backgroundPatternC: CanvasPattern | null = null;
export function initBackground(context: CanvasRenderingContext2D, TextureMap: Map<string, CanvasImageSource>) {
    const backgroundS = TextureMap.get("backgroundS")!;
    const backgroundM = TextureMap.get("backgroundM")!;
    const backgroundC = TextureMap.get("backgroundC")!;
    if (backgroundS) {
        backgroundPatternS = context.createPattern(backgroundS, "repeat-x");
    }
    if (backgroundM) {
        backgroundPatternM = context.createPattern(backgroundM, "repeat-x");
    }
    if (backgroundC) {
        backgroundPatternC = context.createPattern(backgroundC, "repeat-x");
    }
}

let backgroundOffset = 0;
const scrollSpeed = 3;

export function renderBackground(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (backgroundPatternS && backgroundPatternM && backgroundPatternC) {
        context.save();

        const offsetS = backgroundOffset % 1500;
        const offsetM = (backgroundOffset * 0.5) % 1500;
        const offsetC = (backgroundOffset * 0.2) % 1500;

        context.translate(-offsetC, 0);
        context.fillStyle = backgroundPatternC;
        context.fillRect(0, 0, 1500 + canvas.width, canvas.height);

        context.restore();
        context.save();

        context.translate(-offsetM, 0);
        context.fillStyle = backgroundPatternM;
        context.fillRect(0, 0, 1500 + canvas.width, canvas.height);

        context.restore();
        25
        context.save();

        context.translate(-offsetS, 0);
        context.fillStyle = backgroundPatternS;
        context.fillRect(0, 0, 1500 + canvas.width, canvas.height);

        context.restore();

        backgroundOffset += scrollSpeed;
    }
}