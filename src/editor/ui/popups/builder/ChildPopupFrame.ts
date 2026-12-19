import {PopupBuilder} from "./PopupBuilder";
import {Editor} from "../../../Editor";
import {EditorInlinePopupFrame, PopupAnchor} from "./EditorInlinePopupFrame";

/**
 * Popup attached to the one of another frame, opened next to it: a submenu, a preview of the selected element...
 * <p>
 * A popup has a single child at a time, so opening one replaces the previous one. A child can have a child of its own.
 * <p>
 * By default, the focus stays where it is, which suits a popup that only shows something. One the user interacts with
 * takes it with {@link captureFocus}: Escape and the left arrow then close it and give the focus back to the parent.
 *
 * <pre>
 * new ChildPopupFrame(editor, parentFrame, builder, rowElement).captureFocus().open();
 * </pre>
 *
 * @author Atzitz Amos
 * @date 12/17/2026
 * @since 1.0.0
 */
export class ChildPopupFrame extends EditorInlinePopupFrame {
    /**
     * @param row the element of the parent popup the top of this one is aligned with, such as the selected row of a
     * list. Null for the parent popup itself
     */
    public constructor(private readonly editor: Editor,
                       private readonly parent: EditorInlinePopupFrame,
                       builder: PopupBuilder,
                       private readonly row: HTMLElement | null = null) {
        super(builder);
    }

    /**
     * Opens the popup next to its parent. Does nothing if the parent is closed, which it may well be by the time
     * the content of its child is ready.
     */
    public open(): this {
        if (this.disposed || this.parent.getPopup() === null) return this;

        this.parent.setChild(this);
        this.show();
        return this;
    }

    public close(): void {
        this.hide();
    }

    protected getEditor(): Editor {
        return this.editor;
    }

    protected computeAnchor(layerBounds: DOMRect): PopupAnchor {
        const parentElement = this.parent.getPopup()!.getUnderlyingElement();
        const parentBounds = parentElement.getBoundingClientRect();
        const rowBounds = this.row?.isConnected ? this.row.getBoundingClientRect() : parentBounds;

        return {
            x: rowBounds.left - layerBounds.left,
            top: rowBounds.top - layerBounds.top,
            bottom: rowBounds.bottom - layerBounds.top,
            beside: {
                left: parentBounds.left - layerBounds.left,
                right: parentBounds.right - layerBounds.left
            }
        };
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (event.key === "ArrowLeft" && !ChildPopupFrame.usesArrowKeys(event.target)) {
            event.preventDefault();
            event.stopPropagation();
            this.hide();
            return;
        }
        super.onKeyDown(event);
    }

    protected restoreFocus(): void {
        const popup = this.parent.getPopup();
        if (popup !== null) popup.focus();
        else super.restoreFocus();
    }

    private static usesArrowKeys(target: EventTarget | null): boolean {
        return target instanceof HTMLElement
            && (target.isContentEditable || target.matches("input, textarea, select"));
    }
}
