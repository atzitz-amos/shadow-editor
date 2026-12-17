import {ASTGrammar} from "../../../../lang/syntax/builder/parser/nodes/ASTGrammar";
import {JsCodeBlock} from "../syntax/JsCodeBlock";
import {JsBinaryExpr} from "../syntax/expr/JsBinaryExpr";
import {JsTernaryExpr} from "../syntax/expr/JsTernaryExpr";
import {JsAssignmentExpr} from "../syntax/expr/JsAssignmentExpr";
import {JsMemberAccessExpr} from "../syntax/expr/JsMemberAccessExpr";
import {JsCallExpr} from "../syntax/expr/JsCallExpr";
import {JsArrayAccessExpr} from "../syntax/expr/JsArrayAccessExpr";
import {JsNewExpr} from "../syntax/expr/JsNewExpr";
import {JsIdentifier} from "../syntax/literal/JsIdentifier";
import {JsDeclarator} from "../syntax/statements/JsDeclarator";
import {JsArrayLiteral} from "../syntax/literal/JsArrayLiteral";
import {JsNumberLiteral} from "../syntax/literal/JsNumberLiteral";
import {JsStringLiteral} from "../syntax/literal/JsStringLiteral";
import {JsBooleanLiteral} from "../syntax/literal/JsBooleanLiteral";
import {JsNullLiteral} from "../syntax/literal/JsNullLiteral";
import {JsUndefinedLiteral} from "../syntax/literal/JsUndefinedLiteral";
import {JsReturnStatement} from "../syntax/statements/JsReturnStatement";
import {JsSwitchCase, JsSwitchStatement} from "../syntax/statements/JsSwitchStatement";
import {JsBreakStatement} from "../syntax/statements/JsBreakStatement";
import {JsFunctionStatement} from "../syntax/statements/JsFunctionStatement";
import {JsLiteral} from "../syntax/literal/JsLiteral";
import {JsExpr} from "../syntax/expr/JsExpr";
import {JsSpreadExpr} from "../syntax/expr/JsSpreadExpr";
import {JsFunctionParameter, JsFunctionParameterList} from "../syntax/statements/JsFunctionParameterList";
import {JsVariableDeclaration} from "../syntax/statements/JsVariableDeclaration";
import {JsEmptyStatement} from "../syntax/statements/JsEmptyStatement";
import {JsPrefixOp} from "../syntax/expr/JsPrefixOp";
import {JsPostfixOp} from "../syntax/expr/JsPostfixOp";
import {JsGroupExpr} from "../syntax/expr/JsGroupExpr";
import {JsDoWhileStatement} from "../syntax/statements/JsDoWhileStatement";
import {JsForInStatement} from "../syntax/statements/JsForInStatement";
import {JsForIStatement} from "../syntax/statements/JsForIStatement";
import {JsWhileStatement} from "../syntax/statements/JsWhileStatement";
import {JsForOfStatement} from "../syntax/statements/JsForOfStatement";
import {JsElseClause, JsIfClause, JsIfStatement} from "../syntax/statements/JsIfStatement";
import {JsFunctionExpr} from "../syntax/expr/JsFunctionExpr";
import {JsArrowFunctionExpr} from "../syntax/expr/JsArrowFunctionExpr";
import {JsAwaitExpr} from "../syntax/expr/JsAwaitExpr";
import {JsClassDeclaration} from "../syntax/objects/JsClassDeclaration";
import {JsClassMethod} from "../syntax/objects/JsClassMethod";
import {JsClassField} from "../syntax/objects/JsClassField";
import {JsClassExpr} from "../syntax/objects/JsClassExpr";
import {JsArrayDestructuringPatternExpr} from "../syntax/expr/JsArrayDestructuringPatternExpr";
import {JsObjectLiteral} from "../syntax/literal/JsObjectLiteral";
import {JsObjectLiteralKey} from "../syntax/literal/JsObjectLiteralKey";
import {JsObjectLiteralValue} from "../syntax/literal/JsObjectLiteralValue";
import {JsObjectLiteralPropertyShorthand} from "../syntax/literal/JsObjectLiteralPropertyShorthand";
import {JsExprStatement} from "../syntax/statements/JsExprStatement";
import {JsClassBody} from "../syntax/objects/JsClassBody";
import {JsArgumentList} from "../syntax/expr/JsArgumentList";
import {
    JsCatchClause,
    JsFinallyClause,
    JsTryCatchStatement,
    JsTryClause
} from "../syntax/statements/JsTryCatchStatement";

