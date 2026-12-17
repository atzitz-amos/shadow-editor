import {InspectionBase} from "../../../lang/codeAnalysis/inspections/Inspection";
import {InspectionSeverity} from "../../../lang/codeAnalysis/inspections/InspectionSeverity";
import {ProblemsHolder} from "../../../lang/codeAnalysis/inspections/problems/ProblemsHolder";
import {LanguageBase} from "../../../lang/LanguageBase";
import {SynNodeVisitor} from "../../../lang/syntax/visitors/SynNodeVisitor";
import JsLang from "../lang/JsLang";
import {JsSynVisitor} from "../lang/syntax/visitors/JsSynVisitor";
import {JsAssignmentExpr} from "../lang/syntax/expr/JsAssignmentExpr";
import {QuickFix} from "../../../lang/codeAnalysis/inspections/quickfix/QuickFix";
import {JsDeclarator} from "../lang/syntax/statements/JsDeclarator";
import {ResolveScope} from "../../../lang/indexes/resolve/ResolveScope";
import {SimpleResolvedReference} from "../../../lang/indexes/resolve/result/SimpleResolvedReference";
import {Caret} from "../../../editor/core/caret/Caret";
import {SynNode} from "../../../lang/syntax/api/SynNode";
import {SynModTree} from "../../../lang/codeGen/modification/SynModTree";
import {JsVariableDeclaration} from "../lang/syntax/statements/JsVariableDeclaration";
import {JsIdentifier} from "../lang/syntax/literal/JsIdentifier";

/**
 *
 * @author Atzitz Amos
 * @date 6/3/2026
 * @since 1.0.0
 */
export default class ConstVariableReassignedInspection extends InspectionBase {
    getId(): string {
        return "javascript.inspections.constVariableReassigned";
    }

    getSeverity(): InspectionSeverity {
        return InspectionSeverity.ERROR;
    }

    getApplicableLanguages(): LanguageBase[] {
        return [JsLang.INSTANCE];
    }

    buildVisitor(holder: ProblemsHolder): SynNodeVisitor {
        const inspection = this;

        return new class extends JsSynVisitor {
            visitAssignmentExpr(element: JsAssignmentExpr) {
                for (const identifier of element.getAllModifiedIdentifiers()) {
                    let ref = identifier.getScope()?.resolve(identifier.getName(), ResolveScope.ALL);
                    if (ref?.length == 1 && ref[0] instanceof SimpleResolvedReference) {
                        const decl = ref[0].getNode();
                        if (!(decl instanceof JsDeclarator && decl.isConst())) continue;
                        holder.registerProblem(inspection, "Cannot reassign a const variable", identifier, [new ConstVariableReassignedQuickFix()]);
                    }
                }
            }
        }
    }
}

export class ConstVariableReassignedQuickFix extends QuickFix {
    isApplicable(node: SynNode): boolean {
        if (!(node instanceof JsIdentifier) || !node.getScope()) return false;
        const resolved = node.getScope()!.resolve(node.getName(), ResolveScope.ALL);
        return resolved?.length == 1 && resolved[0] instanceof SimpleResolvedReference && resolved[0].getNode() instanceof JsDeclarator && (resolved[0].getNode() as JsDeclarator).isConst();
    }

    applyFix(caret: Caret, node: JsIdentifier, synModTree: SynModTree) {
        const decl = node.getScope()!.resolve(node.getName(), ResolveScope.ALL)[0] as SimpleResolvedReference;
        const identifier = (decl.getNode() as JsDeclarator).getParent() as JsVariableDeclaration;
        synModTree.replaceNodeWithText(identifier.getKindToken(), "let");
    }

    getId(): string {
        return "javascript.quickFix.constVariableReassigned";
    }

    getDescription(): string {
        return "Change variable declaration to 'let'";
    }
}
