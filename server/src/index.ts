import * as http from "node:http";
import {Server as IOServer} from "socket.io";
import PlayerData from "./domain/PlayerData.ts";
import {type Coordinates, Vector} from "../../common/types.ts";
import {canvasDimensions, MaxPlayerAllowed, serverPort} from "../../common/constant.ts";
import Projectile from "./domain/Projectile.ts";
import {clearInterval} from "node:timers";
import type Ennemy from "./domain/Enemy.ts";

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
let ennemies: Ennemy[] = [];
let id = 0;
const intervalTime = 1000 / 30;
let mainGameLoop: NodeJS.Timeout;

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
    socket.on('key_update', ({key, value}: {key: string, value: boolean}) => {
        if (clientIsNotPlaying(socket.id)) return;
        const p = getPlayerFromActive(socket.id);
        if (p.keyboardKeys.get(key) === value)
            return;
        else if (p.keyboardKeys.get(key) !== value){
            p.keyboardKeys.set(key, value);
        }
        console.log(p.keyboardKeys);
        console.log(p.hasKeyboardDirection());
    });

    socket.on('shoot_update', (isShooting) => {
        if (clientIsNotPlaying(socket.id)) return;
        const p = getPlayerFromActive(socket.id);
        p.shoots = isShooting;
    })
    // endregion

    // region Player update when the mouse is moved
    socket.on('mouse_update', (target?: Coordinates) => {
        if (clientIsNotPlaying(socket.id)) return;
        const p = getPlayerFromActive(socket.id);
        if (target) {
            p.mouseTarget = target;
        } else {
            p.mouseTarget = p.position;
        }
    })
    // endregion

    // region Player update sync with others
    function gameUpdate(): void {
        handleBullets();
        handleEnnemies();
        handlePlayers();
        io.emit('game_update', {players: activePlayers, ennemies: ennemies, bullets: bullets});
    }

    // endregion

    // region Refresh rate config
    clearInterval(mainGameLoop);
    mainGameLoop = setInterval(gameUpdate, intervalTime);
    // endregion
});

httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});

// region Handlers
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
        if (p.hasMouseTarget()) {
            p.direction = getDirection(p.getCenter(), p.mouseTarget);
            p.moveToCursor();
        } else if (p.hasKeyboardDirection()) {
            p.move();
        }
        if (p.shoots) {
            bullets.push(new Projectile({height: 3, width: 5}, p.getGunPosition(), p.baseDamage, p.id))
        }
    });
}

function handleEnnemies() {
    // TODO: implement ennemies handler
    return;
}

// endregion

// region Helper functions
function getDirection(position: Coordinates, target: Coordinates): Vector {
    const x = target.x - position.x;
    const y = target.y - position.y;
    return new Vector(x, y).normalize();
}

function clientIsNotPlaying(socketId: string) {
    return !activePlayers.some((p: PlayerData) => p.id === clientToPlayer.get(socketId)!)
}

function getPlayerFromActive(socketId: string) {
    return activePlayers.find((p: PlayerData) => p.id === clientToPlayer.get(socketId)!)!;
}

function roomIsNotFull() {
    return activePlayers.length < MaxPlayerAllowed;
}

function queueIsNotEmpty() {
    return queue.length > 0;
}

// endregion


