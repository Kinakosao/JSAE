import {type Coordinates, Coordinates2D, type Dimensions, Vector} from "../../../common/types.ts";
import Hitbox from "./Hitbox.ts";

interface EntityInterface {
    dimensions: Dimensions
    coordinates: Coordinates
    direction: Vector;
    hitbox: Hitbox;
    setCoordinates: (coordinates: {x: number, y: number}) => void;
    setVectors: (vector: Vector) => void;
}

export default class Entity implements EntityInterface{
    dimensions: Dimensions
    coordinates: Coordinates2D
    direction: Vector;
    hitbox: Hitbox;

    constructor(dimensions: Dimensions, coordinates: Coordinates2D, vectors?: Vector) {
        this.dimensions = dimensions;
        this.coordinates = coordinates;
        this.direction = vectors || new Vector(0, 0);
        this.hitbox = new Hitbox(this.coordinates, dimensions);
    }


    setCoordinates({x, y}: { x: number, y: number}) {
        this.coordinates = new Coordinates2D(x, y);
    }

    setVectors(vector: Vector) {
        this.direction = vector;
    }

    applyVector(): void {
        this.coordinates.applyVector(this.direction, this.dimensions);
    }
}
