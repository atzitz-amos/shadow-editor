import {JsStatementTemplate} from "./JsStatementTemplate";
import {QuickParseUtils} from "../../../../../lang/syntax/utils/QuickParseUtils";
import {JsParser} from "../../parser/JsParser";
import JsLang from "../../JsLang";
import {JsReturnStatement} from "../../syntax/statements/JsReturnStatement";
import {JsExprTemplate} from "./expr/JsExprTemplate";
import {TextRange} from "../../../../../core/text/range/TextRange";

/**
 *
 * @author Atzitz Amos
 * @date 12/17/2026
 * @since 1.0.0
 */
export class JsReturnStatementTemplate extends JsStatementTemplate {

    constructor(element: JsReturnStatement) {
        super(element);
    }

    private get statement() {
        return this.element as JsReturnStatement
    }

    public static fromString(statement: string): JsReturnStatementTemplate {
        const parsed = QuickParseUtils.quickParseElementFactory<JsParser>(JsLang.INSTANCE, statement, parser => {
            parser.parseReturnStatement();
        });
        if (!(parsed instanceof JsReturnStatement)) {
            throw new Error(`Failed to parse return statement from string: ${statement}`);
        }
        return new JsReturnStatementTemplate(parsed);
    }

    getExpr(){
        const expr = this.statement.getExpr();
        return expr ? new JsExprTemplate(expr) : null;
    }

    setExpr(template: JsExprTemplate | null) {
        const expr = this.statement.getExpr();
        const range = expr
            ? new TextRange("return".length, this.toRelativeOffset(expr.getTextRange().end))
            : TextRange.at("return".length);

        this.modify(range, template ? " " : "");
        if (template) this.insertTemplate(range.end, template);
    }
}
