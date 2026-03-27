import {Coordinates2D, GameEntities} from "../../common/types.ts";
import type {CanvasManager} from "./CanvasManager.ts";
import {io} from "socket.io-client";
import {serverHost, serverPort} from "../../common/constant.ts";
import type PlayerData from "../../server/src/domain/PlayerData.ts";
import Player from "./domain/Player.ts";

const socket = io(`${serverHost}:${serverPort}`);

export class ClientSocketManager {
    canvasManager?: CanvasManager;
    playerId: number;
    roomCode: string;
    player: Player;

    constructor() {
        this.player = new Player("Player");
        this.canvasManager = undefined;
        this.playerId = -1;
        this.roomCode = "";
    }

    listen(stopGame: () => void){

        socket.on("connection_status", (event) => {
            console.log(`Connection status : ${event.status}`);
            console.log(`Player ID : ${event.playerId}`);
            console.log(`Room code : ${event.roomCode}`);
            this.playerId = event.playerId;
            this.roomCode = event.roomCode;
        });

        socket.on("game_update", ({gameEntities, score}: { gameEntities: GameEntities, score: number }) => {
            if (this.canvasManager === undefined) return;
            const entities = new GameEntities(gameEntities);
            this.canvasManager.draw(entities, score);
            this.updatePlayerPosition(entities.getPlayers());
        });

        socket.on("GameOver", () => {
            stopGame();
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
        const canvas = this.canvasManager.canvas;
        const rect = canvas.getBoundingClientRect();

        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        const x = mouseX * (canvas.width / rect.width);
        const y = mouseY * (canvas.height / rect.height);

        return new Coordinates2D(x, y);
    }

    updatePlayerPosition(players: PlayerData[]) {
        if (!players.some((p) => p.id == this.playerId)) return;
        const playerData = players.find((p) => p.id == this.playerId)!;
        this.player.position = new Coordinates2D(playerData.position.x, playerData.position.y);
    }

    sendJoinRoom(roomCode: string) {
        socket.emit("join_room", roomCode);
    }

    sendStartGame() {
        socket.emit("start_game");
    }

    sendStopGame() {
        socket.emit("stop_game");
    }

    sendLeaveRoom() {
        socket.emit("leave_room");
    }

    sendDisconnect() {
        socket.emit("disconnect");
    }

    sendResetGame() {
        socket.emit("reset_game");
    }

    sendKeyPressed(key: string) {
        socket.emit("key_update", {key, value: true});
    }

    sendKeyReleased(key: string) {
        socket.emit("key_update", {key, value: false});
    }
}