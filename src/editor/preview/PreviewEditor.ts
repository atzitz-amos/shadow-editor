import {DocumentView} from "../core/document/view/DocumentView";
import {VisibleEditorBase} from "../VisibleEditorBase";
import {TextRange} from "../../core/text/range/TextRange";
import {TextAttributeKey} from "../ui/highlighter/style/TextAttributeKey";
import {HighlightTextEffects} from "../ui/highlighter/effects/HighlightTextEffects";
import {EditorHighlighterUtils} from "../ui/highlighter/overlay/EditorHighlighterUtils";

/**
 * Editor that only shows a document, or some of its lines when given a {@link FragmentDocumentView}.
 *
 * @author Atzitz Amos
 * @date 10/3/2026
 * @since 1.0.0
 */
export class PreviewEditor extends VisibleEditorBase {

    constructor(documentView: DocumentView) {
        super(documentView);
    }

    public highlightRange(key: string,
                          style: TextAttributeKey,
                          effects: HighlightTextEffects | null,
                          ...ranges: TextRange[]): void {
        EditorHighlighterUtils.highlight(this, key, style, effects, ...ranges);
    }

    getOverscrollLines(): number {
        return 0;
    }

    onKeyUp(event: KeyboardEvent): void {

    }

    onKeyDown(event: KeyboardEvent): void {

    }

    onMouseDown(event: MouseEvent): void {

    }

    onMouseUp(event: MouseEvent): void {

    }

    onMouseMove(event: MouseEvent): void {

    }

    onType(event: InputEvent): void {

    }
}
