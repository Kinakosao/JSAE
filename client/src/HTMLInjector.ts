import {gameViewDimensions, uiDimensions} from "../../common/constant.ts";
import {readHighscores} from "./jsonReader.ts";
import type {SessionStorage} from "./SessionStorage.ts";
import type Router from "./Router.ts";
import type {ClientSocketManager} from "./ClientSocketManager.ts";

export class HTMLInjector {

    private main: HTMLElement;
    private socketManager: ClientSocketManager;

    constructor(socketManager: ClientSocketManager) {
        this.main = document.querySelector('#main')!;
        this.socketManager = socketManager;
    }

    displayCanvas() {
        this.main.innerHTML = `
        <canvas id="game" 
            width=${gameViewDimensions.width} 
            height=${gameViewDimensions.height}></canvas>
        <canvas id="ui" 
            width=${uiDimensions.width} 
            height=${uiDimensions.height}></canvas>`;
    }

    async displayGameOver(): Promise<string> {
        const res = await fetch('/sub-html/game-over.html');
        return await res.text();
    }

    updateHeader(hasPseudo: boolean) {
        if (hasPseudo)
            this.showOptions();
        else
            this.hideOptions();
    }

    async displayHighscores() {
        const html = await fetch('/sub-html/highscore.html').then(res => res.text());
        this.injectIntoMain(html);

        const results = document.querySelector("#highscore-body") as HTMLElement;
        if (results) {
            results.innerHTML = await readHighscores();
        }
    }

    displayCredits() {
        fetch('/sub-html/credits.html')
            .then(res => res.text())
            .then(html => {
                this.injectIntoMain(html);
            });
    }

    displayLogin(storage: SessionStorage, router: Router) {
        fetch('/sub-html/login.html')
            .then(res => res.text())
            .then(html => {
                this.injectIntoMain(html);
                const create = document.querySelector("#create-button") as HTMLFormElement;
                create.addEventListener("click", (e) => {
                    e.preventDefault();
                    const pseudoInput = document.querySelector("#pseudo") as HTMLInputElement;
                    storage.setPseudo(pseudoInput.value);
                    this.socketManager.sendUsername(pseudoInput.value);
                    router.navigate("start-game");
                });


                const joinButton = document.querySelector("#join-button") as HTMLButtonElement;
                joinButton.addEventListener("click", () => {
                    const pseudoInput = document.querySelector("#pseudo") as HTMLInputElement;
                    if (pseudoInput.value.trim()) {
                        storage.setPseudo(pseudoInput.value);
                        this.socketManager.sendUsername(pseudoInput.value);
                        this.injectPopup(router);
                    }
                })
            });
    }

    async displayStartGame(router: Router) {
        const res = await fetch('/sub-html/start-game.html');
        const html = await res.text();

        this.injectIntoMain(html);

        const startBtn = document.querySelector("#startButton") as HTMLButtonElement;
        
const difficultyMap: Record<string, string> = {
    facile: "EASY",
    normal: "NORMAL",
    difficile: "HARD",
    hardcore: "HARDCORE"
};

startBtn.addEventListener("click", () => {
    const difficultySelect = document.querySelector("#difficulty") as HTMLSelectElement;
    const value = difficultySelect.value;

    const mappedDifficulty = difficultyMap[value];

    this.socketManager.sendDifficulty(mappedDifficulty);
    router.restartGame();
});
    }

    injectPopup = (router: Router) => {
        const popup = document.querySelector("#join-popup") as HTMLElement;
        const confirmBtn = document.querySelector("#join-confirm") as HTMLButtonElement;
        const cancelBtn = document.querySelector("#join-cancel") as HTMLButtonElement;
        const codeInput = document.querySelector("#game-code") as HTMLInputElement;

        this.enable(popup);

        cancelBtn.addEventListener("click", () => {
            this.disable(popup);
        })

        confirmBtn.addEventListener("click", () => {
            this.handleConfirm(codeInput.value.trim().toLowerCase(), popup, router);
        })
    }

    injectIntoMain(html: string) {
        this.main.innerHTML = html;
    }

    injectRoomCode(code: string) {
        const roomCodeElement = document.querySelector("#code");
        if (roomCodeElement) {
            roomCodeElement.textContent = `Salle : ${code}`;
        }
    }

    private handleConfirm(code: string, popup: HTMLElement, router: Router) {
        if (!code) {
            alert("Veuillez entrer un code de partie");
            return;
        }

        sessionStorage.setItem("code", code);
        this.disable(popup);
        this.socketManager.sendJoinRoom(code);

        router.navigate("start-game");
    }

    private disable(element: HTMLElement) {
        element.classList.remove("active");
        element.classList.add("hidden");
    }

    private enable(element: HTMLElement) {
        element.classList.remove("hidden");
        element.classList.add("active");
    }

    private hideOptions() {
        const game = document.querySelector("#gameItem") as HTMLElement
        const highscore = document.querySelector("#highscore") as HTMLElement
        const credits = document.querySelector("#credits") as HTMLElement
        const logout = document.querySelector("#logout") as HTMLElement
        const login = document.querySelector("#login") as HTMLElement

        game.style.display = "none"
        highscore.style.display = "none"
        credits.style.display = "none"
        logout.style.display = "none"
        login.style.display = "block"
    }

    private showOptions() {
        const game = document.querySelector("#gameItem") as HTMLElement
        const highscore = document.querySelector("#highscore") as HTMLElement
        const credits = document.querySelector("#credits") as HTMLElement
        const logout = document.querySelector("#logout") as HTMLElement
        const login = document.querySelector("#login") as HTMLElement

        game.style.display = "block"
        highscore.style.display = "block"
        credits.style.display = "block"
        logout.style.display = "block"
        login.style.display = "none"
    }
}