import {PopupBuilder} from "../builder/PopupBuilder";
import {EditorInlinePopup} from "../EditorInlinePopup";
import {ContextActionsPopup} from "./ContextActionsPopup";
import {ContextActionBase} from "./provider/ContextActionBase";
import {VisibleEditor} from "../../../VisibleEditor";
import {EditorImpl} from "../../../impl/EditorImpl";


/**
 *
 * @author Atzitz Amos
 * @date 9/19/2026
 * @since 1.0.0
 */
export class ContextActionsPopupBuilder implements PopupBuilder {
    private actionChosenCallback: ((selected: ContextActionBase | null) => void) | null = null;
    private selectionChangedCallback: ((selected: ContextActionBase | null) => void) | null = null;
    private submenuRequestedCallback: ((action: ContextActionBase) => void) | null = null;
    private focusList: boolean = true;

    constructor(private readonly elements: ContextActionBase[]) {
    }

    public setOnActionChosen(callback: (selected: ContextActionBase | null) => void): ContextActionsPopupBuilder {
        this.actionChosenCallback = callback;
        return this;
    }

    /** See {@link ContextActionsPopup.setOnSelectionChanged} */
    public setOnSelectionChanged(callback: (selected: ContextActionBase | null) => void): ContextActionsPopupBuilder {
        this.selectionChangedCallback = callback;
        return this;
    }

    /** See {@link ContextActionsPopup.setOnSubmenuRequested} */
    public setOnSubmenuRequested(callback: (action: ContextActionBase) => void): ContextActionsPopupBuilder {
        this.submenuRequestedCallback = callback;
        return this;
    }

    /**
     * Whether the list takes the keyboard focus, which is the default. When it doesn't, the owner of the popup
     * is expected to forward the keys to {@link ContextActionsPopup.getList}.
     */
    public setFocusList(focusList: boolean): ContextActionsPopupBuilder {
        this.focusList = focusList;
        return this;
    }

    build(editor: VisibleEditor): EditorInlinePopup {
        if (!(editor instanceof EditorImpl)) throw new Error("Cannot build context actions popup for non-EditorImpl editor");
        const popup = new ContextActionsPopup(editor, this.elements, this.focusList);
        if (this.actionChosenCallback) popup.setOnActionChosen(this.actionChosenCallback);
        if (this.selectionChangedCallback) popup.setOnSelectionChanged(this.selectionChangedCallback);
        if (this.submenuRequestedCallback) popup.setOnSubmenuRequested(this.submenuRequestedCallback);
        return popup;
    }
}
