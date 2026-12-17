import {SynNode} from "../../../syntax/api/SynNode";
import {SynModTree} from "../../../codeGen/modification/SynModTree";
import {Caret} from "../../../../editor/core/caret/Caret";

/**
 *
 * @author Atzitz Amos
 * @date 6/6/2026
 * @since 1.0.0
 */
export abstract class QuickFix {
    abstract isApplicable(node: SynNode): boolean;

    abstract applyFix(caret: Caret, node: SynNode, synModTree: SynModTree): Promise<void> | void;

    abstract getId(): string;

    abstract getDescription(): string;
}
