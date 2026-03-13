import {Coordinates, Vector} from "../../common/types.ts";

export default class entity {
    width: number
    height: number
    coordinates: Coordinates
    vector: Vector;

    constructor(height: number, width: number, coordinates: Coordinates, vectors?: Vector) {
        this.width = width
        this.height = height
        this.coordinates = coordinates;
        this.vector = vectors || new Vector(0, 0);
    }

    setCoordinates({x, y}: { x: number, y: number}) {
        this.coordinates = new Coordinates(x, y);
    }

    setVectors(vector: Vector) {
        this.vector = vector;
    }
}
