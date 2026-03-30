import {Coordinates2D, GameEntities} from "../../common/types.ts";
import type {CanvasManager} from "./CanvasManager.ts";
import {io} from "socket.io-client";
import {serverPort} from "../../common/constant.ts";

const serverHost = `${window.location.protocol}//${window.location.hostname}`;
const socket = io(`${serverHost}:${serverPort}`);

export class ClientSocketManager {
    canvasManager?: CanvasManager;
    playerId: number;
    roomCode: string;
    kills: number;
    totalTimeSec: number;

    constructor() {
        this.canvasManager = undefined;
        this.playerId = -1;
        this.roomCode = "";
        this.kills = 0;
        this.totalTimeSec = 0;
    }

    listen(stopGame: () => void, updateRoomCode: (roomCode: string) => void) {

        socket.on("connection_status", (event) => {
            switch (event.status) {
                case "connected":
                    console.log(`Player ID : ${event.playerId}`);
                    this.playerId = event.playerId;
                    break;
                case "joined_room":
                    console.log(`Player ID : ${event.playerId}`);
                    this.roomCode = event.roomCode;
                    break;
                default:
                    this.reconnect();
            }
        });

        socket.on("game_update", ({gameEntities, score, kills, deltaTime}: { gameEntities: GameEntities, score: number, kills: number, deltaTime: number }) => {
            if (this.canvasManager === undefined) return;

            this.kills = kills;

            this.totalTimeSec = Math.floor(deltaTime / 1000);

            const entities = new GameEntities(gameEntities);
            this.canvasManager.draw(entities, score, kills, this.totalTimeSec);
        });

        socket.on("GameOver", () => {
            this.sendStopGame();
            stopGame();
        });

        socket.on("room_code", (roomCode: string) => {
            this.roomCode = roomCode;
            updateRoomCode(roomCode);
        });
    }

    reconnect() {
        socket.emit("reconnect");
    }

    sendUsername(username: string) {
        socket.emit("username", username);
    }

    sendShootUpdate(isShooting: boolean) {
        socket.emit("shoot_update", isShooting);
    }

    sendMouseUpdate(event: MouseEvent, follow?: boolean) {
        if (this.canvasManager === undefined) return;
        const target = this.getMousePositionInCanvas(event);
        socket.emit("mouse_update", {target: target, follow: follow});
    }

    sendJoinRoom(roomCode: string) {
        socket.emit("join_room", roomCode);
    }

    sendResetGame() {
        socket.emit("restart");
    }

    sendStartGame() {
        socket.emit("start_game");
    }

    sendStopGame() {
        socket.emit("stop_game");
    }

    sendKeyPressed(key: string) {
        socket.emit("key_update", {key, value: true});
    }

    sendKeyReleased(key: string) {
        socket.emit("key_update", {key, value: false});
    }

    private getMousePositionInCanvas(event: MouseEvent): Coordinates2D {
        if (this.canvasManager === undefined) return new Coordinates2D(0, 0);
        const canvas = this.canvasManager.gameCanvas;
        const rect = canvas.getBoundingClientRect();

        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        const x = mouseX * (canvas.width / rect.width);
        const y = mouseY * (canvas.height / rect.height);

        return new Coordinates2D(x, y);
    }

    async getRoomCode(): Promise<string> {
        socket.emit("get_room_code");
        socket.once("room_code", (roomCode: string) => {
            this.roomCode = roomCode;
        });
        return this.roomCode;
    }

    sendDifficulty(difficulty: string) {
    socket.emit("set_difficulty", difficulty);
}
}