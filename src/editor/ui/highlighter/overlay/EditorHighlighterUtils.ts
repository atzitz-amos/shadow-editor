import {HighlightOverlay} from "./HighlightOverlay";
import {TextRange} from "../../../../core/text/range/TextRange";
import {TextAttributeKey} from "../style/TextAttributeKey";
import {HighlightTextEffects} from "../effects/HighlightTextEffects";
import {VisibleEditor} from "../../../VisibleEditor";

/**
 *
 * @author Atzitz Amos
 * @date 8/2/2026
 * @since 1.0.0
 */
export class EditorHighlighterUtils {
    private static readonly overlays: WeakMap<VisibleEditor, Map<string, HighlightOverlay[]>> = new WeakMap();

    public static highlight(editor: VisibleEditor,
                            key: string,
                            style: TextAttributeKey,
                            effects: HighlightTextEffects | null,
                            ...ranges: TextRange[]): HighlightOverlay[] {

        this.clear(editor, key);

        const overlays: HighlightOverlay[] = [];
        for (const range of ranges) {
            const overlay = new HighlightOverlay(range, style, effects);
            overlays.push(overlay)
            editor.getWidgetManager().addOverlayWidget(overlay);
        }

        if (!this.overlays.has(editor)) this.overlays.set(editor, new Map());
        this.overlays.get(editor)!.set(key, overlays);
        editor.getView().triggerOverlaysRepaint();
        return overlays;
    }

    public static clear(editor: VisibleEditor, key: string) {
        const editorOverlays = this.overlays.get(editor);
        for (const overlay of editorOverlays?.get(key) ?? []) {
            overlay.destroy(editor);
        }
        editorOverlays?.delete(key);

        editor.getView().triggerOverlaysRepaint();
    }
}
