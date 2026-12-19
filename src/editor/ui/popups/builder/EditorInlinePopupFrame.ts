import {PopupBuilder} from "./PopupBuilder";
import {EditorInlinePopup} from "../EditorInlinePopup";
import {CloseOn} from "../../../../core/ui/api/Closeable";
import {PopupMenu} from "../../../../core/ui/lib/menu/impl/PopupMenu";
import {VisibleEditor} from "../../../VisibleEditor";

/**
 * What a popup is positioned against, in the popup layer's own local coordinate space.
 */
export type PopupAnchor = {
    x: number,
    top: number,
    bottom: number,
    /**
     * Puts the popup next to these edges, its top aligned with `top`, rather than below or above the anchor:
     * on the right, flipped to the left when there isn't enough room. `x` and `bottom` are then ignored.
     */
    beside?: { left: number, right: number }
}

/**
 * @author Atzitz Amos
 * @date 6/1/2026
 */
export abstract class EditorInlinePopupFrame {
    protected showDelay = 0;
    protected disposed = false;

    private showTimer: ReturnType<typeof setTimeout> | null = null;
    private popup: EditorInlinePopup | null = null;
    private child: EditorInlinePopupFrame | null = null;
    private shouldCaptureFocus = false;
    private closeOnFlags: CloseOn = CloseOn.ESCAPE;

    protected constructor(protected readonly builder: PopupBuilder) {
    }

    public getPopup(): EditorInlinePopup | null {
        return this.popup;
    }

    public delayed(delayMs: number): this {
        if (delayMs < 0) {
            throw new Error("Popup delay cannot be negative");
        }
        this.showDelay = delayMs;
        return this;
    }

    /**
     * When enabled, opening the popup forces focus onto it and installs a keydown listener
     * (see {@link onKeyDown}) that by default closes the popup on Escape.
     */
    public captureFocus(capture: boolean = true): this {
        this.shouldCaptureFocus = capture;
        return this;
    }

    /**
     * The {@link CloseOn} flags the popup is opened with. Defaults to {@link CloseOn.ESCAPE}.
     */
    public closeOn(flags: CloseOn): this {
        this.closeOnFlags = flags;
        return this;
    }

    public dispose(): void {
        this.disposed = true;
        this.hide();
    }

    /**
     * Attaches the frame of another popup to this one, closing the one previously attached. Null only does the
     * latter. Meant for the child frame itself to call when it opens, see {@link ChildPopupFrame}.
     */
    public setChild(child: EditorInlinePopupFrame | null): void {
        if (this.child === child) return;

        this.child?.hide();
        this.child = child;
    }

    /**
     * Moves the open popup back onto its anchor, e.g. after its content, and so its size, changed or after
     * the editor scrolled. Its child follows. Does nothing while the popup is closed.
     */
    public reposition(): void {
        if (this.popup === null || this.popup.isDisposed()) return;

        const {x, y} = this.computePosition(this.popup);
        this.popup.move(x, y);

        this.child?.reposition();
    }

    protected abstract getEditor(): VisibleEditor;

    /**
     * Computes the rectangle the popup should be anchored to, in the popup layer's own local
     * coordinate space (i.e. (0, 0) is the layer's top-left corner - the same space `popup.open`
     * positions into). `x` is the horizontal position to open at; `top`/`bottom` delimit the
     * anchor so the popup can be flipped above it when there isn't enough room below.
     *
     * `layerBounds` is the popup layer's bounding box in client (viewport) coordinates, given in
     * case the subclass's own source of truth (a mouse event, an element's
     * `getBoundingClientRect()`, ...) is client-relative and needs converting into local
     * coordinates by subtracting `layerBounds.left`/`layerBounds.top`. A subclass whose source of
     * truth is already local to this frame (e.g. `Editor.offsetToXY`) can ignore it.
     */
    protected abstract computeAnchor(layerBounds: DOMRect): PopupAnchor;

    /**
     * Hook for subclasses that need extra behavior once the popup element exists - e.g. a
     * hover-triggered popup wiring up its own mouseover/mouseout listeners. No-op by default.
     */
    protected onPopupOpened(popupElement: HTMLElement): void {
    }

    /** Hook for subclasses to clean up whatever {@link onPopupOpened} set up. No-op by default. */
    protected onPopupClosed(): void {
    }

    protected scheduleShow(): void {
        this.cancelShow();
        this.showTimer = setTimeout(() => {
            this.showTimer = null;
            if (!this.disposed) {
                this.show();
            }
        }, this.showDelay);
    }

