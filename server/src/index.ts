import * as http from "node:http";
import {Server as IOServer} from "socket.io";
import Player from "./domain/Player.ts";
import {GameEntities, Look} from "../../common/types.ts";
import {serverPort} from "../../common/constant.ts";
import Room from "./Room.ts";
import Difficulty, { type DifficultyLevel } from "./domain/Difficulty.ts";

const httpServer = http.createServer((_req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Server is running');
});

// region Server constants
const PORT = serverPort;
httpServer.listen(PORT, '0.0.0.0',() => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
const io = new IOServer(httpServer, {cors: {
    origin : '*'
}});

// endregion

// region Global variables
const rooms: Map<number, Room> = new Map();
let playersId = 0;
const clientToPlayer = new Map<string, number>();
// endregion

// region WebSockets
io.on('connection', socket => {

    // region Connection
    socket.join(init(socket.id));

    socket.on('reconnect', () => {
        socket.join(init(socket.id));
    })

    socket.on('disconnect', () => {

        console.log(`Déconnexion du client ${socket.id}`);
        socket.emit('connection_status', 'disconnected');

        const pID: number = clientToPlayer.get(socket.id)!;
        rooms.get(pID)?.leave(pID);
    });
    // endregion

    // region Join
    socket.on('join_room', (roomCode: string) => {
        const playerData = getPlayerDataFromSocket(socket.id);
        if (!playerData?.player) return socket.emit('connection_status', {status: 'no_player'});

        const {player, playerId, currentRoom} = playerData;
        const targetRoom = findRoomByCode(roomCode);

        if (!targetRoom) return socket.emit('connection_status', {status: 'room_not_found', roomCode});
        if (currentRoom === targetRoom) return;

        const oldRoomCode = currentRoom?.code;

        const joined = transferPlayer(player, playerId, targetRoom, currentRoom);

        if (joined) {
            if (oldRoomCode) {
                socket.leave(oldRoomCode);
            }

            socket.join(roomCode);

            console.log(`Client ${socket.id} transferred from ${oldRoomCode} to ${roomCode}`);
            socket.emit('room_code', targetRoom.code);
            socket.emit('connection_status', {status: 'joined_room', roomCode: targetRoom.code});
        } else {
            socket.emit('connection_status', {status: 'room_full', roomCode});
        }
    });
    // endregion

    // region Player update on input
    socket.on('key_update', ({key, value}: { key: string, value: boolean }) => {
        const p = getPlayerFromRooms(socket.id);
        if (p && !p.isDead) {
            if (p.keyboardKeys.get(key) === value)
                return;
            else if (p.keyboardKeys.get(key) !== value) {
                p.keyboardKeys.set(key, value);
            }
        }
    });

    socket.on('shoot_update', (isShooting) => {
        const p = getPlayerFromRooms(socket.id);
        if (!p || p.isDead) return;
        p.shoots = isShooting;
    })

    socket.on('mouse_update', ({follow, target} = {}) => {

        const p = getPlayerFromRooms(socket.id);
        if (!p || p.isDead) return;

        p.mouseTarget = target ?? null;
        p.look = Look.fromMouse(p.getHitboxCenter(), p.mouseTarget);

        if (follow !== undefined) {
            p.isMovingToTarget = follow;
        }
    });
    // endregion

    // region Game state update
    socket.on('start_game', () => {
        const playerId = clientToPlayer.get(socket.id)!;
        rooms.get(playerId)?.startRequest(playerId);
    })

    socket.on('restart', () => {
        const playerId = clientToPlayer.get(socket.id)!;
        rooms.get(playerId)?.resetRequest(playerId);
    });

    socket.on('stop_game', () => {
        const playerId = clientToPlayer.get(socket.id)!;
        rooms.get(playerId)?.stopRequest(playerId);
    })
    // endregion

    // region Player username update
    socket.on('username', (username: string) => {
        const player = getPlayerFromRooms(socket.id);
        if (!player) return;
        player.username = username ?? "Player" + player.id;
    })

const validDifficulties = ["EASY", "NORMAL", "HARD", "HARDCORE"];

socket.on("set_difficulty", (difficulty: string) => {
    if (!validDifficulties.includes(difficulty)) return;

    const playerId = clientToPlayer.get(socket.id)!;
    const room = rooms.get(playerId);

    room?.setDifficulty(difficulty as DifficultyLevel);
}); 
});
// endregion

// region Helper functions
function init(socketId: string) {
    const playerId = initPlayerAndRoom(socketId);
    const roomName = rooms.get(playerId)?.code!;
    console.log(`Nouvelle connexion du client ${socketId} dans la salle ${roomName}`);
    return roomName;
}

function initPlayerAndRoom(socketId: string): number {
    const player: Player = new Player(playersId);
    clientToPlayer.set(socketId, playersId);
    playersId++;

    function sendUpdate(gameEntities: GameEntities, roomName: string, isGameOver: boolean = false,deltaTime:number) {
        if (isGameOver) {
            io.to(roomName).emit('GameOver', {theEnd: true,deltaTime})
        } else {
            io.to(roomName).emit('game_update', { gameEntities, score: getScoreFromRooms(socketId), kills: getKillsFromRooms(socketId), deltaTime });
        }
    }

    const room = new Room(player, (gameEntities: GameEntities, roomName: string, isGameOver: boolean,deltaTime:number): void => sendUpdate(gameEntities, roomName, isGameOver,deltaTime));
    rooms.set(player.id, room);
    io.to(socketId).emit('room_code', room.code);
    return player.id;
}

function getPlayerFromRooms(socketID: string): Player {
    const pID: number = clientToPlayer.get(socketID)!;
    return rooms.get(pID)?.getPlayerById(pID)!;
}

function getScoreFromRooms(socketID: string): number {
    const pID: number = clientToPlayer.get(socketID)!;
    return rooms.get(pID)?.score!;
}

function getKillsFromRooms(socketID: string): number {
    const pID: number = clientToPlayer.get(socketID)!;
    return rooms.get(pID)?.enemiesKilled || 0;
}

function getPlayerDataFromSocket(socketId: string) {
    const playerId = clientToPlayer.get(socketId);
    if (!playerId) return null;

    const currentRoom = rooms.get(playerId);
    const player = currentRoom?.getPlayerById(playerId);

    return { playerId, player, currentRoom };
}

function findRoomByCode(roomCode: string) {
    return Array.from(rooms.values()).find(r => r.code === roomCode);
}

function transferPlayer(player: any, playerId: any, targetRoom: any, currentRoom?: any) {
    currentRoom?.leave(playerId);

    const success = targetRoom.join(player);
    if (success) {
        rooms.set(playerId, targetRoom);
    }
    return success;
}
// endregion

