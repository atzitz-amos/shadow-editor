import {Icon} from "../../../core/ui/icons/Icon";
import {PopupBuilder} from "../popups/builder/PopupBuilder";
import {ContextActionBase} from "../popups/context/provider/ContextActionBase";
import {ApplicableIntent} from "../../../lang/codeAnalysis/intents/analysis/ApplicableIntent";
import {Editor} from "../../Editor";
import {IntentContextActionMenuPopup} from "./menu/IntentContextActionMenuPopup";

/**
 *
 * @author Atzitz Amos
 * @date 12/17/2026
 * @since 1.0.0
 */
export class IntentContextAction implements ContextActionBase {

    constructor(private readonly intent: ApplicableIntent) {
    }

    async onSelected(editor: Editor): Promise<void> {
        await this.intent.execute(editor);
    }

    getDisplayPriority(): number {
        return this.intent.intent.getDisplayPriority();
    }

    getIcon(): Icon | null {
        return this.intent.intent.getIcon();
    }

    getDescription(): string {
        return this.intent.intent.getDescription();
    }

    hasSubmenu(): boolean {
        return true;
    }

    getSubmenu(editor: Editor, closeAll: () => void): PopupBuilder | null {
        const intent = this.intent.intent;
        return {
            build(editor: Editor) {
                return new IntentContextActionMenuPopup(editor, intent);
            }
        }
    }
}
