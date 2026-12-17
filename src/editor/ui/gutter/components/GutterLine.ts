import {View} from "../../view/View";
import {GutterComponent} from "./GutterComponent";
import {Editor} from "../../../Editor";

export class GutterLine implements GutterComponent {
    name: "gutter-line";

    line: number;

    private element: HTMLSpanElement;

    constructor(line: number) {
        this.line = line;
    }

    onDestroy(editor: Editor): void {
    }


    render(): HTMLSpanElement {
        if (!this.element) {
            this.element = document.createElement('span');
            this.element.className = 'gutter-line-number';
            this.element.textContent = (this.line + 1).toString();
        }
        return this.element;
    }
}