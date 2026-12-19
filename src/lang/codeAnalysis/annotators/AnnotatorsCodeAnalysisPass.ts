import {CodeAnalysisPass} from "../analysis/api/CodeAnalysisPass";
import {SynNodeVisitor} from "../../syntax/visitors/SynNodeVisitor";
import {HighlightHolder} from "../../../editor/ui/highlighter/HighlightHolder";
import {Editor} from "../../../editor/Editor";
import {SynDocument} from "../../syntax/api/document/SynDocument";
import {LanguageBase} from "../../LanguageBase";
import {AnnotatorBase} from "./AnnotatorBase";
import {DocumentHighlightHolder} from "../../../editor/ui/highlighter/DocumentHighlightHolder";

/**
 *
 * @author Atzitz Amos
 * @date 8/3/2026
 * @since 1.0.0
 */
export class AnnotatorsCodeAnalysisPass implements CodeAnalysisPass<HighlightHolder> {
    private readonly holder: HighlightHolder;

    constructor(private readonly document: SynDocument, private readonly annotators: AnnotatorBase[]) {
        this.holder = new DocumentHighlightHolder(document.getDocument(), 2, true);
    }

    getHolder(): HighlightHolder {
        return this.holder;
    }

    collectVisitors(): SynNodeVisitor[] {
        return this.annotators
            .filter(x => LanguageBase.isApplicable(x.getApplicableLanguages(), this.document.getLanguage()))
            .map(x => x.buildVisitor(this.holder));
    }

    processResults(editor: Editor): void {
        editor.getOpenedDocument().setAnnotations(this.holder)
        editor.repaintView();
        editor.getView().triggerOverlaysRepaint();
    }

    runOnlyOnVisibleNodes(): boolean {
        return true;
    }

}
