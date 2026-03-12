import Coordinates from "../../common/types.ts";

export default class entity {
    width: number
    height: number
    coordinates: Coordinates
    speed: number

    constructor(height: number, width: number, coordinates: Coordinates, speed?: number) {
        this.width = width
        this.height = height
        this.coordinates = coordinates;
        this.speed = speed || 0;
    }

    setCoordinates({x, y}: { x: number, y: number}) {
        this.coordinates = new Coordinates(x, y);
    }

}
