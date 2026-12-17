import {ContextActionProvider} from "../../../editor/ui/popups/context/provider/ContextActionProvider";
import {IntentsAnalysis} from "./analysis/IntentsAnalysis";
import {Editor} from "../../../editor/Editor";
import {ContextActionBase} from "../../../editor/ui/popups/context/provider/ContextActionBase";
import {Extension} from "../../../core/plugins/extensionPoints/Extension";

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
        return IntentsAnalysis.getApplicableIntentsAt(editor, editor.getPrimaryCaret(), offset);
    }
}