export class JsGrammar {
    public static readonly CodeBlock = ASTGrammar.createCodeBlock("CodeBlock", JsCodeBlock.builder());
    public static readonly EmptyStatement = ASTGrammar.create("EmptyStatement", JsEmptyStatement.builder());
    public static readonly IfStatement = ASTGrammar.create("IfStatement", JsIfStatement.builder());
    public static readonly IfClause = ASTGrammar.create("IfClause", JsIfClause.builder());
    public static readonly ElseClause = ASTGrammar.create("ElseIfClause", JsElseClause.builder());
    public static readonly ForInStatement = ASTGrammar.create("ForInStatement", JsForInStatement.builder());
    public static readonly ForOfStatement = ASTGrammar.create("ForOfStatement", JsForOfStatement.builder());
    public static readonly ForIStatement = ASTGrammar.create("ForIStatement", JsForIStatement.builder());
    public static readonly WhileStatement = ASTGrammar.create("WhileStatement", JsWhileStatement.builder());
    public static readonly DoWhileStatement = ASTGrammar.create("DoWhileStatement", JsDoWhileStatement.builder());
    public static readonly SwitchStatement = ASTGrammar.create("SwitchStatement", JsSwitchStatement.builder());
    public static readonly SwitchCaseClause = ASTGrammar.create("SwitchCaseClause", JsSwitchCase.builder());
    public static readonly SwitchDefaultClause = ASTGrammar.create("SwitchDefaultClause", JsSwitchCase.builder());
    public static readonly TryCatchStatement = ASTGrammar.create("TryCatchStatement", JsTryCatchStatement.builder());
    public static readonly TryClause = ASTGrammar.create("TryClause", JsTryClause.builder());
    public static readonly CatchClause = ASTGrammar.create("CatchClause", JsCatchClause.builder());
    public static readonly FinallyClause = ASTGrammar.create("FinallyClause", JsFinallyClause.builder());

    public static readonly ReturnStatement = ASTGrammar.create("ReturnStatement", JsReturnStatement.builder());
    public static readonly BreakStatement = ASTGrammar.create("BreakStatement", JsBreakStatement.builder());
    public static readonly ContinueStatement = ASTGrammar.create("ContinueStatement");
    public static readonly ThrowStatement = ASTGrammar.create("ThrowStatement");
    public static readonly YieldStatement = ASTGrammar.create("YieldStatement");
    public static readonly AwaitStatement = ASTGrammar.create("AwaitExpr", JsAwaitExpr.builder());
    public static readonly DebuggerStatement = ASTGrammar.create("DebuggerStatement");
    public static readonly LabelStatement = ASTGrammar.create("LabelStatement");
    public static readonly ImportStatement = ASTGrammar.create("ImportStatement");

    public static readonly FunctionDeclaration = ASTGrammar.create("FunctionDeclaration", JsFunctionStatement.builder());
    public static readonly FunctionParameter = ASTGrammar.create("FunctionParameter", JsFunctionParameter.builder());
    public static readonly FunctionParameterList = ASTGrammar.create("FunctionParameterList", JsFunctionParameterList.builder());
    public static readonly ClassDeclaration = ASTGrammar.create("ClassDeclaration", JsClassDeclaration.builder());
    public static readonly ClassBody = ASTGrammar.create("ClassBody", JsClassBody.builder());
    public static readonly ClassStaticBlock = ASTGrammar.create("ClassStaticBlock", JsCodeBlock.builder());
    public static readonly ClassMethodDeclaration = ASTGrammar.create("ClassMethod", JsClassMethod.builder());
    public static readonly ClassField = ASTGrammar.create("ClassField", JsClassField.builder());

