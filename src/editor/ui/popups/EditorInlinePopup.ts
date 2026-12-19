import {InlinePopup} from "./InlinePopup";
import {HTMLUtils} from "../../../core/utils/HTMLUtils";
import {EditorKeysHelper} from "../../core/keycontext/EditorKeysHelper";
import {CloseOn} from "../../../core/ui/api/Closeable";
import {UIComponentMixin} from "../../../core/ui/engine/components/UIComponent";
import {Measurable} from "../../../core/ui/engine/mixins/Measurable";
import {VisibleEditor} from "../../VisibleEditor";

/**
 *
 * @author Atzitz Amos
 * @date 6/1/2026
 * @since 1.0.0
 */
export abstract class EditorInlinePopup extends UIComponentMixin(Measurable) implements InlinePopup {
    protected isOpen = false;
    private disposedCallback: (() => void) | null = null;

    protected constructor(protected editor: VisibleEditor, className: string, private closeOn: CloseOn) {
        super(HTMLUtils.createDiv("editor-popup " + className));

        this.getUnderlyingElement().addEventListener("wheel", e => e.stopPropagation(), {passive: true});
    }

    close(): void {
        if (!this.isOpen) {
            throw new Error("Popup is not open");
        }
        this.dispose();
    }

    dispose(): void {
        if (this.isDisposed()) return;

        EditorKeysHelper.notifyClosed(this);
        this.isOpen = false;
        super.dispose();

        this.disposedCallback?.();
    }

    /**
     * Called once the popup is disposed, whoever disposed it: its owner, or a {@link CloseOn} flag it was
     * opened with.
     */
    setOnDisposed(callback: (() => void) | null): void {
        this.disposedCallback = callback;
    }

    open(x: number, y: number, closeOn: CloseOn = this.closeOn): void {
        if (this.isOpen) {
            throw new Error("Popup is already open");
        }
        this.isOpen = true;
        this.editor.getView().getLayers().getPopupLayer().addChild(this);
        this.draw();

        this.getUnderlyingElement().style.left = HTMLUtils.px(x);
        this.getUnderlyingElement().style.top = HTMLUtils.px(y);

        EditorKeysHelper.closeOn(this, closeOn);
    }

    move(x: number, y: number) {
        if (!this.isOpen) {
            throw new Error("Popup is not open");
        }
        this.getUnderlyingElement().style.left = HTMLUtils.px(x);
        this.getUnderlyingElement().style.top = HTMLUtils.px(y);
    }

    /** Takes the keyboard focus. Override to give it to a part of the popup instead. */
    focus(): void {
        this.getUnderlyingElement().focus();
    }

    getHeight(): number {
        if (!this.isOpen) {
            throw new Error("Popup is not open");
        }
        return this.getUnderlyingElement().offsetHeight;
    }

    getWidth(): number {
        if (!this.isOpen) {
            throw new Error("Popup is not open");
        }
        return this.getUnderlyingElement().offsetWidth;
    }

    measure(): DOMRect {
        if (this.isOpen) {
            return this.getUnderlyingElement().getBoundingClientRect();
        }
        return super.measure(this.editor.getView().getLayers().getPopupLayer());
    }

    isInBound(x: number, y: number, delta: number): boolean {
        if (!this.isOpen) {
            return false;
        }
        const rect = this.getUnderlyingElement().getBoundingClientRect();
        return x >= rect.left - delta && x <= rect.right + delta && y >= rect.top - delta && y <= rect.bottom + delta;
    }
}
