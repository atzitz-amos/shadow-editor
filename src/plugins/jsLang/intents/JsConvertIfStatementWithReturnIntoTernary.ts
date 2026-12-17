import {Caret} from "../../../editor/core/caret/Caret";
import {IntentBase} from "../../../lang/codeAnalysis/intents/IntentBase";
import {SynModTree} from "../../../lang/codeGen/modification/SynModTree";
import {LanguageBase} from "../../../lang/LanguageBase";
import {SynNode} from "../../../lang/syntax/api/SynNode";
import JsLang from "../lang/JsLang";
import {JsElseClause, JsIfClause, JsIfStatement} from "../lang/syntax/statements/JsIfStatement";
import {JsReturnStatement} from "../lang/syntax/statements/JsReturnStatement";
import {JsIntentUtils} from "./JsIntentUtils";
import {JsCodeBlock} from "../lang/syntax/JsCodeBlock";
import {JsReturnStatementTemplate} from "../lang/codeGen/template/JsReturnStatementTemplate";
import {TextRange} from "../../../core/text/range/TextRange";

/**
 *
 * @author Atzitz Amos
 * @date 12/15/2026
 * @since 1.0.0
 */
export default class JsConvertIfStatementWithReturnIntoTernary extends IntentBase {
    async execute(caret: Caret, node: JsIfStatement, synModTree: SynModTree): Promise<void> {
        const clauses: JsIfClause[] = node.getClauses();
        const elseStmt = node.getElseClause() ? this.extractStatement(node.getElseClause()!.getBody()) : null;

        let next = node.nextSibling() as JsReturnStatement;

        const template = JsIntentUtils.makeTemplateRecursive(0,
            clauses,
            (elseStmt ?? next.getExpr()!),
            this.extractStatement
        );

        const statement = JsReturnStatementTemplate.fromString("return a;");
        statement.setExpr(template);

        const range = next ? new TextRange(node.getTextRange().start, next.getTextRange().end) : node.getTextRange();
        synModTree.replaceRangeWithTemplate(range, statement);

        caret.moveToOffset(node.getTextRange().start + "return ".length);
    }

    getDescription(): string {
        return "Replace if with '?:'"
    }

    getApplicableLanguage(): LanguageBase[] {
        return [JsLang.INSTANCE];
    }

    getTargetTypes(): Class<SynNode>[] {
        return [JsIfStatement];
    }

    getId(): string {
        return "js.intent.convertIfStatementWithReturnIntoTernary";
    }

    isApplicable(caret: Caret, node: JsIfStatement): boolean {
        let clauses: JsIfClause[] = node.getClauses();
        let elseClause: JsElseClause | null = node.getElseClause();

        let next = node.nextSibling();

        if (next && !(next instanceof JsReturnStatement)) return false;
        if (!clauses.every(this.isValidIfClause)) return false;
        if (elseClause && !this.isValidIfClause(elseClause)) return false;

        return (next !== null && next.getExpr() !== null) || elseClause !== null;
    }

    private extractStatement(body: JsCodeBlock) {
        return (body.getStatements()[0] as JsReturnStatement).getExpr()!;
    }

    private isValidIfClause(clause: JsIfClause | JsElseClause): boolean {
        const children = clause.getBody().getChildren();
        return children.length == 1 && children[0] instanceof JsReturnStatement && children[0].getExpr() !== null;
    }
}
