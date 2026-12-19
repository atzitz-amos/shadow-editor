import {EventSubscriber} from "../../../core/events/EventSubscriber";
import {VisibleEditor} from "../../VisibleEditor";
import {EventBase} from "../../../core/events/EventBase";
import { BubbleDirection } from "../../../core/events/BubbleDirection";

/**
 * Fired when the editor is first attached to an html component
 *
 * @author Atzitz Amos
 * @date 10/22/2025
 * @since 1.0.0
 */
export class EditorAttachedEvent implements EventBase {
    public static readonly SUBSCRIBER = EventSubscriber.create(this);

    constructor(private editor: VisibleEditor, private root: HTMLElement) {
    }

    getBubbleDirection(): BubbleDirection {
        return BubbleDirection.BUBBLE_BOTH;
    }

    getEditor(): VisibleEditor {
        return this.editor;
    }

    getRoot(): HTMLElement {
        return this.root;
    }
}
