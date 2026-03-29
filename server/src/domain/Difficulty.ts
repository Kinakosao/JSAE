export type DifficultyLevel = "EASY" | "NORMAL" | "HARD" | "HARDCORE"; // the four difficulty available

interface DifficultyConfig {
    spawnRate: number;
    hpMultiplicator: number;
    scoreMultiplicator: number;
    spawnRateIncrementor: number;
}

export default class Difficulty {
    private static CONFIGS: Record<DifficultyLevel, DifficultyConfig> = {
        EASY: { spawnRate: 0.75, hpMultiplicator: 0.5, scoreMultiplicator: 0.5, spawnRateIncrementor: 0.05},
        NORMAL: { spawnRate: 1, hpMultiplicator: 1, scoreMultiplicator: 1, spawnRateIncrementor: 0.1 },
        HARD: { spawnRate: 1.5, hpMultiplicator: 1.5, scoreMultiplicator: 3, spawnRateIncrementor: 0.15 },
        HARDCORE: { spawnRate: 2, hpMultiplicator: 3, scoreMultiplicator: 10, spawnRateIncrementor: 0.2 }
    };

    public spawnRate: number;
    public hpMultiplicator: number;
    public scoreMultiplicator: number;
    public spawnRateIncrementor: number;

    constructor(level: DifficultyLevel) {
        const config = Difficulty.CONFIGS[level];
        this.spawnRate = config.spawnRate;
        this.hpMultiplicator = config.hpMultiplicator;
        this.scoreMultiplicator = config.scoreMultiplicator;
        this.spawnRateIncrementor = config.spawnRateIncrementor;
    }
}
