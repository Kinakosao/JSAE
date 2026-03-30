import type {SessionStorage} from "./SessionStorage.ts";
import {HTMLInjector} from "./HTMLInjector.ts";
import type {ClientSocketManager} from "./ClientSocketManager.ts";

type RouteAction = string | (() => void);

class Route {
    path: string;
    action: RouteAction;

    constructor(path: string, action: RouteAction) {
        this.path = path;
        this.action = action;
    }

    callAction() {
        if (this.action instanceof Function) {
            this.action();
            return;
        }
    }
}

export default class Router {

    private readonly routes: Route[];
    private readonly storage: SessionStorage;
    private readonly sendGameStop: () => void;
    private readonly sendGameStart: () => void;
    private currentPath: string = 'login';
    private injector: HTMLInjector;

    constructor(sendGameStart: () => void, sendGameStop: () => void, storage: SessionStorage, socketManager: ClientSocketManager) {
        this.storage = storage;
        this.routes = this.createRoutes(sendGameStart);
        this.injector = new HTMLInjector(socketManager);
        this.sendGameStop = sendGameStop;
        this.sendGameStart = sendGameStart;
        this.initHeaderListeners();
    }

    private initHeaderListeners() {
        document.querySelector("#gameItem")!
            .addEventListener("click", () => this.navigate("start-game"));

        document.querySelector("#login")!
            .addEventListener("click", () => this.navigate("login"));

        document.querySelector("#highscore")!
            .addEventListener("click", () => this.navigate("highscore"));

        document.querySelector("#credits")!
            .addEventListener("click", () => this.navigate("credits"));

        document.querySelector("#logout")!
            .addEventListener("click", () => this.logout());
    }

    navigate(path: string) {
        this.currentPath = path;

        if (this.userIsForbidden()) {
            this.currentPath = "login";
            this.navigate("login");
            return;
        }

        const route = this.getRoute(path);
        if (!route) return;

        history.pushState({}, "", "/" + path);
        this.loadPage(route);
    }

    async init() {
        const path = location.pathname.replace("/", "") || "login";
        this.navigate(path);
    }

    restartGame() {
        this.currentPath = "game";
        this.sendGameStart();
        this.injector.displayCanvas();
        this.injector.updateHeader(true);
    }

    gameOver(kills: number, time: number) {
        this.injector.displayGameOver()
            .then(html => {
                this.injector.injectIntoMain(html);

                 const killElement = document.querySelector("#kills");
                if (killElement) {
                killElement.textContent = `Kills : ${kills}`;

                const timeElement = document.querySelector("#time");
                if (timeElement) {
                timeElement.textContent = `Temps : ${time}`;
}
            }
                const restartBtn = document.querySelector("#restart-btn")!;
                restartBtn.addEventListener("click", () => {
                    this.restartGame();
                });
            });
    }

    logout() {
        this.storage.clear();
        this.injector.updateHeader(false);
        this.navigate("login");
        this.sendGameStop();
    }

    createRoutes(startGame: () => void): Route[] {
        return [new Route('game', () => {
            this.injector.displayCanvas();
            startGame();
        }),
            new Route('login', '/sub-html/login.html'),
            new Route('highscore', '/sub-html/highscore.html'),
            new Route('credits', '/sub-html/credits.html'),
            new Route('start-game', '/sub-html/start-game.html')
        ];
    }

    getRoute(path: string): Route | undefined {
        return this.routes.find(route => route.path === path);
    }

    userIsForbidden() {
        if (this.currentPath === "login" || this.currentPath === "test") return false;
        const pseudo = this.storage.getPseudo();
        return !pseudo;
    }

    loadPage(route: Route) {
        switch (route.path) {
            case 'game':
                this.restartGame();
                requestAnimationFrame(() => {
                    route.callAction();
                    this.injector.updateHeader(true);
                });
                break;
            case 'login':
                this.injector.updateHeader(false);
                this.injector.displayLogin(this.storage, this);
                this.sendGameStop();
                break;
            case 'highscore':
                this.injector.updateHeader(true);
                this.injector.displayHighscores();
                this.sendGameStop();
                break;
            case 'credits':
                this.injector.updateHeader(true);
                this.injector.displayCredits();
                this.sendGameStop();
                break;
            case 'start-game':
                this.injector.updateHeader(true);
                this.injector.displayStartGame(this);
                this.sendGameStop();
                break;
        }
    }

    loadRoomCode(code: string){
        this.injector.injectRoomCode(code);
    }
}