import {Editor} from "../../../Editor";
import {ContextActionsPopupBuilder} from "./ContextActionsPopupBuilder";
import {OffsetAttachedPopupFrame} from "../builder/OffsetAttachedPopupFrame";
import {ContextActionProviderRegistry} from "./provider/ContextActionProviderRegistry";
import {ContextActionBase} from "./provider/ContextActionBase";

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
                });

            const popup = new OffsetAttachedPopupFrame(editor, builder)
                .captureFocus(true)
                .attachToOffset(editor.getPrimaryCaret().getOffset())
        }
    }
}
