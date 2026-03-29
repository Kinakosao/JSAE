import type Player from "./domain/Player.ts";
import {GameEntities} from "../../common/types.ts";
import {ENEMY_TYPES} from "../../common/EnemyConstructor.ts";
import Boss from "./domain/ennemies/boss/Boss.ts";
import type {DifficultyLevel} from "./domain/Difficulty.ts";
import Difficulty from "./domain/Difficulty.ts";
import {JsonManager} from "./JsonManager.ts";
import {LoopManager} from "./LoopManager.ts";
import {EntityHandler} from "./EntityHandler.ts";

const MAX_PLAYERS_ALLOWED = 1000;
const BASE_DIFFICULTY = "NORMAL";

export default class Room {
    loopManager: LoopManager;
    code: string;
    score: number;
    difficulty: Difficulty;
    boss: Boss;

    entityHandler: EntityHandler;
    gameEntities: GameEntities;
    sendUpdate: (gameEntity: GameEntities, roomName: string, isGameOver: boolean, deltaTime: number) => void;
    jsonManager: JsonManager;

    constructor(player: Player, sendUpdate: (gameEntity: GameEntities, roomName: string, isGameOver: boolean, deltaTime: number) => void) {
        this.code = Room.generateCode();
        this.score = 0;
        this.gameEntities = new GameEntities();
        this.difficulty = new Difficulty(BASE_DIFFICULTY);
        this.boss = new Boss();

        const callbacks = new Map<string, () => void>([
            ["gameUpdate", this.gameUpdate.bind(this)],
            ["spawnEnemies", this.spawnEnemies.bind(this)]
        ]);

        this.loopManager = new LoopManager(callbacks, this.difficulty);
        this.loopManager.enable();
        this.entityHandler = new EntityHandler(this.gameEntities, this.difficulty);

        this.join(player);
        this.gameStart();
        this.sendUpdate = sendUpdate;

		this.jsonManager = new JsonManager('client/public/highscores.json');
	}

    static generateCode() {
        return Math.random().toString(36).substring(2, 6).toLowerCase();
    }

    // region Room management
    reset() {
        this.gameStop();

        this.gameEntities.reset();
        this.resetPlayers();
        this.loopManager.resetAll();
        this.score = 0;
        this.boss = new Boss();

        this.gameStart();
    }

    join(player: Player) {
        if (this.gameEntities.getPlayerCount() >= MAX_PLAYERS_ALLOWED) {
            return false;
        }
        this.gameEntities.addPlayer(player);
        return true;
    }

    leave(pID: number) {
        this.gameEntities.removePlayer(pID);
    }

    // region Game loop
    gameStop() {
        this.loopManager.disable();
    }

    gameStart() {
        this.loopManager.enable();
    }

    gameReset() {
        if (this.loopManager.isRunning) return;
        this.loopManager.resetAll();
        this.resetPlayers();
    }

    gameUpdate(): void {
        this.loopManager.update(this.spawnBoss.bind(this));
        if (this.areAllPlayersDead()) {
            this.gameStop();
            this.saveHighScore();
            this.sendUpdate(this.gameEntities, this.code, true, this.loopManager.deltaTime);
            return;
        }
        this.score = this.entityHandler.updateEntities(this.score);
        this.gameEntities.clearDead();
        this.addScore(1);
        this.boss.statusBossPart();
        this.sendUpdate(this.gameEntities, this.code, false, this.loopManager.deltaTime);
    }
    // endregion

    spawnEnemies() {
        const index: number = this.getRandomInt(ENEMY_TYPES.length);
        const enemies = this.gameEntities.getEnemies();
        const enemy = new ENEMY_TYPES[index](this.difficulty?.hpMultiplicator);
        enemies.push(enemy);
    }

    spawnBoss() {
        this.loopManager.disableSpawnLoop();
        this.gameEntities.resetEnemies();
        this.boss.getParts().forEach(part => {
            this.gameEntities.addEnemy(part);
        });
    }

    getPlayerById(id: number): Player | undefined {
        return this.gameEntities.getPlayerById(id);
    }

    areAllPlayersDead(): boolean {
        const players = this.gameEntities.getPlayers();
        // check if there is at least one living player left
        const allPlayersDead: boolean =
            players.length > 0 && this.gameEntities.players.every(p => p.isDead);
        const allPlayerLeft: boolean = players.length === 0;
        return allPlayerLeft || allPlayersDead;
    }

    setDifficulty(level: DifficultyLevel) {
        this.difficulty = new Difficulty(level);
        this.loopManager.setDifficulty(this.difficulty);
        this.entityHandler.difficulty = this.difficulty;
    }

    // endregion

    addScore(points: number) {
        this.score += points * this.difficulty?.scoreMultiplicator!;
    }

    resetScore() {
        this.score = 0;
    }

    saveHighScore() {
        const pseudos = this.gameEntities
            .getPlayers()
            .map(p => p.username)
            .join('|');

        const newEntry = {
            pseudos: pseudos,
            score: this.score,
            date: new Date().toISOString().split('T')[0],
        };

        this.jsonManager.saveHighScore(newEntry);
    }

    private resetPlayers() {
        this.gameEntities.resetPlayers();
    }

    // region Helper functions
    private getRandomInt(max: number) {
        return Math.floor(Math.random() * max);
    }
    // endregion
}