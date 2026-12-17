import {JsIfClause} from "../lang/syntax/statements/JsIfStatement";
import {JsAssignmentExpr} from "../lang/syntax/expr/JsAssignmentExpr";
import {JsExprTemplate} from "../lang/codeGen/template/expr/JsExprTemplate";
import {JsTernaryExprTemplate} from "../lang/codeGen/template/expr/JsTernaryExprTemplate";
import {JsCodeBlock} from "../lang/syntax/JsCodeBlock";
import {JsExpr} from "../lang/syntax/expr/JsExpr";

/**
 *
 * @author Atzitz Amos
 * @date 12/17/2026
 * @since 1.0.0
 */
export class JsIntentUtils {
    static makeTemplateRecursive(index: number,
                                 clauses: JsIfClause[],
                                 elseExpr: JsExpr,
                                 extractExpr: ((b: JsCodeBlock) => JsExpr)) {
        if (index >= clauses.length) {
            return new JsExprTemplate(elseExpr);
        } else {
            const clause = clauses[index];
            const condition = new JsExprTemplate(clause.getCondition());
            const value = new JsExprTemplate(extractExpr(clause.getBody()));
            const ternaryTemplate = JsTernaryExprTemplate.fromString(`a ? b : c`);
            ternaryTemplate.setCondition(condition);
            ternaryTemplate.setTrueExpr(value);
            ternaryTemplate.setFalseExpr(this.makeTemplateRecursive(index + 1, clauses, elseExpr, extractExpr));
            return ternaryTemplate;
        }
    }
}
