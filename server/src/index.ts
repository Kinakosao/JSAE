import * as http from "node:http";
import {Server as IOServer} from "socket.io";
import PlayerData, {type PlayerDataInterface} from "./domain/PlayerData.ts";
import {Vector} from "../../common/types.ts";
import {MaxPlayerAllowed, serverPort} from "../../common/constant.ts";

const httpServer = http.createServer((_req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Server is running');
});

const PORT = serverPort;
const io = new IOServer(httpServer, {cors: {origin: true}});

const activePlayers = new Map<string, PlayerDataInterface>();
const queue = new Map<string, PlayerDataInterface>()

io.on('connection', socket => {

    // region First connection
    console.log(`Nouvelle connexion du client ${socket.id}`);
    const player: PlayerData = new PlayerData();
    let playerDirection: Vector = new Vector(0, 0);

    if (roomIsNotFull()) {
        activePlayers.set(socket.id, {player, direction: playerDirection})
    } else {
        queue.set(socket.id, {player, direction: playerDirection})
    }

    socket.emit('connection_status', 'connected');
    // endregion

    // region Disconnect
    socket.on('disconnect', () => {

        console.log(`Déconnexion du client ${socket.id}`);
        socket.emit('connection_status', 'disconnected');
        let playerMap;

        if (activePlayers.has(socket.id)) {
            playerMap = activePlayers
        } else {
            playerMap = queue
        }
        playerMap.delete(socket.id);

        if (roomIsNotFull() && queueIsNotEmpty()) {
            const nextPlayerKey = queue.keys().next().value
            const nextPlayerValue = queue.values().next().value

            activePlayers.set(nextPlayerKey!, nextPlayerValue!);
            queue.delete(nextPlayerKey!)
        }
    });
    // endregion

    // region Player update when key is pressed
    socket.on('key_update', (event) => {
        const p: PlayerDataInterface = activePlayers.get(socket.id)!
        if (p) {
            p.direction = new Vector(event.x, event.y);
        }
    });
    // endregion

    // region Player update sync with others
    function updateAllPlayerPositions(): void {
        activePlayers.forEach((p) => {
            p.player.position.applyVector(p.direction, p.player.dimensions);
        });
        io.emit('all_player_update', Array.from(activePlayers.values()).map(p => p.player));
    }
    // endregion

    // region Refresh rate config
    const intervalTime = 1000 / 30;
    setInterval(updateAllPlayerPositions, intervalTime);
    // endregion
});

httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});

// region Helper functions
function roomIsNotFull() {
    return activePlayers.size < MaxPlayerAllowed;
}

function queueIsNotEmpty() {
    return queue.size > 0;
}

// endregion


