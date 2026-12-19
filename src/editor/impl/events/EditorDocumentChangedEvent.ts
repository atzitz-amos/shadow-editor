import {EditorEventBase} from "../../../core/events/EditorEventBase";
import {Editor} from "../../Editor";
import {DocumentView} from "../../core/document/view/DocumentView";
import {Document} from "../../core/document/Document";
import {EventSubscriber} from "../../../core/events/EventSubscriber";
import {EventBase} from "../../../core/events/EventBase";
import { BubbleDirection } from "../../../core/events/BubbleDirection";
import {VisibleEditor} from "../../VisibleEditor";

/**
 *
 * @author Atzitz Amos
 * @date 8/30/2026
 * @since 1.0.0
 */
export class EditorDocumentChangedEvent implements EventBase {
    public static readonly SUBSCRIBER = EventSubscriber.create(this);

    constructor(private editor: VisibleEditor, private readonly oldDocument: Document, private readonly newDocument: DocumentView) {
    }

    getBubbleDirection(): BubbleDirection {
        return BubbleDirection.BUBBLE_BOTH;
    }

    getEditor(): VisibleEditor {
        return this.editor;
    }

    getOldDocument(): Document {
        return this.oldDocument;
    }

    getNewDocumentView(): DocumentView {
        return this.newDocument;
    }

    getNewDocument(): Document {
        return this.newDocument.getDocument();
    }
}
