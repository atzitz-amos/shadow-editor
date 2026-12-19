import {VisibleEditor} from "../../VisibleEditor";

export interface Component {
    name: string;

    onDestroy(editor: VisibleEditor): void;
}