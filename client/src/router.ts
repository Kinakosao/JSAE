import {readHighscores} from "./readJSON";

export default class Router {

    static routes: Record<string, any>
    static mainElement: HTMLElement

    static getPseudo() {
        return sessionStorage.getItem("pseudo")
    }

    static getRoomCode() {
        return sessionStorage.getItem("code")
    }

    static navigate(path: string, sendUsername?: (pseudo: string) => void) {

        const isTest = location.pathname.includes("test")

        if (path !== "login" && !this.getPseudo() && !isTest) {
            path = "login"

        }

        const route = this.routes[path]
        if (!route) return

        history.pushState({}, "", "/" + path)

        this.loadRoute(route, path, sendUsername)
    }

    static loadRoute(route: any, path?: string, sendUsername?: (pseudo: string) => void) {
        if (typeof route === "function") {
            route()
        } else {
            fetch(route)
                .then(res => res.text())
                .then(async html => {
                    this.mainElement.innerHTML = html

                    if (path === "login" && sendUsername) {
                        this.initLogin(sendUsername)
                    }
                    if (path === "highscore") {
                        const tbody = document.querySelector("#highscore-body") as HTMLElement

                        if (tbody) {
                            tbody.innerHTML = await readHighscores()
                        }
                    }
                })
        }
    }

    static init(sendUsername: (pseudo: string) => void) {
        const path = location.pathname.replace("/", "") || "login"
        this.updateHeader()
        this.navigate(path, sendUsername);

        window.addEventListener("popstate", () => {
            const path = location.pathname.replace("/", "")
            this.navigate(path, sendUsername)
        })
    }

    static initLogin(sendUsername: (pseudo: string) => void) {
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
            sendUsername(pseudo);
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
            popup.classList.add("hidden")
            popup.classList.remove("active")
        })

        confirmBtn.addEventListener("click", () => {
            const code = codeInput.value.trim().toLowerCase();

            if (!code) {
                alert("Veuillez entrer un code de partie")
                return
            }

            console.log("Rejoindre la partie :", code)
            sessionStorage.setItem("code", code)


            popup.classList.add("hidden")
            popup.classList.remove("active")

            this.updateHeader()
            this.navigate("game")
        })
    }

    static logout(sendUsername: (pseudo: string) => void) {
        sessionStorage.removeItem("pseudo")
        sessionStorage.removeItem("code")
        this.updateHeader()
        this.navigate("login", sendUsername);
    }

    static updateHeader() {
        const pseudo = this.getPseudo()

        const game = document.querySelector("#gameItem") as HTMLElement
        const highscore = document.querySelector("#highscore") as HTMLElement
        const credits = document.querySelector("#credits") as HTMLElement
        const logout = document.querySelector("#logout") as HTMLElement
        const login = document.querySelector("#login") as HTMLElement

        if (!pseudo) {
            game.style.display = "none"
            highscore.style.display = "none"
            credits.style.display = "none"
            logout.style.display = "none"

            login.style.display = "block"
        } else {
            game.style.display = "block"
            highscore.style.display = "block"
            credits.style.display = "block"
            logout.style.display = "block"

            login.style.display = "none"
        }
    }
}