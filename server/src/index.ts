import * as http from "node:http";
import {Server as IOServer} from "socket.io";
import PlayerData from "./domain/PlayerData.ts";
import {type Coordinates, Coordinates2D, Vector} from "../../common/types.ts";
import {
    BASE_ENEMY_DAMAGE,
    BASE_ENEMY_HEALTH,
    canvasDimensions,
    enemySizes,
    enemyTextures,
    MaxPlayerAllowed,
    serverPort
} from "../../common/constant.ts";
import Projectile from "./domain/Projectile.ts";
import Enemy from "./domain/Enemy.ts";
import Entity from "./domain/Entity.ts";
import {GameLoop} from "./domain/GameLoop.ts";

const httpServer = http.createServer((_req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Server is running');
});

// region Server constants
const PORT = serverPort;
const io = new IOServer(httpServer, {cors: {origin: true}});
httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
// endregion

// region Entity arrays
let activePlayers: PlayerData[] = [];
let queue: PlayerData[] = [];
let bullets: Projectile[] = [];
let enemies: Enemy[] = [];
// endregion

// region Game management variables
let id = 0;
const gameLoops: Map<string, GameLoop> = new Map();
gameLoops.set("main", new GameLoop(1000 / 30));
gameLoops.set("spawn", new GameLoop(2000));
const clientToPlayer = new Map<string, number>();
// endregion

// region WebSockets
io.on('connection', socket => {

    // region First connection
    const playerId = initPlayer(socket.id);
    socket.emit('connection_status', {status: 'connected', id: playerId.toString()});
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
    socket.on('key_update', ({key, value}: { key: string, value: boolean }) => {
        if (clientIsNotPlaying(socket.id)) return;
        const p = getPlayerFromActive(socket.id);
        if (p.keyboardKeys.get(key) === value)
            return;
        else if (p.keyboardKeys.get(key) !== value) {
            p.keyboardKeys.set(key, value);
        }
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
        if (activePlayers.length === 0) {
            stopGame();
            return;
        }
        handleBullets();
        handleEnnemies();
        handlePlayers();
        io.emit('game_update', {players: activePlayers, ennemies: enemies, bullets: bullets});
    }
    // endregion

    // region Game stop
    function stopGame() {
        gameLoops.forEach((gameLoop: GameLoop) => gameLoop.disable());
        io.emit('GameOver', {theEnd: true});
    }
    // endregion

    // region Game state reinitialization
    socket.on('restart', () => {
        enemies = [];
        bullets = [];
        initPlayers();
        gameLoops.forEach((gameLoop: GameLoop) => gameLoop.reset());
    });
    // endregion

    // region Game loop initialization
    gameLoops.get("main")!.callback = gameUpdate;
    gameLoops.get("spawn")!.callback = spawnEnemies;
    gameLoops.forEach((gameLoop: GameLoop) => gameLoop.enable());
    // endregion
});
// endregion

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
            bullets.push(new Projectile({height: 3, width: 5}, p.getGunPosition(), p.baseDamage))
        }
    });
}

function handleEnnemies() {
    enemies = enemies.filter((e) => !e.isDead);

    enemies.forEach((e: Enemy) => {
        // move left
        e.applyVector(new Vector(-3, 0));
        // check if is dead
        if (e.position.x <= 0) {
            e.setCoordinates({x: -1000, y: -1000});
            e.isDead = true;
        }
        checkCollisions(e);
    });
    return;
}

// endregion

// region Helper functions
function initPlayer(socketId: string): number {
    const player: PlayerData = new PlayerData(id);
    clientToPlayer.set(socketId, id);
    console.log(`Nouvelle connexion du client ${socketId}`);
    id++;

    let location;
    if (roomIsNotFull()) {
        activePlayers.push(player);
        location = "Players"
    } else {
        queue.push(player);
        location = "Queue"
    }
    console.log(`Nouvelle connexion du client ${socketId} dans la salle ${location}`);
    return player.id;
}

function spawnEnemies() {
    const texture: string = enemyTextures[getRandomInt(enemyTextures.length)];
    let spawnLocation = new Coordinates2D(canvasDimensions.width + 50, getRandomInt(canvasDimensions.height - 200));

    if (texture === "tank" || texture === "bipede") {
        spawnLocation = new Coordinates2D(canvasDimensions.width + 50, getRandomInt(canvasDimensions.height - 160));
    }

    enemies.push(new Enemy(enemySizes.get(texture)!, spawnLocation, BASE_ENEMY_HEALTH, BASE_ENEMY_DAMAGE, texture));
}

function getRandomInt(max: number) {
    return Math.floor(Math.random() * max);
}

function checkCollisions(enemy: Enemy) {
    const entities: Entity[] = retrieveNearestEntities(enemy);
    entities.forEach((entity: Entity) => {
        if (enemy.isColliding(entity)) {
            enemy.applyCollision(entity);
        }
    });

}

function retrieveNearestEntities(enemy: Enemy): Entity[] {
    let nearestEntities: Entity[] = [];

    // always check the players
    activePlayers.forEach((player: PlayerData) => {
        nearestEntities.push(player);
    });

    const farthestDistance = getFarthestPlayerFrom(enemy);

    bullets.forEach((bullet: Projectile) => {
        if (bullet.isDead) return;
        if (enemy.position.getDistanceFrom(bullet.position) > farthestDistance) return;
        nearestEntities.push(bullet);
    });
    return nearestEntities;
}

function getFarthestPlayerFrom(enemy: Enemy) {
    let distance = 1000;
    activePlayers.forEach((player: PlayerData) => {
        const center = player.getCenter();
        const newDistance = enemy.position.getDistanceFrom(Coordinates2D.fromCoordinates(center));
        if (newDistance < distance) {
            distance = newDistance;
        }
    });
    return distance;
}

function initPlayers() {
    activePlayers.forEach((player) => {
        player.reset();
    });
}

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


