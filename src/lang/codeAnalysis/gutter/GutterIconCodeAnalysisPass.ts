import {Editor} from "../../../editor/Editor";
import {SynNodeVisitor} from "../../syntax/visitors/SynNodeVisitor";
import {CodeAnalysisPass} from "../analysis/api/CodeAnalysisPass";
import {GutterIconProviderBase} from "./GutterIconProviderBase";
import {SynDocument} from "../../syntax/api/document/SynDocument";
import {LanguageBase} from "../../LanguageBase";
import {GutterIconHolder} from "./holder/GutterIconHolder";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
export class GutterIconCodeAnalysisPass implements CodeAnalysisPass<GutterIconHolder> {
    private readonly holder: GutterIconHolder = new GutterIconHolder();

    constructor(private readonly document: SynDocument, private readonly providers: GutterIconProviderBase[]) {

    }

    collectVisitors(): SynNodeVisitor[] {
        return this.providers
            .filter(x => LanguageBase.isApplicable(x.getApplicableLanguages(), this.document.getLanguage()))
            .map(x => x.buildVisitor(this.holder));
    }

    processResults(editor: Editor): void {
        editor.getWidgetManager().clearGutterComponents();
        for (let component of this.holder.getIcons()) {
            editor.getWidgetManager().addGutterComponent(component);
        }
    }

    getHolder(): GutterIconHolder {
        return this.holder;
    }

    runOnlyOnVisibleNodes(): boolean {
        return true;
    }


}
