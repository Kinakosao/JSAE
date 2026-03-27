import {gameViewDimensions, uiDimensions} from "../../common/constant.ts";
import type {SessionStorage} from "./SessionStorage.ts";
import {readHighscores} from "./jsonReader.ts";

export default class OldRouter {

    routes: Map<string, string | (() => void)>;
    main: HTMLElement;
    storage: SessionStorage;
    path: string = "login";
    sendUsername: (username: string) => void;

    constructor(startGame: () => void, storage: SessionStorage, sendUsername: (username: string) => void) {
        // Explicitly tell TypeScript the values can be strings OR functions
        this.routes = new Map<string, string | (() => void)>([
            ['game', () => {
                this.displayCanvas();
                startGame();
            }],
            ['login', '/sub-html/login.html'],
            ['highscore', '/sub-html/highscore.html'],
            ['credits', '/sub-html/credits.html']
        ]);

        this.main = document.querySelector("#main")!;
        this.storage = storage;
        this.sendUsername = sendUsername;
    }

    navigate(path: string) {
        this.path = path;

        // Safety check: redirect to login if no pseudo and trying to play
        if (this.shouldRedirect()) {
            this.path = "login";
        }

        const route = this.routes.get(this.path);
        if (!route) return;

        history.pushState({}, "", "/" + this.path);
        this.loadRoute(route);
    }

    loadRoute(route: any) {
        if (typeof route === "function") {
            route();
            this.updateHeader();
            return;
        }

        fetch(route)
            .then(res => res.text())
            .then(async html => {
                this.main.innerHTML = html;
                this.updateHeader();

                // INITIALIZE SPECIFIC VIEWS AFTER HTML IS LOADED
                if (this.path === "login") {
                    this.initLogin();
                } else if (this.path === "highscore") {
                    this.displayHighscores();
                }
            });
    }

    init() {
        this.path = location.pathname.replace("/", "") || "login"
        this.updateHeader()
        this.navigate(this.path);

        window.addEventListener("popstate", () => {
            const path = location.pathname.replace("/", "")
            this.navigate(path)
        })
    }

    initLogin() {
        const form = document.querySelector("form") as HTMLFormElement
        const input = document.querySelector("input[name='pseudo']") as HTMLInputElement

        const joinButton = document.querySelector("#join-button") as HTMLButtonElement
        const popup = document.querySelector("#join-popup") as HTMLElement
        const confirmBtn = document.querySelector("#join-confirm") as HTMLButtonElement
        const cancelBtn = document.querySelector("#join-cancel") as HTMLButtonElement
        const codeInput = document.querySelector("#game-code") as HTMLInputElement

        form.addEventListener("submit", (e) => {
            e.preventDefault()

            const pseudo = input.value.trim().toLowerCase();
            if (!pseudo) return

            sessionStorage.setItem("pseudo", pseudo)
            this.updateHeader()
            this.sendUsername(pseudo);
            this.navigate("game")
        })

        joinButton.addEventListener("click", () => {
            const pseudo = input.value.trim()

            if (!pseudo) {
                alert("Veuillez entrer un pseudo")
                return
            }

            sessionStorage.setItem("pseudo", pseudo)

            popup.classList.remove("hidden")
            popup.classList.add("active")
        })

        cancelBtn.addEventListener("click", () => {
            this.handleCancel(popup);
        })

        confirmBtn.addEventListener("click", () => {
            this.handleConfirm(codeInput.value.trim().toLowerCase(), popup);
        })
    }

    logout() {
        sessionStorage.removeItem("pseudo");
        sessionStorage.removeItem("code");
        this.updateHeader();
        this.navigate("login");
    }

    updateHeader() {
        const pseudo = this.storage.getPseudo()
        if (pseudo) {
            this.showOptions();
            return;
        }
        this.hideOptions();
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

    displayGameOver(content: string) {
        this.main.innerHTML = content;
    }

    shouldRedirect(): boolean {
        const isTest = location.pathname.includes("test")
        return !((this.storage.getPseudo() || isTest) && this.hasARouteForCurrentPath());

    }

    hasARouteForCurrentPath(): boolean {
        return Object.keys(this.routes).some(route => route === this.path);
    }

    private handleCancel(popup: HTMLElement) {
        popup.classList.add("hidden");
        popup.classList.remove("active");
    }

    private handleConfirm(code: string, popup: HTMLElement) {

        if (!code) {
            alert("Veuillez entrer un code de partie");
            return;
        }

        console.log("Rejoindre la partie :", code);
        sessionStorage.setItem("code", code);


        popup.classList.add("hidden");
        popup.classList.remove("active");

        this.updateHeader();
        this.navigate("game");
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

    private async displayHighscores() {
        const results: HTMLElement = document.querySelector("#highscore-body")!;
        results.innerHTML = await readHighscores();
    }

}