    public static readonly VariableDeclaration = ASTGrammar.create("VariableDeclaration", JsVariableDeclaration.builder());
    public static readonly VariableDeclarator = ASTGrammar.create("VariableDeclarator", JsDeclarator.builder());

    /* EXPRESSIONS */
    public static readonly ExpressionStatement = ASTGrammar.create("ExpressionStatement", JsExprStatement.builder());

    public static readonly NumberLiteral = ASTGrammar.create("NumberLiteral", JsNumberLiteral.builder());
    public static readonly StringLiteral = ASTGrammar.create("StringLiteral", JsStringLiteral.builder());
    public static readonly BooleanLiteral = ASTGrammar.create("BooleanLiteral", JsBooleanLiteral.builder());
    public static readonly NullLiteral = ASTGrammar.create("NullLiteral", JsNullLiteral.builder());
    public static readonly UndefinedLiteral = ASTGrammar.create("UndefinedLiteral", JsUndefinedLiteral.builder());
    public static readonly Identifier = ASTGrammar.create("Identifier", JsIdentifier.builder());
    public static readonly ThisExpr = ASTGrammar.create("ThisExpression", JsLiteral.builder());
    public static readonly ArrayLiteral = ASTGrammar.create("ArrayLiteral", JsArrayLiteral.builder());
    public static readonly ObjectLiteral = ASTGrammar.create("ObjectLiteral", JsObjectLiteral.builder());
    public static readonly TemplateLiteral = ASTGrammar.create("TemplateLiteral", JsLiteral.builder());
    public static readonly RegexLiteral = ASTGrammar.create("RegexLiteral", JsLiteral.builder());

    public static readonly PrefixOperator = ASTGrammar.create("PrefixOp", JsPrefixOp.builder());
    public static readonly PostfixOperator = ASTGrammar.create("PostfixOp", JsPostfixOp.builder());
    public static readonly BinaryExpr = ASTGrammar.create("BinaryOp", JsBinaryExpr.builder());
    public static readonly TernaryExpr = ASTGrammar.create("TernaryOp", JsTernaryExpr.builder());
    public static readonly AssignmentExpr = ASTGrammar.create("AssignmentOp", JsAssignmentExpr.builder());

    public static readonly MemberAccessExpr = ASTGrammar.create("MemberAccessExpr", JsMemberAccessExpr.builder());
    public static readonly ArrayAccessExpr = ASTGrammar.create("ArrayAccessExpr", JsArrayAccessExpr.builder());
    public static readonly CallExpr = ASTGrammar.create("CallExpr", JsCallExpr.builder());
    public static readonly NewExpr = ASTGrammar.create("NewExpr", JsNewExpr.builder());
    public static readonly ArgumentList = ASTGrammar.create("ArgumentList", JsArgumentList.builder());
    public static readonly SpreadExpr = ASTGrammar.create("SpreadExpr", JsSpreadExpr.builder());
    public static readonly GroupExpr = ASTGrammar.create("GroupExpr", JsGroupExpr.builder());

    public static readonly ClassExpression = ASTGrammar.create("ClassExpression", JsClassExpr.builder());
    public static readonly FunctionExpression = ASTGrammar.create("FunctionExpression", JsFunctionExpr.builder());
    public static readonly ArrowFunctionExpression = ASTGrammar.create("ArrowFunctionExpression", JsArrowFunctionExpr.builder());


    public static readonly CommaExpr = ASTGrammar.create("CommaExpr");
    public static readonly EmptyCommaExpr = ASTGrammar.create("EmptyCommaExpr");

    public static readonly DestructuringListPattern = ASTGrammar.create("DestructuringListPattern", JsArrayDestructuringPatternExpr.builder());
    public static readonly DestructuringObjectPattern = ASTGrammar.create("DestructuringObjectPattern", JsExpr.builder());
    public static readonly ObjectPropertyKey = ASTGrammar.create("ObjectPropertyKey", JsObjectLiteralKey.builder());
    public static readonly ObjectPropertyValue = ASTGrammar.create("ObjectPropertyValue", JsObjectLiteralValue.builder());
    public static readonly ObjectPropertyShorthand = ASTGrammar.create("ObjectPropertyShorthand", JsObjectLiteralPropertyShorthand.builder());
}
