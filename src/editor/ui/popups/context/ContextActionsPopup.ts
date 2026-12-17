import {UIComponent} from "../../../../core/ui/engine/components/UIComponent";
import {EditorInlinePopup} from "../EditorInlinePopup";
import {Editor} from "../../../Editor";
import {CloseOn} from "../../../../core/ui/api/Closeable";
import {IdeSearchableList} from "../../../../core/ui/lib/lists/IdeSearchableList";
import {ContextActionBase} from "./provider/ContextActionBase";

/**
 *
 * @author Atzitz Amos
 * @date 9/19/2026
 * @since 1.0.0
 */
export class ContextActionsPopup extends EditorInlinePopup {
    private actionChosenCallback: ((selected: ContextActionBase | null) => void) | null = null;

    public constructor(editor: Editor, private elements: ContextActionBase[], private readonly focusList: boolean = true) {
        super(editor, "context-actions-popup", CloseOn.DEFAULT)
    }

    public setOnActionChosen(callback: (selected: ContextActionBase | null) => void): void {
        this.actionChosenCallback = callback;
    }

    public draw(): void {
        // this.setInnerHTML(`
        // <div class="context-actions-popup-content">
        //     <div class="context-actions-popup-item">Action 1</div>
        //     <div class="context-actions-popup-item">Action 2</div>
        //     <div class="context-actions-popup-item">Action 3</div>
        // </div>`);

        const searchableList = new IdeSearchableList(this.getUnderlyingElement(), this.elements);
        searchableList.setSortFunction((a, b) => a.getDisplayPriority() - b.getDisplayPriority());
        searchableList.setFocusOnClick(this.focusList);
        searchableList.setOnValueConfirmed(element => {
            if (this.actionChosenCallback) this.actionChosenCallback(element as ContextActionBase)
        });

        this.addChild(searchableList);
        this.drawChildren();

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
        return new ContextActionsPopup(this.editor, this.elements, this.focusList);
    }

}
