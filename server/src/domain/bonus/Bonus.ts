import {type Coordinates, Coordinates2D, type Dimensions} from "../../../../common/types.ts";
import type {AIBehavior} from "../ai/AIBehavior.ts";
import {DefaultBehavior} from "../ai/DefaultBehavior.ts";
import Entity from "../Entity.ts";
import type Player from "../Player.ts";

export default abstract class Bonus extends Entity {

    static DIMENSIONS: Dimensions = {width: 30, height: 30}

    abstract efficiency: number;
    abstract duration: number;
    abstract spawnRate: number;
    asset: string;
    abstract texture: string;

    behavior: AIBehavior;

    abstract applyBonus(player: Player): void;

    abstract clearEffect(player: Player): void

    static fromCenter(center: Coordinates2D, dimensions: Dimensions): Coordinates2D {
        return new Coordinates2D(center.x - dimensions.width / 2, center.y - dimensions.height / 2);
    }

    protected constructor(position: Coordinates) {
        super(Bonus.DIMENSIONS, Bonus.fromCenter(Coordinates2D.fromCoordinates(position), Bonus.DIMENSIONS));
        this.behavior = new DefaultBehavior();
        this.asset = 'bonus';
    }

    ApplyBonusDuration(bonus: Bonus): Bonus {
        console.log(bonus.duration)
        bonus.duration+=this.duration
        console.log(bonus.duration)
        return bonus;
    }

    move(players: Player[], deltaTime: number) {
        if (this.isDead) return;
        const context = {owner: this, players, deltaTime};
        this.behavior.update(context);
    }

    checkCollision(player: Player[]) {
        player.forEach((p) => {
            if (p.isColliding(this)) {
                p.addBonus(this);
                this.destroy();
            }
        });
    }

    isOver() {
        return this.duration <= 0;
    }
}