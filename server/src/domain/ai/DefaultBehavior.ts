import {AIBehavior} from "./AIBehavior.ts";
import type {AIContext} from "./AIContext.ts";
import {Vector} from "../../../../common/types.ts";
import {SCROLL_SPEED} from "../../../../common/constant.ts";

export class DefaultBehavior extends AIBehavior {

    constructor() {
        super();
    }

    update(context: AIContext): void {
        const owner = context.owner;
        owner.applyVector(new Vector(-SCROLL_SPEED, 0));
    }
}