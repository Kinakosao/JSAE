import * as http from "node:http";
import {Server as IOServer} from "socket.io";
import PlayerData from "./domain/PlayerData.ts";
import {canvasDimensions, gameSpeed, MaxPlayerAllowed, serverPort} from "../../common/constant.ts";
import Projectile from "./domain/Projectile.ts";
import {clearInterval} from "node:timers";

const httpServer = http.createServer((_req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Server is running');
});

const PORT = serverPort;
const io = new IOServer(httpServer, {cors: {origin: true}});

let activePlayers: PlayerData[] = [];
let queue: PlayerData[] = [];
let bullets: Projectile[] = [];
let id = 0;
const intervalTime = 1000 / 30;
let interval: NodeJS.Timeout;

const clientToPlayer = new Map<string, number>();

io.on('connection', socket => {

    // region First connection
    const player: PlayerData = new PlayerData(id);
    clientToPlayer.set(socket.id, id);
    console.log(clientToPlayer);
    id++;

    if (roomIsNotFull()) {
        activePlayers.push(player);
    } else {
        queue.push(player);
    }

    socket.emit('connection_status', {status: 'connected', id: player.id.toString()});
    // endregion

    // region Disconnect
    socket.on('disconnect', () => {

        console.log(`Déconnexion du client ${socket.id}`);
        socket.emit('connection_status', 'disconnected');

        if (activePlayers.some((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)) {
            activePlayers = activePlayers.filter((p: PlayerData) => p.id !== clientToPlayer.get(socket.id)!);
        } else {
            queue = queue.filter((p: PlayerData) => p.id !== clientToPlayer.get(socket.id)!);
        }

        if (roomIsNotFull() && queueIsNotEmpty()) {
            const nextPlayer = queue.shift()!;
            activePlayers.push(nextPlayer);
        }
    });
    // endregion

    // region Player update when a key is pressed
    socket.on('key_update', (event) => {
        if (!activePlayers.some((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)) return;
        const p = activePlayers.find((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)!;
        p.direction.x = event.x * gameSpeed;
        p.direction.y = event.y * gameSpeed;
    });

    socket.on('shoot_update', (event) =>{
        if (!activePlayers.some((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)) return;
        const p = activePlayers.find((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)!;
            p.shoots = event;
    });
    // endregion

    // region Player update when the mouse is moved
    socket.on('mouse_position', (event) => {
        if (!activePlayers.some((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)) return;
        const p = activePlayers.find((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)!;
        if (event.isMoving) {
            p.direction.x -= event.lastVector.x * gameSpeed;
            p.direction.y -= event.lastVector.y * gameSpeed;
            p.direction.x += event.vector.x * gameSpeed;
            p.direction.y += event.vector.y * gameSpeed;
        }
    })

    socket.on('mouse_press', (event) => {
        if (!activePlayers.some((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)) return;
        const p = activePlayers.find((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)!;
        p.direction.x += event.x * gameSpeed;
        p.direction.y += event.y * gameSpeed;
    })

    socket.on('mouse_unpress', (event) => {
        if (!activePlayers.some((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)) return;
        const p = activePlayers.find((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)!;
        p.direction.x -= event.x * gameSpeed;
        p.direction.y -= event.y * gameSpeed;
    })

    socket.on('disable_mouse', (event) => {
        if (!activePlayers.some((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)) return;
        if (!event) return;
        const p = activePlayers.find((p: PlayerData) => p.id === clientToPlayer.get(socket.id)!)!;
        p.direction.x = 0;
        p.direction.y = 0;
    })
    // endregion

    // region Player update sync with others
    function gameUpdate(): void {
        handleBullets();
        handlePlayers();
        io.emit('game_update', {players: activePlayers, bullets: bullets});
    }

    // endregion

    // region Refresh rate config
    clearInterval(interval);
    interval = setInterval(gameUpdate, intervalTime);
    // endregion
});

httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});

// region Helper functions
function roomIsNotFull() {
    return activePlayers.length < MaxPlayerAllowed;
}

function queueIsNotEmpty() {
    return queue.length > 0;
}

function handleBullets() {
    bullets = bullets.filter((b) => !b.isDead);
    bullets.forEach((b) => {
        b.applyVector();
        if (b.position.x + b.dimensions.width >= canvasDimensions.width) {
            b.isDead = true;
        }
    })
}

function handlePlayers() {
    activePlayers.forEach((p) => {
        p.position.applyVector(p.direction, p.dimensions);
        if (p.shoots) {
            bullets.push(new Projectile({height: 3, width: 5}, p.getGunPosition(), p.baseDamage, p.id))
        }
    });
}

// endregion


