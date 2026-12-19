import {TextRange} from "../core/text/range/TextRange";
import {Caret} from "./core/caret/Caret";
import {BehaviorManager} from "./core/behaviors/manager/BehaviorManager";
import {VisibleEditor} from "./VisibleEditor";

export interface Editor extends VisibleEditor {
    getBehaviorManager(): BehaviorManager;

    setReadonly(readonly: boolean): void

    isReadonly(): boolean;

    type(content: string): void;

    typeForCaret(caret: Caret, content: string, moveCaret?: boolean): void;

    /**
     * Insert text at the specified offset
     * @see type
     */
    insertText(offset: Offset, text: string): void;

    replaceRange(range: TextRange, text: string): void;

    deleteWholeLine(caret: Caret): void;

    deleteAt(offset: Offset, n?: number): void;

    deleteSelection(caret: Caret): void;

    /**
     * Whether the document is being modified by the user typing text on the keyboard, as opposed to an intent, a
     * quick fix, a paste, a reformat...
     */
    isUserTyping(): boolean
}


export class EditorCurrentId {
    private static ID = 0;

    public static next(): number {
        return this.ID++;
    }
}