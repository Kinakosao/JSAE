import {type Coordinates, Coordinates2D, type Dimensions, Vector} from "../../../common/types.ts";
import Hitbox from "./Hitbox.ts";

interface EntityInterface {
    dimensions: Dimensions
    position: Coordinates
    direction: Vector;
    hitbox: Hitbox;
    setCoordinates: (coordinates: { x: number, y: number }) => void;
    setVectors: (vector: Vector) => void;
}

export default abstract class Entity implements EntityInterface {
    dimensions: Dimensions
    position: Coordinates2D
    direction: Vector;
    hitbox: Hitbox;
    isDead: boolean;

    protected constructor(dimensions: Dimensions, coordinates: Coordinates, vectors?: Vector) {
        this.dimensions = dimensions;
        this.position = new Coordinates2D(coordinates.x, coordinates.y);
        this.direction = vectors || new Vector(0, 0);
        this.hitbox = new Hitbox(this.position, dimensions);
        this.isDead = false;
    }


    setCoordinates({x, y}: { x: number, y: number }) {
        this.position = Coordinates2D.fromCoordinates({x,y})
    }

    setVectors(vector: Vector) {
        this.direction = vector;
    }

    applyVector(vector?: Vector): void {
        if (vector) {
            this.direction = vector;
        }
        this.position.applyVector(this.direction, this.dimensions);
    }

    isColliding(other: Entity): boolean {
        return this.hitbox.isColliding(other.hitbox);
    }

    abstract applyDamage(damage: number): void;

    abstract recoil(other: Entity): void;

    getHitboxCenter(): Coordinates2D {
        return this.hitbox.getCenter();
    }

    relocateHitbox(){
        this.hitbox.origin = this.position;
    }
}
