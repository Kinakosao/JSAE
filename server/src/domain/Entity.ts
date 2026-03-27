import {
    type Coordinates,
    Coordinates2D,
    type Dimensions,
    type DimensionsAndOffset,
    Vector
} from "../../../common/types.ts";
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

    protected constructor(
        dimensionsInfo: DimensionsAndOffset | Dimensions,
        coordinates: Coordinates,
        vectors?: Vector
    ) {
        this.position = new Coordinates2D(coordinates.x, coordinates.y);
        this.direction = vectors || new Vector(0, 0);

        if ("offset" in dimensionsInfo) {
            this.dimensions = dimensionsInfo.dimensions;
            this.hitbox = new Hitbox(this.position, dimensionsInfo.dimensions, dimensionsInfo.offset);
        } else {
            this.dimensions = dimensionsInfo;
            this.hitbox = new Hitbox(this.position, dimensionsInfo);
        }

        this.isDead = false;
    }

    setCoordinates({x, y}: { x: number, y: number }) {
        this.position = Coordinates2D.fromCoordinates({x, y})
    }

    setVectors(vector: Vector) {
        this.direction = vector;
    }

    applyVector(vector?: Vector): void {
        if (vector) {
            this.direction = vector;
        }
        this.position.applyVector(this.direction, this.dimensions);
        this.relocateHitbox();
    }

    isColliding(other: Entity): boolean {
        return this.hitbox.isColliding(other.hitbox);
    }

    abstract applyDamage(damage: number): void;

    abstract recoil(other: Entity): void;

    getHitboxCenter(): Coordinates2D {
        return this.hitbox.getCenter();
    }

    getCenter(): Coordinates {
        return {x: this.position.x + this.dimensions.width / 2, y: this.position.y + this.dimensions.height / 2};
    }

    fromCenter(target: Coordinates): Coordinates2D {
        return new Coordinates2D(target.x - this.dimensions.width / 2, target.y - this.dimensions.height / 2);
    }

    relocateHitbox() {
        this.hitbox.relocate(this.position);
    }

    destroy(): void {
        this.isDead = true;
        this.setCoordinates({x: -1000, y: -1000});
        this.direction = new Vector(0, 0);
        this.relocateHitbox();
    }
}
