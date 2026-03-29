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

    constructor() {
        this.canvasManager = undefined;
        this.playerId = -1;
        this.roomCode = "";
        this.kills = 0;
    }

    listen(stopGame: () => void, updateRoomCode: (roomCode: string) => void){

        socket.on("connection_status", (event) => {
            console.log(`Connection status : ${event.status}`);
            console.log(`Player ID : ${event.playerId}`);
            this.playerId = event.playerId;
        });

        socket.on("game_update", ({gameEntities, score, kills}: { gameEntities: GameEntities, score: number, kills: number }) => {
            if (this.canvasManager === undefined) return;
            this.kills = kills;
            const entities = new GameEntities(gameEntities);
            this.canvasManager.draw(entities, score, kills);
        });

        socket.on("GameOver", () => {
            stopGame();
        });

        socket.on("room_code", (roomCode: string) => {
            this.roomCode = roomCode;
            updateRoomCode(roomCode);
            console.log(`Room code : ${roomCode}`);
        });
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

    sendJoinRoom(roomCode: string) {
        socket.emit("join_room", roomCode);

    }

    sendResetGame() {
        socket.emit("restart");
    }

    sendKeyPressed(key: string) {
        socket.emit("key_update", {key, value: true});
    }

    sendKeyReleased(key: string) {
        socket.emit("key_update", {key, value: false});
    }
}