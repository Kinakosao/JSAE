import * as http from "node:http";
import {Server as IOServer} from "socket.io";
import PlayerData from "./domain/PlayerData.ts";
import {GameEntities, Look} from "../../common/types.ts";
import {serverPort} from "../../common/constant.ts";
import Room from "./Room.ts";

const httpServer = http.createServer((_req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Server is running');
});

// region Server constants
const PORT = serverPort;
httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
const io = new IOServer(httpServer, {cors: {
    origin : true
}});

// endregion

// region Global variables
const rooms: Map<number, Room> = new Map();
let playersId = 0;
const clientToPlayer = new Map<string, number>();
// endregion

// region WebSockets
io.on('connection', socket => {

    // region First connection
    const playerId = initPlayerAndRoom(socket.id);
    const roomName = rooms.get(playerId)?.code!;
    socket.emit('connection_status', {
        status: 'connected',
        playerId: playerId.toString(),
        roomCode: roomName,
    });
    socket.join(roomName);
    // endregion

    // region Disconnect
    socket.on('disconnect', () => {

        console.log(`Déconnexion du client ${socket.id}`);
        socket.emit('connection_status', 'disconnected');

        const pID: number = clientToPlayer.get(socket.id)!;
        rooms.get(pID)?.leave(pID);
    });
    // endregion

    // region Join
    socket.on('join_room', (roomCode: string) => {

        const p = getPlayerFromRooms(socket.id);
        if (!p) return;

        // leaves the old room
        const oldRoom = rooms.get(p.id);
        oldRoom?.leave(p.id);
        rooms.delete(p.id);

        // search for the new room
        let newRoom: Room | undefined;
        for (const room of rooms.values()) {
            if (room.code === roomCode) {
                newRoom = room;
                break;
            }
        }

        if (!newRoom) return socket.emit(
            'connection_status',
            {status: 'room_not_found', roomCode: roomCode}
        );

        newRoom.join(p);
        rooms.set(p.id, newRoom);

        socket.join(roomCode);
        socket.emit('connection_status', {
            status: 'connected',
            playerId: clientToPlayer.get(socket.id)!.toString(),
            roomCode: roomCode,
        });
    })
    // endregion

    // region Player update when a key is pressed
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
    // endregion

    // region Player update when the mouse is moved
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

    // region Game state reinitialization
    socket.on('restart', () => {
        rooms.get(clientToPlayer.get(socket.id)!)?.reset();
    });
    // endregion

    //force spawn boss all room with the string "boss" in the server console
    process.stdin.on('data', (data) => {
        const input = data.toString().trim();
        if (input === 'boss') {
            console.log("⚠️ ALERTE : Apparition du Boss !");
            rooms.forEach(room => room.spawnBoss());
        }
    });

    socket.on('username', (username: string) => {
        const player = getPlayerFromRooms(socket.id);
        player.username = username;
    })
    
});
// endregion

// region Helper functions
function initPlayerAndRoom(socketId: string): number {
    const player: PlayerData = new PlayerData(playersId);
    clientToPlayer.set(socketId, playersId);
    playersId++;

    function sendUpdate(gameEntities: GameEntities, roomName: string, isGameOver: boolean = false,deltaTime:number) {
        if (isGameOver) {
            io.to(roomName).emit('GameOver', {theEnd: true,deltaTime})
        } else {
            io.to(roomName).emit('game_update', { gameEntities, score: getScoreFromRooms(socketId),deltaTime });
        }
    }

    const room = new Room(player, (gameEntities: GameEntities, roomName: string, isGameOver: boolean,deltaTime:number): void => sendUpdate(gameEntities, roomName, isGameOver,deltaTime));
    rooms.set(player.id, room);
    const location = rooms.get(player.id)?.code;
    console.log(`Nouvelle connexion du client ${socketId} dans la salle ${location}`);
    return player.id;
}

function getPlayerFromRooms(socketID: string): PlayerData {
    const pID: number = clientToPlayer.get(socketID)!;
    return rooms.get(pID)?.getPlayerById(pID)!;
}

function getScoreFromRooms(socketID: string): number {
    const pID: number = clientToPlayer.get(socketID)!;
    return rooms.get(pID)?.score!;
}
// endregion

