import {Editor} from "../../../../Editor";
import {ContextActionBase} from "./ContextActionBase";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
export abstract class ContextActionProvider {
    abstract getId(): string;

    abstract provide(editor: Editor, offset: Offset): ContextActionBase[];
}
