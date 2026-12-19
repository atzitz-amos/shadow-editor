import {GutterComponent} from "./GutterComponent";
import {Icon} from "../../../../core/ui/icons/Icon";
import {VisibleEditor} from "../../../VisibleEditor";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
export class SimpleGutterIcon implements GutterComponent {
    name: string = "gutter-simple-icon";

    line: number;

    private element: HTMLSpanElement;

    constructor(line: number, icon: Icon) {
        this.line = line;
        this.element = document.createElement('span');
        this.element.className = 'gutter-icon';
        this.element.appendChild(icon.toHTML());
    }

    render(): HTMLSpanElement {
        return this.element;
    }

    onDestroy(editor: VisibleEditor): void {
    }
}
