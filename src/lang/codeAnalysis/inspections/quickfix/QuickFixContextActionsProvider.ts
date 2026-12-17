import {ContextActionProvider} from "../../../../editor/ui/popups/context/provider/ContextActionProvider";
import {Extension} from "../../../../core/plugins/extensionPoints/Extension";
import {Editor} from "../../../../editor/Editor";
import {ContextActionBase} from "../../../../editor/ui/popups/context/provider/ContextActionBase";
import {SynDocumentManager} from "../../../syntax/manager/SynDocumentManager";
import {QuickFixContextAction} from "./QuickFixContextAction";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
@Extension("contextActions")
export class QuickFixContextActionsProvider extends ContextActionProvider {
    getId(): string {
        return "lang.contextActionProvider.quickFixContextActionsProvider";
    }

    provide(editor: Editor, offset: Offset): ContextActionBase[] {
        const synDocument = SynDocumentManager.getOpenedSynDocument(editor);
        const problems = synDocument.getProblemsHolder().getProblemsAt(offset);
        let quickFixes: ContextActionBase[] = [];
        for (const problem of problems) {
            quickFixes = quickFixes.concat(problem.getQuickFixes().map(quickFix => new QuickFixContextAction(quickFix, problem)));
        }
        return quickFixes;
    }

}
