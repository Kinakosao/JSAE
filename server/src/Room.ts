import type Player from "./domain/Player.ts";
import {GameEntities} from "../../common/types.ts";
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
    enemiesKilled: number;
    entityHandler: EntityHandler;
    gameEntities: GameEntities;
    sendUpdate: (gameEntity: GameEntities, roomName: string, isGameOver: boolean, deltaTime: number) => void;
    jsonManager: JsonManager;
    difficultySet: boolean;

    constructor(player: Player, sendUpdate: (gameEntity: GameEntities, roomName: string, isGameOver: boolean, deltaTime: number) => void) {
        this.code = Room.generateCode();
        this.score = 0;
        this.gameEntities = new GameEntities();
        this.difficulty = new Difficulty(BASE_DIFFICULTY);
        this.boss = new Boss();
        this.entityHandler = new EntityHandler(this.gameEntities, this.difficulty);
        this.enemiesKilled = 0;
        this.difficultySet = false;


        const callbacks = new Map<string, () => void>([
            ["gameUpdate", this.gameUpdate.bind(this)],
            ["spawnEnemies", () => this.entityHandler.spawnEnemies()],
        ]);
        this.loopManager = new LoopManager(callbacks, this.difficulty);
        this.loopManager.enable();
        this.entityHandler.loopManager = this.loopManager;

        this.join(player);
        this.sendUpdate = sendUpdate;

		this.jsonManager = new JsonManager('client/public/highscores.json');
	}

    static generateCode() {
        return Math.random().toString(36).substring(2, 6).toLowerCase();
    }

    // region Room management
    reset(playerId: number) {
        console.log(`Resetting player ${playerId} in room ${this.code}`)
        this.gameEntities.reset(playerId);
        if (this.loopManager.isRunning)
            return;

        this.gameStop();
        this.loopManager.resetAll();
        this.score = 0;
        this.boss = new Boss();

        this.gameStart();
    }

    join(player: Player) {
        if (this.gameEntities.getPlayerCount() >= MAX_PLAYERS_ALLOWED) {
            return false;
        }
        if (this.gameEntities.activePlayers.length > 0 ){

            this.gameEntities.addActivePlayer(player);
        } else {

            this.gameEntities.addInactivePlayer(player);
        }
        return true;
    }

    leave(pID: number) {
        this.gameEntities.removePlayer(pID);
        if (this.gameEntities.getActivePlayers().length === 0) {
            this.gameStop();
        }
    }
    // endregion

    getPlayerById(id: number): Player | undefined {
        return this.gameEntities.getPlayerById(id);
    }

    noActivePlayerLeft(): boolean {
        const players = this.gameEntities.getActivePlayers();
        return players.length === 0;
    }

    setDifficulty(level: DifficultyLevel) {
        if (this.difficultySet) return;
        this.difficulty = new Difficulty(level);
        this.loopManager.setDifficulty(this.difficulty);
        this.entityHandler.difficulty = this.difficulty;
        this.difficultySet = true;
    }
    // endregion

    // region Game loop
    stopRequest(playerId: number){
        console.log(`Stop requested in room ${this.code} for player ${playerId}`);
        this.gameEntities.setInactive(playerId);
        if (this.gameEntities.getActivePlayers().length === 0)
            this.gameStop();
    }

    startRequest(playerId: number){
        console.log(`Start requested in room ${this.code} for player ${playerId}`);
        if (this.gameEntities.getActivePlayers().length === 0)
            this.gameStart();
        this.gameEntities.setActive(playerId);
    }

    resetRequest(playerId: number){
        this.reset(playerId);
    }

    gameStop() {
        console.log(`${this.gameEntities.getActivePlayers().length} players still active (${this.gameEntities.getActivePlayers().map(p => p.id).join(', ')})`)
        console.log('-------------------------------------------');
        this.loopManager.disable();
        this.difficultySet = false;
    }

    gameStart() {
        console.log(`${this.gameEntities.getActivePlayers().length} players active (${this.gameEntities.getActivePlayers().map(p => p.id).join(', ')})`)
        console.log('-------------------------------------------');
        this.loopManager.enable();
    }

    gameUpdate(): void {
        this.loopManager.update(() => this.entityHandler.spawnBoss(this.boss));
        if (this.noActivePlayerLeft()) {
            this.gameStop();
            this.saveHighScore();
            this.sendUpdate(this.gameEntities, this.code, true, this.loopManager.deltaTime);
            return;
        }

        this.score = this.entityHandler.updateEntities(this.score);
        this.enemiesKilled = this.entityHandler.enmiesKilled;
        this.gameEntities.clearDead();
        this.addScore(1);
        this.boss.statusBossPart();
        this.sendUpdate(this.gameEntities, this.code, false, this.loopManager.deltaTime);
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
            .getInactivePlayers()
            .map(p => p.username)
            .join('|');

        const newEntry = {
            pseudos: pseudos,
            score: this.score,
            date: new Date().toISOString().split('T')[0],
        };

        this.jsonManager.saveHighScore(newEntry);
    }
}