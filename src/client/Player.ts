import type {Coordinates} from "../common/types";

export default class Player {
    static ID_COUNTER = 0;
    id: number;
    name: string;
    coordinates: Coordinates;

    constructor(name: string, coordinates: Coordinates) {
        this.id = Player.ID_COUNTER;
        Player.ID_COUNTER++;
        this.name = name;
        this.coordinates = coordinates;
    }
}