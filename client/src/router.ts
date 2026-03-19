export default class Router {

    static routes: Record<string, any>
    static mainElement: HTMLElement

    static getPseudo() {
        return sessionStorage.getItem("pseudo")
    }

    static navigate(path: string) {

        const isTest = location.pathname.includes("test")

        if (path !== "login" && !this.getPseudo() && !isTest) {
            path = "login"
            
        }

        const route = this.routes[path]
        if (!route) return

        history.pushState({}, "", "/" + path)

        this.loadRoute(route, path)
    }

    static loadRoute(route: any, path?: string) {
        if (typeof route === "function") {
            route()
        } else {
            fetch(route)
                .then(res => res.text())
                .then(html => {
                    this.mainElement.innerHTML = html

                    if (path === "login") {
                        this.initLogin()
                    }
                })
        }
    }

    static init() {
        const path = location.pathname.replace("/", "") || "login"
        this.updateHeader()
        this.navigate(path)

        window.addEventListener("popstate", () => {
            const path = location.pathname.replace("/", "")
            this.navigate(path)
        })
    }

    static initLogin() {
        const form = document.querySelector("form") as HTMLFormElement
        const input = document.querySelector("input[name='pseudo']") as HTMLInputElement

        form.addEventListener("submit", (e) => {
            e.preventDefault()

            const pseudo = input.value.trim()
            if (!pseudo) return

            sessionStorage.setItem("pseudo", pseudo)
            this.updateHeader()
            this.navigate("game")
        })
    }

    static logout() {
        sessionStorage.removeItem("pseudo")
        this.updateHeader()
        this.navigate("login")
    }


    static updateHeader() {
    const pseudo = this.getPseudo()

    const game = document.querySelector("#game") as HTMLElement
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