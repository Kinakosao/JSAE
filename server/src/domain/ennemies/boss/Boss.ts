import Enemy from "../../Enemy.ts";
import rightHandBoss from "./leftHandBoss.ts";
import bodyBoss from "./bodyBoss.ts";
import leftHandBoss from "./leftHandBoss.ts";

export default class Boss {
    body:bodyBoss;
    righHand:rightHandBoss;
    leftHand:leftHandBoss;

    constructor(){
        this.body = new bodyBoss();
        this.leftHand = new leftHandBoss();
        this.righHand = new rightHandBoss();
        
    }

    getParts(): Enemy[] {
        return [this.body, this.leftHand, this.righHand];
    }
}