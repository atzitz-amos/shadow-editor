import {EditorInlinePopup} from "../EditorInlinePopup";
import {CloseOn} from "../../../../core/ui/api/Closeable";
import {UIComponent} from "../../../../core/ui/engine/components/UIComponent";
import {VisibleEditor} from "../../../VisibleEditor";


/**
 *
 * @author Atzitz Amos
 * @date 6/1/2026
 * @since 1.0.0
 */
export class SimpleTooltipPopup extends EditorInlinePopup {
    public constructor(editor: VisibleEditor, private message: string) {
        super(editor, "simple-tooltip-popup", CloseOn.DEFAULT);
    }

    clone(): UIComponent {
        return new SimpleTooltipPopup(this.editor, this.message);
    }

    public draw(): void {
        this.setInnerHTML(this.message.replaceAll("\n", "<br>"));
    }
}
