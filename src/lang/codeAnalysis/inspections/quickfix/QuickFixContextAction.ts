import {Icon} from "../../../../core/ui/icons/Icon";
import {Editor} from "../../../../editor/Editor";
import {ContextActionBase} from "../../../../editor/ui/popups/context/provider/ContextActionBase";
import {PopupBuilder} from "../../../../editor/ui/popups/builder/PopupBuilder";
import {QuickFix} from "./QuickFix";
import {CodeProblem} from "../problems/CodeProblem";
import {SynDocumentManager} from "../../../syntax/manager/SynDocumentManager";
import {SynModTree} from "../../../codeGen/modification/SynModTree";
import {UndoStack} from "../../../../editor/core/undo/UndoStack";
import {InspectionSeverity, severityToNumber} from "../InspectionSeverity";
import {FaIcon} from "../../../../core/ui/icons/FaIcon";
import {DocumentModificationUtils} from "../../../../editor/core/document/utils/DocumentModificationUtils";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
export class QuickFixContextAction implements ContextActionBase {
    constructor(private readonly quickFix: QuickFix, private readonly problem: CodeProblem) {

    }

    async onSelected(editor: Editor): Promise<void> {
        const document = SynDocumentManager.getOpenedSynDocument(editor);
        const synMod = new SynModTree(document.getTree());
        const promise = this.quickFix.applyFix(editor.getPrimaryCaret(), this.problem.getNode(), synMod);
        if (promise instanceof Promise) {
            await promise;
        }

        DocumentModificationUtils.modifyWithCaret(editor.getOpenedDocument(), editor.getPrimaryCaret(), "applyQuickFix", () => {
            for (const modification of synMod.getModifications()) {
                document.getDocument().replaceRange(modification.range, modification.text);
            }
        });
    }

    getDisplayPriority(): number {
        return severityToNumber(this.problem.getInspection().getSeverity());
    }

    getDescription(): string {
        return this.quickFix.getDescription();
    }

    hasSubmenu(): boolean {
        return false;
    }

    getSubmenu(): PopupBuilder | null {
        return null;
    }

    getIcon?(): Icon | null {
        switch (this.problem.getInspection().getSeverity()) {
            case InspectionSeverity.WEAK_WARNING:
                return FaIcon.faExclamationTriangle().colored("#676754");
            case InspectionSeverity.WARNING:
                return FaIcon.faExclamationTriangle().colored("#97973e");
            case InspectionSeverity.ERROR:
                return FaIcon.faExclamationCircle().colored("#864141");
            default:
                return null;
        }
    }

}
