import {type Coordinates} from "../../../common/types.ts";

interface PlayerInterface {
    name: string;
    position: Coordinates;
}

export default class Player implements PlayerInterface {

    name: string;
    position: Coordinates;

    constructor(name: string) {
        this.name = name
        this.position = {x: 0, y: 0};
    }

    getCenter = (): Coordinates => {
        return {x: this.position.x + 22.5, y: this.position.y + 45};
    }
}