export default class Router {

    static routes: Record<string, any>
    static mainElement: HTMLElement

    static navigate(path: string) {

        const route = this.routes[path]

        if (!route) return

        if (typeof route === "function") {
            route()
        } else {
            fetch(route)
            .then(res => res.text())
            .then(html => {
                this.mainElement.innerHTML = html
            })
        }
    }

}