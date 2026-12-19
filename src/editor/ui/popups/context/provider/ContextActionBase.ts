import {Describable} from "../../../../../core/ui/api/Describable";
import {Editor} from "../../../../Editor";
import {PopupBuilder} from "../../builder/PopupBuilder";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
export interface ContextActionBase extends Describable {
    onSelected(editor: Editor): Promise<void>;

    getDisplayPriority(): number;

    hasSubmenu(): boolean;

    getSubmenu(editor: Editor, closeAll: () => void): PopupBuilder | null;
}
