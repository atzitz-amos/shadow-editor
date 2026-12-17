import {Component} from "../../../core/components/Component";

export interface GutterComponent extends Component {
    line: number;

    render(): HTMLSpanElement;
}