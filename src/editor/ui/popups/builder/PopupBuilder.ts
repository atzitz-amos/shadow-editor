import {EditorInlinePopup} from "../EditorInlinePopup";
import {VisibleEditor} from "../../../VisibleEditor";

/**
 *
 * @author Atzitz Amos
 * @date 6/1/2026
 * @since 1.0.0
 */
export interface PopupBuilder {
    build(editor: VisibleEditor): EditorInlinePopup;
}
