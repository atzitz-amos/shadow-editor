import {IntentBase} from "../IntentBase";
import {SynNode} from "../../../syntax/api/SynNode";
import {IntentsRegistry} from "./IntentsRegistry";
import {Editor} from "../../../../editor/Editor";
import {SynDocumentManager} from "../../../syntax/manager/SynDocumentManager";
import {SynModTree} from "../../../codeGen/modification/SynModTree";
import {Icon} from "../../../../core/ui/icons/Icon";
import {UndoStack} from "../../../../editor/core/undo/UndoStack";
import {Logger} from "../../../../core/logging/Logger";
import {Caret} from "../../../../editor/core/caret/Caret";
import {ContextActionBase} from "../../../../editor/ui/popups/context/provider/ContextActionBase";

export class ApplicableIntent implements ContextActionBase {
    constructor(public readonly intent: IntentBase, public readonly node: SynNode) {
    }

    async onSelected(editor: Editor): Promise<void> {
        await IntentsAnalysis.executeIntent(editor, this);
    }

    getDisplayPriority(): number {
        return this.intent.getDisplayPriority();
    }

    getIcon(): Icon | null {
        return this.intent.getIcon();
    }

    getDescription(): string {
        return this.intent.getDescription();
    }
}

/**
 *
 * @author Atzitz Amos
 * @date 9/23/2026
 * @since 1.0.0
 */
export class IntentsAnalysis {

    private static readonly logger: Logger = Logger.for("IntentsAnalysis");

    public static async executeIntent(editor: Editor, intent: ApplicableIntent) {
        const document = SynDocumentManager.getOpenedSynDocument(editor);
        const synMod = new SynModTree(document.getTree());
        await intent.intent.execute(editor.getPrimaryCaret(), intent.node, synMod);

        UndoStack.undoableAction(editor, "applyIntent", () => {
            for (const modification of synMod.getModifications()) {
                document.getDocument().replaceRange(modification.range, modification.text);
            }
        });
    }

    public static getApplicableIntentsAtCaret(editor: Editor) {
        const caret = editor.getPrimaryCaret();
        return this.getApplicableIntentsAt(editor, caret, caret.getOffset());
    }

    static getApplicableIntentsAt(editor: Editor, caret: Caret, offset: Offset): ApplicableIntent[] {
        const document = SynDocumentManager.getOpenedSynDocument(editor);
        let element = document.getTree().getDeepestChildAt(offset) as SynNode | null;
        const result: ApplicableIntent[] = [];
        while (element) {
            for (const intent of IntentsRegistry.getForLanguage(document.getLanguage())) {
                try {
                    if (intent.getTargetTypes().some(type => element instanceof type) && intent.isApplicable(caret, element)) {
                        result.push(new ApplicableIntent(intent, element));
                    }
                } catch (e) {
                    this.logger.error(`Error checking applicability of intent ${intent.getId()} on node ${element.constructor.name}: ${e}`);
                }
            }
            element = element.getParent()
        }
        return result;
    }
}
