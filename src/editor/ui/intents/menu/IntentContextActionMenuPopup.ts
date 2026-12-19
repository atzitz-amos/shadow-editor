import {UIComponent} from "../../../../core/ui/engine/components/UIComponent";
import {EditorInlinePopup} from "../../popups/EditorInlinePopup";
import {Editor} from "../../../Editor";
import {CloseOn} from "../../../../core/ui/api/Closeable";
import {IntentBase} from "../../../../lang/codeAnalysis/intents/IntentBase";

/**
 *
 * @author Atzitz Amos
 * @date 12/17/2026
 * @since 1.0.0
 */
export class IntentContextActionMenuPopup extends EditorInlinePopup {

    constructor(editor: Editor, private readonly intent: IntentBase) {
        super(editor, "intent-context-menu-popup", CloseOn.ESCAPE);
    }

    draw(): void {
        this.setInnerHTML(`
            <ide-checkbox>Hello</ide-checkbox>
        `)
    }

    clone(): UIComponent {
        return new IntentContextActionMenuPopup(this.editor as Editor, this.intent);
    }
}
