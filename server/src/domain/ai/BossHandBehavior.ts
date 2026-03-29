import {AIBehavior} from './AIBehavior.ts';
import type {AIContext} from './AIContext.ts';
import {Coordinates2D, getNearestPlayer, Vector,} from '../../../../common/types.ts';
import Enemy from '../Enemy.ts';
import Player from '../Player.ts';
import type Entity from '../Entity.ts';

const HandState = {
    IDLE: 0,
    CHARGING: 1,
    RETURNING: 2,
    ENRAGED: 3,
};

type HandStateType = (typeof HandState)[keyof typeof HandState];

export default class BossHandBehavior extends AIBehavior {
    state: HandStateType = HandState.IDLE;
    targetPosition: Coordinates2D | null = null;
    initialPosition: Coordinates2D;

    chargeSpeed: number = 15;
    returnSpeed: number = 8;
    enragedSpeed: number = Player.BASE_SPEED * 0.67;

    idleTimer = 0;
    chargeDelay = 100;
    otherHandDead: boolean;

    constructor(initialPosition: Coordinates2D) {
        super();
        this.initialPosition = new Coordinates2D(
            initialPosition.x,
            initialPosition.y
        );
        this.idleTimer = Math.floor(Math.random() * 60);
        this.otherHandDead = false;
    }

    deadOtherEnd() {
        this.otherHandDead = true;
    }

    update(context: AIContext): void {
        const owner = context.owner as Enemy;
        if (this.state !== HandState.ENRAGED && this.otherHandDead) {
            this.state = HandState.ENRAGED;
        }

        switch (this.state) {
            case HandState.IDLE:
                this.idleTimer++;
                if (this.idleTimer >= this.chargeDelay) {
                    const target = getNearestPlayer(owner, context.players);
                    if (target) {
                        this.targetPosition = Coordinates2D.fromCoordinates(
                            target.getCenter()
                        );
                        this.state = HandState.CHARGING;
                        this.idleTimer = 0;
                    }
                }
                this.moveTo(owner, this.initialPosition, 2);
                break;

            case HandState.CHARGING:
                if (this.targetPosition) {
                    const reached = this.moveTo(
                        owner,
                        this.targetPosition,
                        this.chargeSpeed
                    );
                    if (reached) {
                        this.state = HandState.RETURNING;
                    }
                } else {
                    this.state = HandState.RETURNING;
                }
                break;

            case HandState.RETURNING:
                const reachedHome = this.moveTo(
                    owner,
                    this.initialPosition,
                    this.returnSpeed
                );
                if (reachedHome) {
                    this.state = HandState.IDLE;
                }
                break;

            case HandState.ENRAGED:
                const target = getNearestPlayer(owner, context.players);
                if (target) {
                    this.moveTo(
                        owner,
                        Coordinates2D.fromCoordinates(target.getCenter()),
                        this.enragedSpeed
                    );
                }
                break;
        }
    }

    private moveTo(owner: Entity, target: Coordinates2D, speed: number): boolean {
        const dist = owner.position.getDistanceFrom(target);
        if (dist < speed) {
            owner.position.x = target.x;
            owner.position.y = target.y;
            return true;
        }

        const dir = new Vector(
            target.x - owner.position.x,
            target.y - owner.position.y
        )
            .normalize()
            .multiply(speed);

        owner.applyVector(dir);
        return false;
    }
}