    protected show(): void {
        if (this.popup !== null && !this.popup.isDisposed()) {
            return;
        }

        const popup = this.builder.build(this.getEditor());
        const {x, y} = this.computePosition(popup);

        popup.open(x, y, this.closeOnFlags);
        this.popup = popup;
        popup.setOnDisposed(() => {
            if (this.popup === popup) this.hide();
        });

        const popupElement = popup.getUnderlyingElement();
        popupElement.tabIndex = -1;
        popupElement.addEventListener("mousedown", this.onPopupMouseDown);
        document.addEventListener("mousedown", this.onOutsideMouseDown, true);

        if (this.shouldCaptureFocus) {
            document.addEventListener("keydown", this.onPopupKeyDown, true);
            popup.focus();
        }

        this.onPopupOpened(popupElement);
    }

    /**
     * Only wired up when {@link captureFocus} is enabled, and not called while a child that captures the focus
     * is open: the keys are then for the child. Override to react to other keys;
     * call `super.onKeyDown(event)` to keep the default Escape-to-close behavior.
     */
    protected onKeyDown(event: KeyboardEvent): void {
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            this.hide();
        }
    }

    protected hide(): void {
        this.cancelShow();
        const popup = this.popup;
        if (popup === null) {
            return;
        }
        this.child?.hide();

        this.popup = null;

        document.removeEventListener("mousedown", this.onOutsideMouseDown, true);
        if (this.shouldCaptureFocus) {
            document.removeEventListener("keydown", this.onPopupKeyDown, true);
        }

        const hadFocus = this.shouldCaptureFocus || popup.getUnderlyingElement().contains(document.activeElement);

        popup.setOnDisposed(null);
        popup.dispose();

        if (hadFocus) this.restoreFocus();

        this.onPopupClosed();
    }

    /** Called when the popup closes while it had the focus. Gives it back to the editor by default. */
    protected restoreFocus(): void {
        this.getEditor().getView().focus();
    }

    protected cancelShow(): void {
        if (this.showTimer !== null) {
            clearTimeout(this.showTimer);
            this.showTimer = null;
        }
    }

    /** Whether `target` is in the popup or in one of those attached to it */
    protected isWithinPopup(target: EventTarget | null): boolean {
        const menu = PopupMenu.getCurrent();
        if (menu !== null && target instanceof Node && menu.getElement().contains(target)) target = menu.getAnchor();

        if (target instanceof Node && this.popup !== null && this.popup.getUnderlyingElement().contains(target)) {
            return true;
        }
        return this.child !== null && this.child.isWithinPopup(target);
    }

    /** Whether the keys are for this popup or one of those attached to it */
    private isCapturingKeys(): boolean {
        if (this.popup === null) return false;
        return this.shouldCaptureFocus || (this.child !== null && this.child.isCapturingKeys());
    }

    /**
     * Where `popup` should be, in the popup layer's own local coordinate space: below its anchor, flipped above
     * it when there isn't enough room, or beside it if the anchor says so, and always inside the layer.
     */
    private computePosition(popup: EditorInlinePopup): { x: number; y: number } {
        const popupLayer = this.getEditor().getView().getLayers().getPopupLayer();
        const layerBounds = popupLayer.getBBox();
        const popupBounds = popup.measure();
        const anchor = this.computeAnchor(layerBounds);

        const popupWidth = layerBounds.right - layerBounds.left;
        const popupHeight = layerBounds.bottom - layerBounds.top;

        if (anchor.beside) {
            const right = anchor.beside.right + 2;
            const left = anchor.beside.left - popupBounds.width - 2;
            const fitsRight = right + popupBounds.width <= popupWidth;

            const besideX = fitsRight || left < 0 ? right : left;
            return {
                x: Math.max(0, Math.min(besideX, popupWidth - popupBounds.width)),
                y: Math.max(0, Math.min(anchor.top, popupHeight - popupBounds.height))
            };
        }

        let x = anchor.x;
        let y = anchor.bottom + 2;

        const fitsBelow = y + popupBounds.height <= popupHeight;
        if (!fitsBelow) {
            const above = anchor.top - popupBounds.height - 2;
            const fitsAbove = above >= 0;
            if (fitsAbove) {
                y = above;
            } else {
                y = Math.max(0, Math.min(y, popupHeight - popupBounds.height));
            }
        }

        if (x + popupBounds.width > popupWidth) {
            x = popupWidth - popupBounds.width;
        }
        x = Math.max(x, 0);

        return {x, y};
    }

    private readonly onPopupMouseDown = (event: MouseEvent): void => {
        event.stopPropagation();
        if (this.closeOnFlags & CloseOn.BLUR) event.preventDefault();
    };

    private readonly onOutsideMouseDown = (event: MouseEvent): void => {
        if (!this.isWithinPopup(event.target)) {
            this.hide();
        }
    };

    private readonly onPopupKeyDown = (event: KeyboardEvent): void => {
        if (this.child !== null && this.child.isCapturingKeys()) return;

        const menu = PopupMenu.getCurrent();
        if (menu !== null && this.isWithinPopup(menu.getAnchor())) return;

        this.onKeyDown(event);
    };
}