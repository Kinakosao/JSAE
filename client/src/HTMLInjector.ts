import {gameViewDimensions, uiDimensions} from "../../common/constant.ts";
import {readHighscores} from "./jsonReader.ts";
import type {SessionStorage} from "./SessionStorage.ts";
import type Router from "./Router.ts";

export class HTMLInjector {

    private main: HTMLElement;

    constructor() {
        this.main = document.querySelector('#main')!;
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

    displayGameOver(): Promise<string> {
        return fetch('/sub-html/game-over.html')
            .then(res => res.text());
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

    displayLogin(storage: SessionStorage, router: Router, sendUsername: (username: string) => void) {
        fetch('/sub-html/login.html')
            .then(res => res.text())
            .then(html => {
                this.injectIntoMain(html);
                const form = document.querySelector("form") as HTMLFormElement;
                form.addEventListener("submit", (e) => {
                    e.preventDefault();
                    const pseudoInput = document.querySelector("#pseudo") as HTMLInputElement;
                    storage.setPseudo(pseudoInput.value);
                    sendUsername(pseudoInput.value);
                    router.navigate("game");
                });
            });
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