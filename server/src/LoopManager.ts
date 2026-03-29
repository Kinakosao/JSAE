import {GameLoop} from "./domain/GameLoop.ts";
import type Difficulty from "./domain/Difficulty.ts";

export class LoopManager {
    static BASE_SPAWN_COOLDOWN = 2000;
    static REFRESH_RATE = 1000 / 30;

    timeSinceLastBossSpawn: number;
    deltaTime: number;
    gameLoops: Map<string, GameLoop>;
    actualInterval: number;
    difficulty: Difficulty;
    isBossAlive: boolean;
    isRunning: boolean;

    constructor(callbacks: Map<string, () => void>, difficulty: Difficulty) {
        this.timeSinceLastBossSpawn = 0;
        this.deltaTime = 0;
        this.gameLoops = new Map();
        this.actualInterval = LoopManager.BASE_SPAWN_COOLDOWN;
        this.difficulty = difficulty;
        this.isBossAlive = false;
        this.isRunning = false;
        this.initGameLoops(callbacks);
    }

    public resetAll() {
        this.deltaTime = 0;
        this.actualInterval = LoopManager.BASE_SPAWN_COOLDOWN;
        this.isBossAlive = false;
        this.timeSinceLastBossSpawn = 0;
        this.gameLoops.forEach(loop => loop.reset());
    }

    public bossIsDead() {
        return this.isBossAlive;
    }

    public get detlaTime() {
        return this.deltaTime;
    }

    public reset() {
        this.gameLoops.forEach(loop => loop.reset());
    }

    public enable() {
        if (this.isRunning) return;
        this.gameLoops.forEach(loop => loop.enable());
        this.isRunning = true;
    }

    public disable() {
        if (!this.isRunning) return;
        this.gameLoops.forEach(loop => loop.disable());
        this.isRunning = false;
    }

    private initGameLoops(callbacks: Map<string, () => void>) {
        this.gameLoops.set("main", new GameLoop(LoopManager.REFRESH_RATE, () => {
            const gameUpdate = callbacks.get("gameUpdate")!;
            gameUpdate();
            if (!this.isBossAlive)
                this.timeSinceLastBossSpawn += 1/30;
        }));
        this.gameLoops.set("spawn", new GameLoop(this.actualInterval, callbacks.get("spawnEnemies")!));
        this.gameLoops.set("changeRate", new GameLoop(10000, this.changeSpawnRateLoop.bind(this)));
    }

    private changeSpawnRateLoop(): void {
        this.actualInterval * (1 - this.difficulty.spawnRateIncrementor);
    }

    disableSpawnLoop() {
        this.gameLoops.get("spawn")?.disable();
    }

    disableChangeRateLoop() {
        this.gameLoops.get("changeRate")?.disable();
    }

    disableMainLoop() {
        this.gameLoops.get("main")?.disable();
    }

    enableSpawnLoop() {
        this.gameLoops.get("spawn")?.enable();
    }

    enableChangeRateLoop() {
        this.gameLoops.get("changeRate")?.enable();
    }

    enableMainLoop() {
        this.gameLoops.get("main")?.enable();
    }

    update(bossSpawn:() => void) {
        this.deltaTime += LoopManager.REFRESH_RATE;
        if (this.timeSinceLastBossSpawn >= 60) {
            this.gameLoops.get('spawn')?.disable();
        }
        if (this.timeSinceLastBossSpawn >= 90) {
            this.isBossAlive = true;
            bossSpawn();
        }
        if (!this.isBossAlive) {
            this.gameLoops.get('spawn')?.enable();
        }
    }

    setDifficulty(difficulty: Difficulty) {
        this.difficulty = difficulty;
        const spawnLoop = this.gameLoops.get("spawn")!;
        spawnLoop.interval = LoopManager.BASE_SPAWN_COOLDOWN / this.difficulty.spawnRate;
        spawnLoop.reset();
    }
}