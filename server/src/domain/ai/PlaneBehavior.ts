import {AIBehavior} from "./AIBehavior.ts";
import type { AIContext } from "./AIContext.ts";
import AIAction from "./AIAction.ts";
import {Vector} from "../../../../common/types.ts";
import {canvasDimensions, SCROLL_SPEED} from "../../../../common/constant.ts";
import Projectile from "../Projectile.ts";
import type {Plane} from "../ennemies/Plane.ts";

export default class PlaneBehavior extends AIBehavior {

    static PLANE_SPEED = SCROLL_SPEED * 3;
    bomb: Projectile = new Projectile({x: 0, y: 0}, new Vector(0, 1), 1, false);

    actions: AIAction[] = Array.of<AIAction>(
        new AIAction(new Vector(-PlaneBehavior.PLANE_SPEED, 0)),
        new AIAction(new Vector(-PlaneBehavior.PLANE_SPEED, 0), [Projectile.copyOf(this.bomb)]),
        new AIAction(new Vector(PlaneBehavior.PLANE_SPEED, 0)),
        new AIAction(new Vector(PlaneBehavior.PLANE_SPEED, 0), [Projectile.copyOf(this.bomb)]),

    );
    justShot = false;

    update(context: AIContext): void {
        const action = this.determineAction(context);
        action.apply(context.owner);
    }

    private determineAction(context: AIContext): AIAction {
        const owner: Plane = (context.owner as Plane);

        if (this.isOverAnyPlayer(owner, context.players, PlaneBehavior.PLANE_SPEED) && !this.justShot) {
            this.justShot = true;
            if (owner.isGoingLeft)
                return this.actions[1];
            return this.actions[3];
        }

        this.justShot = false;

        if (this.isToCloseToRightEdge(owner))
            owner.goingLeft();
        else if (this.isTooCloseToLeftEdge(owner))
            owner.goingRight();

        if(owner.isGoingLeft)
            return this.actions[0];

        return this.actions[2];
    }

    private isToCloseToRightEdge(owner: any): boolean {
        return owner.position.x >= canvasDimensions.width - owner.dimensions.width - 30;
    }

    private isTooCloseToLeftEdge(owner: any): boolean {
        return owner.position.x <= 30;
    }
}