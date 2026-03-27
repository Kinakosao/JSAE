export class SessionStorage {

    getPseudo() {
        return sessionStorage.getItem("pseudo");
    }

    getRoomCode() {
        return sessionStorage.getItem("code");
    }

    clear(){
        sessionStorage.clear();
    }

    setPseudo(pseudo: string) {
        sessionStorage.setItem("pseudo", pseudo);
    }

    setRoomCode(code: string) {
        sessionStorage.setItem("code", code);
    }
}