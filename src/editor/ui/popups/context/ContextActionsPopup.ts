import {UIComponent} from "../../../../core/ui/engine/components/UIComponent";
import {EditorInlinePopup} from "../EditorInlinePopup";
import {Editor} from "../../../Editor";
import {CloseOn} from "../../../../core/ui/api/Closeable";
import {IdeSearchableList} from "../../../../core/ui/lib/lists/IdeSearchableList";
import {ContextActionBase} from "./provider/ContextActionBase";
import {ContextActionListItem} from "./ContextActionListItem";

/**
 *
 * @author Atzitz Amos
 * @date 9/19/2026
 * @since 1.0.0
 */
export class ContextActionsPopup extends EditorInlinePopup {
    private actionChosenCallback: ((selected: ContextActionBase | null) => void) | null = null;
    private selectionChangedCallback: ((selected: ContextActionBase | null) => void) | null = null;
    private submenuRequestedCallback: ((action: ContextActionBase) => void) | null = null;
    private selected: ContextActionBase | null = null;

    public constructor(editor: Editor, private elements: ContextActionBase[], private readonly focusList: boolean = true) {
        super(editor, "context-actions-popup", CloseOn.DEFAULT)
    }

    public setOnActionChosen(callback: (selected: ContextActionBase | null) => void): void {
        this.actionChosenCallback = callback;
    }

    /**
     * Called when another action gets selected, but not for the one initially selected: the popup is still being
     * opened at that point, see {@link getSelectedAction}.
     */
    public setOnSelectionChanged(callback: (selected: ContextActionBase | null) => void): void {
        this.selectionChangedCallback = callback;
    }

    /** Called when the user asks for the submenu of the selected action, if it has one */
    public setOnSubmenuRequested(callback: (action: ContextActionBase) => void): void {
        this.submenuRequestedCallback = callback;
    }

    public getSelectedAction(): ContextActionBase | null {
        return this.getList()?.getValue() ?? null;
    }

    /** The row of the selected action, to open another popup next to it: see {@link ChildPopupFrame} */
    public getSelectedRow(): HTMLElement | null {
        return this.getList()?.getSelectedItem()?.getUnderlyingElement() ?? null;
    }

    /** Gives the focus to the list, which handles the keys */
    public focus(): void {
        const list = this.getList();
        if (list) list.focus();
        else super.focus();
    }

    public draw(): void {
        const searchableList = new IdeSearchableList(this.getUnderlyingElement(), this.elements, action => new ContextActionListItem(action));
        searchableList.setSortFunction((a, b) => a.getDisplayPriority() - b.getDisplayPriority());
        searchableList.select(0);
        searchableList.setFocusOnClick(this.focusList);
        searchableList.setOnValueConfirmed(element => {
            if (this.actionChosenCallback) this.actionChosenCallback(element as ContextActionBase)
        });

        this.addChild(searchableList);
        this.drawChildren();

        this.selected = searchableList.getValue();
        searchableList.setOnValueChanged(element => this.onSelectionChanged(element));

        const listElement = searchableList.getUnderlyingElement();
        listElement.addEventListener("click", e => {
            if (ContextActionListItem.isSubmenuArrow(e.target)) this.requestSubmenu();
        });
        listElement.addEventListener("keydown", e => {
            if (e.key !== "ArrowRight") return;
            e.preventDefault();
            this.requestSubmenu();
        });

        if (this.focusList) setTimeout(() => searchableList.focus(), 0);
    }

    /**
     * Replaces the listed elements in place, keeping the selected one if it is still listed.
     */
    public setElements(elements: ContextActionBase[]): void {
        this.elements = elements;
        this.getList()?.setElements(elements);
    }

    public getList(): IdeSearchableList<ContextActionBase> | null {
        return this.getChildren().find(child => child instanceof IdeSearchableList) as IdeSearchableList<ContextActionBase> | null;
    }

    clone(): UIComponent {
        return new ContextActionsPopup(this.editor as Editor, this.elements, this.focusList);
    }

    private onSelectionChanged(selected: ContextActionBase | null): void {
        if (selected === this.selected) return;
        this.selected = selected;

        this.selectionChangedCallback?.(selected);
    }

    private requestSubmenu(): void {
        const action = this.getSelectedAction();
        if (action?.hasSubmenu()) this.submenuRequestedCallback?.(action);
    }

}
