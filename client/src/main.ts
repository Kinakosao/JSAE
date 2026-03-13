import Player from "./domain/Player.ts";
import {io} from 'socket.io-client';
import Key from "./domain/Key.ts";
import {Coordinates} from "../../common/types.ts";

const host = window.location.hostname || "http://localhost";
const socket = io(host + ":6767");
const player = new Player("Player");
let keys = new Key();
const KEYS_TO_EVALUATE = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
let dx = 0;
let dy= 0;
const speed = 2;

socket.on("connection_status", (event) => {
    console.log(`Connection status : ${event}`);
});

socket.on("player_update", event => {
    const playerPosition = new Coordinates(event.position.x, event.position.y);
    console.log(`Player position : ${playerPosition}`);
    dx = playerPosition.getX;
    dy = playerPosition.getY;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, dx, dy)
});

socket.on("allplayer_update",allPlayer =>{
    context.clearRect(0,0,canvas.width,canvas.height);
    context.fillStyle='white';
    context.fillRect(0, 0, canvas.width, canvas.height);

    allPlayer.forEach((p:any) => {
        context.drawImage(image, p.position.x, p.position.y);
    }); 

})
const handleKeyPress = (event: KeyboardEvent) => {
    if (!KEYS_TO_EVALUATE.includes(event.key)) return;
    if (isPressed(event.key)) return;
    socket.emit("key_update", player.direction);
}

const handleKeyUnpress = (event: KeyboardEvent) => {
    if (!KEYS_TO_EVALUATE.includes(event.key)) return;
    if (isNotPressed(event.key)) return;
    socket.emit("key_update", player.direction);
}

window.addEventListener("keydown", handleKeyPress);
window.addEventListener("keyup", handleKeyUnpress);

function isPressed(key: string): boolean {
    switch (key) {

        case "ArrowUp": {
            if (keys.up)
                return true;
            player.direction.y -= speed;
            keys.up = true;
            return false;
        }

        case "ArrowDown" : {
            if (keys.down)
                return true;
            player.direction.y += speed;
            keys.down = true;
            return false;
        }

        case "ArrowLeft" : {
            if (keys.left)
                return true;
            player.direction.x -= speed;
            keys.left = true;
            return false;
        }

        case "ArrowRight" : {
            if (keys.right)
                return true;
            player.direction.x += speed;
            keys.right = true;
            return false;
        }
    }
    return true;
}

function isNotPressed(key: string): boolean {
    switch (key) {
        case "ArrowUp" : {
            if (!keys.up)
                return true;
            keys.up = false;
            player.direction.y += speed;
            return false;
        }

        case "ArrowDown" : {
            if (!keys.down)
                return true;
            keys.down = false;
            player.direction.y -= speed;
            return false;
        }

        case "ArrowLeft" : {
            if (!keys.left)
                return true;
            keys.left = false;
            player.direction.x += speed;
            return false;
        }

        case "ArrowRight" : {
            if (!keys.right)
                return true;
            keys.right = false;
            player.direction.x -= speed;
            return false;
        }
    }
    return true;
}


function startGame(){
    document.querySelector<HTMLBodyElement>(`body`)!.innerHTML=`<canvas class="gameCanvas" width="800" height="450"></canvas>`;
}
startGame();

const folderPng: string = "/sprite/png/";
const extensionPng: string = ".png";
const canvas = document.querySelector<HTMLCanvasElement>('.gameCanvas')!,
    context = canvas.getContext('2d')!;

console.log(context)
console.log(canvas)
const player2 = new Image();

console.log(`${folderPng}+Boss${extensionPng}`)
player2.src= folderPng+"HitboxTester"+extensionPng // a modifier
context.drawImage(player2,1,1)
// const allimg: HTMLImageElement[]=[]
// allimg.push(player,munition,monsterSix1,monsterSix2,monsterSeven3,monsterSeven4,boss,bossHand6,bossHand7)
// allimg.forEach(element => {
// 	element.addEventListener('load', event => {
// 	context.drawImage(element, 0, 0); // VALEUR A MODIFIER !!!!!
// 	});
// });

const image = player2;
image.addEventListener('load', (_event: any) => {
    console.log("test")
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'white';
    context.drawImage(image, dx, dy);
});