import {CodeCompletionItem} from "../../../../lang/codeCompletion/item/CodeCompletionItem";
import {CodeCompletionProvider} from "../../../../lang/codeCompletion/session/provider/CodeCompletionProvider";
import {LanguageBase} from "../../../../lang/LanguageBase";
import {SynParentElement} from "../../../../lang/syntax/api/tree/SynParentElement";
import {SynTokenNode} from "../../../../lang/syntax/impl/SynTokenNode";
import JsLang from "../../lang/JsLang";
import {JsIdentifier} from "../../lang/syntax/literal/JsIdentifier";
import {SynASTElementImpl} from "../../../../lang/syntax/impl/tree/SynASTElementImpl";
import {ResolveScope} from "../../../../lang/indexes/resolve/ResolveScope";
import {SimpleCodeCompletion} from "../../../../lang/codeCompletion/item/simple/SimpleCodeCompletion";

/**
 *
 * @author Atzitz Amos
 * @date 12/18/2026
 * @since 1.0.0
 */
export default class JsLocalReferencesProvider extends CodeCompletionProvider {
    getApplicableLanguages(): LanguageBase[] {
        return [JsLang.INSTANCE];
    }

    isApplicable(parent: SynParentElement, placeholder: SynTokenNode, text: string): boolean {
        return parent instanceof JsIdentifier;
    }

    getCompletionItems(parent: SynParentElement, placeholder: SynTokenNode, text: string): CodeCompletionItem[] {
        if (!(parent instanceof SynASTElementImpl)) return [];
        const scope = parent.getScope();
        if (!scope) return [];
        const declarations = scope.getAllDeclarations(ResolveScope.FILE);

        return Array.from(declarations.keys()).map(declaration => new SimpleCodeCompletion(declaration));
    }

}
