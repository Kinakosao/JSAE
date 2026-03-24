import {clearInterval} from "node:timers";

export class GameLoop {

    id: NodeJS.Timeout | undefined;
    interval: number;
    callback: () => void;
    isRunning: boolean;

    constructor(interval: number, callback?: () => void) {
        this.interval = interval;
        this.callback = callback!;
        this.isRunning = false;
        this.id = undefined;
    }

    enable() {
        if (this.isRunning) return;
        this.id = setInterval(this.callback, this.interval);
        this.isRunning = true;
    }

    disable() {
        if (!this.isRunning) return;
        clearInterval(this.id);
        this.isRunning = false;
    }

    reset() {
        this.disable();
        this.enable();
    }
    setInterval(ms:number){
        this.interval=ms;
        this.reset();   
    }
    
}