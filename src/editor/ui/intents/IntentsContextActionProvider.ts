import {ContextActionProvider} from "../popups/context/provider/ContextActionProvider";
import {IntentsAnalysis} from "../../../lang/codeAnalysis/intents/analysis/IntentsAnalysis";
import {Editor} from "../../Editor";
import {ContextActionBase} from "../popups/context/provider/ContextActionBase";
import {Extension} from "../../../core/plugins/extensionPoints/Extension";
import {IntentContextAction} from "./IntentContextAction";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
@Extension("contextActions")
export class IntentsContextActionProvider extends ContextActionProvider {
    getId(): string {
        return "lang.contextActionProvider.intentsContextActionProvider";
    }

    provide(editor: Editor, offset: Offset): ContextActionBase[] {
        const applicable = IntentsAnalysis.getApplicableIntentsAt(editor, editor.getPrimaryCaret(), offset);
        return applicable.map(intent => new IntentContextAction(intent));
    }
}