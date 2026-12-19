import {Document} from "../core/document/Document";
import {FragmentDocumentView} from "../core/document/view/FragmentDocumentView";
import {LineWindow} from "../core/coordinate/LineWindow";
import {PreviewEditor} from "./PreviewEditor";
import {TextRange} from "../../core/text/range/TextRange";

/**
 *
 * @author Atzitz Amos
 * @date 12/18/2026
 * @since 1.0.0
 */
export class PreviewEditorUtils {
    /**
     * Creates an editor showing only the lines of `range`, with up to `contextLines` more lines on each side.
     * The caller has to attach it, and to dispose it once the preview is closed.
     */
    public static createFragmentPreview(document: Document, range: TextRange, contextLines: int = 0): PreviewEditor {
        const lines = LineWindow.ofRange(document, range).withContext(contextLines);

        return new PreviewEditor(new FragmentDocumentView(document, lines.getTextRange(), range.start));
    }
}
