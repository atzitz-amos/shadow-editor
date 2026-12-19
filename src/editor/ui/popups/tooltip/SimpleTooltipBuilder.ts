import {PopupBuilder} from "../builder/PopupBuilder";
import {SimpleTooltipPopup} from "./SimpleTooltipPopup";
import {Editor} from "../../../Editor";
import {EditorInlinePopup} from "../EditorInlinePopup";
import {VisibleEditor} from "../../../VisibleEditor";

/**
 *
 * @author Atzitz Amos
 * @date 6/1/2026
 * @since 1.0.0
 */
export class SimpleTooltipBuilder implements PopupBuilder {
    public constructor(private message: string) {

    }

    build(editor: VisibleEditor): EditorInlinePopup {
        return new SimpleTooltipPopup(editor, this.message);
    }

}
