import {EventSubscriber} from "../../../../core/events/EventSubscriber";
import {EditorEventBase, VisibleEditorEventBase} from "../../../../core/events/EditorEventBase";
import {Caret} from "../Caret";
import {LogicalPosition} from "../../coordinate/LogicalPosition";

/**
 * Fired whenever the caret is moved
 *
 * @author Atzitz Amos
 * @date 10/22/2025
 * @since 1.0.0
 */
export class CaretMovedEvent extends VisibleEditorEventBase {
    public static readonly SUBSCRIBER = EventSubscriber.create(this);

    constructor(private caret: Caret, private oldPos: LogicalPosition, private newPos: LogicalPosition, private readonly flags: number) {
        super(caret.editor);
    }

    getMovementFlags(): number {
        return this.flags;
    }

    getCaret(): Caret {
        return this.caret;
    }

    getOldPosition(): LogicalPosition {
        return this.oldPos;
    }

    getNewPosition(): LogicalPosition {
        return this.newPos;
    }
}
