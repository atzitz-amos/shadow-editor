import {SynASTElementImpl} from "../../../../../lang/syntax/impl/tree/SynASTElementImpl";
import {ASTNode} from "../../../../../lang/syntax/builder/parser/nodes/ASTNode";
import {JsCodeBlock} from "../JsCodeBlock";
import {SynTokenNode} from "../../../../../lang/syntax/impl/SynTokenNode";
import {JsLexicalGrammar} from "../../lexer/JsLexicalGrammar";
import {SynNodeVisitor} from "../../../../../lang/syntax/visitors/SynNodeVisitor";
import {JsSynVisitor} from "../visitors/JsSynVisitor";


export class JsTryClause extends SynASTElementImpl {

    constructor(node: ASTNode) {
        super(node);
    }

    getBody(): JsCodeBlock {
        return this.getNthChildOfType(JsCodeBlock, 0)!;
    }

    accept(visitor: SynNodeVisitor) {
        if (visitor instanceof JsSynVisitor) {
            visitor.visitTryClause(this);
        }
        super.accept(visitor);
    }
}

export class JsCatchClause extends SynASTElementImpl {

    constructor(node: ASTNode) {
        super(node);
    }

    getBody(): JsCodeBlock {
        return this.getNthChildOfType(JsCodeBlock, 0)!;
    }

    getVariable(): SynTokenNode | null {
        return this.getAllTokensOfType(JsLexicalGrammar.IDENTIFIER)[0] ?? null;
    }

    accept(visitor: SynNodeVisitor) {
        if (visitor instanceof JsSynVisitor) {
            visitor.visitCatchClause(this);
        }
        super.accept(visitor);
    }
}

export class JsFinallyClause extends SynASTElementImpl {

    constructor(node: ASTNode) {
        super(node);
    }

    getBody(): JsCodeBlock {
        return this.getNthChildOfType(JsCodeBlock, 0)!;
    }

    accept(visitor: SynNodeVisitor) {
        if (visitor instanceof JsSynVisitor) {
            visitor.visitFinallyClause(this);
        }
        super.accept(visitor);
    }
}

/**
 *
 * @author Atzitz Amos
 * @date 11/20/2026
 * @since 1.0.0
 */
export class JsTryCatchStatement extends SynASTElementImpl {

    constructor(node: ASTNode) {
        super(node);
    }

    accept(visitor: SynNodeVisitor) {
        if (visitor instanceof JsSynVisitor)
            visitor.visitTryCatchStatement(this);
        super.accept(visitor);
    }

    getTryClause(): JsTryClause {
        return this.getNthChildOfType(JsTryClause, 0)!;
    }

    getCatchClause(): JsCatchClause | null {
        return this.getNthChildOfType(JsCatchClause, 0) ?? null;
    }

    getFinallyClause(): JsFinallyClause | null {
        return this.getNthChildOfType(JsFinallyClause, 0) ?? null;
    }
}

