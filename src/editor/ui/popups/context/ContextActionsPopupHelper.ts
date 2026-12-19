import {Editor} from "../../../Editor";
import {ContextActionsPopupBuilder} from "./ContextActionsPopupBuilder";
import {OffsetAttachedPopupFrame} from "../builder/OffsetAttachedPopupFrame";
import {ContextActionProviderRegistry} from "./provider/ContextActionProviderRegistry";
import {ContextActionBase} from "./provider/ContextActionBase";
import {ContextActionsPopup} from "./ContextActionsPopup";
import {ChildPopupFrame} from "../builder/ChildPopupFrame";
import {EditorInlinePopupFrame} from "../builder/EditorInlinePopupFrame";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
export class ContextActionsPopupHelper {
    public static showContextActionsAt(editor: Editor, offset: Offset) {
        const providers = ContextActionProviderRegistry.getAllProviders();

        let items: ContextActionBase[] = [];

        for (const provider of providers) {
            items = items.concat(provider.provide(editor, offset));
        }

        if (items.length) {
            const builder = new ContextActionsPopupBuilder(items)
                .setOnActionChosen(async (selected) => {
                    popup.dispose();
                    if (selected) await selected.onSelected(editor);
                    editor.repaintView();
                })
                .setOnSelectionChanged(() => popup.setChild(null))
                .setOnSubmenuRequested(action => this.openSubmenu(editor, popup, action));

            const popup = new OffsetAttachedPopupFrame(editor, builder)
                .captureFocus(true)
                .attachToOffset(editor.getPrimaryCaret().getOffset())
        }
    }

    private static openSubmenu(editor: Editor, frame: EditorInlinePopupFrame, action: ContextActionBase) {
        const submenu = action.getSubmenu(editor, () => frame.dispose());
        if (!submenu) return;

        const popup = frame.getPopup() as ContextActionsPopup | null;
        new ChildPopupFrame(editor, frame, submenu, popup?.getSelectedRow())
            .captureFocus()
            .open();
    }
}
