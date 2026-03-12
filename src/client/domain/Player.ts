import mobs from "./mobs";
import {Coordinates} from "../../common/types.ts";

export default class Player extends mobs {

    static ID: number = 0;
    id: number;
    name: string;

    constructor(height: number, width: number, hp: number, coordinates: Coordinates, name: string) {
        super(height, width, hp, coordinates);
        this.id = Player.ID++;
        this.name = name
    }

}