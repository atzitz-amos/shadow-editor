import {ITab} from "./ITab";
import {EditorTab} from "./EditorTab";
import {TabsManager} from "./TabsManager";
import {EditorTabsHelper} from "./EditorTabsHelper";
import {ProjectFile} from "../../../core/project/filesystem/tree/ProjectFile";
import {TrackedRange} from "../../../core/text/range/TrackedRange";
import {Document} from "../../../editor/core/document/Document";
import {GlobalState} from "../../../core/global/GlobalState";
import {Editor} from "../../../editor/Editor";

/** An offset that moves along with the edits of its document, see {@link NavigationSnapshot.trackOffset} */
type TrackedOffset = TrackedRange;

type TabState = {
    tab: ITab,
    /** Only for editor tabs */
    editor: {
        file: ProjectFile | null,
        caret: TrackedOffset,
        /** Anchor and caret side of the selection, null when there is none */
        selection: [TrackedOffset, TrackedOffset] | null,
        scrollX: number,
        scrollY: number
    } | null
}

export type NavigationRestoreOptions = {
    /** Closes the tabs opened since the snapshot was taken. When false, they stay open behind the restored tab */
    closeOpened: boolean
}

/**
 * The state that navigating changes: which tabs are open, which one is active, and where the caret, selection and
 * scroll of each editor tab are. Taken before navigating, it puts all of it back with {@link restore}.
 * <p>
 * Edits are not part of it: they stay, and are undone with the undo stack. Carets and selections are tracked in their
 * document, so that they still point at the same text after edits made in between.
 * <p>
 * Restoring brings the current state back to the snapshot rather than rebuilding it: tabs that are still open are
 * reused, those the user closed are opened again, and those opened since are closed.
 *
 * @author Atzitz Amos
 * @date 11/18/2026
 * @since 1.0.0
 */
export class NavigationSnapshot {
    private constructor(private readonly tabs: TabState[], private readonly activeTabId: string | null) {
    }

    static capture(): NavigationSnapshot {
        const manager = TabsManager.getInstance();
        const active = manager.getActiveTab();
        const mainEditor = NavigationSnapshot.mainEditor();

        const tabs = manager.getAllTabs().map(tab => {
            if (!(tab instanceof EditorTab)) return {tab, editor: null};

            const document = tab.getDocument();
            const view = tab.getDocumentView();
            // The editor of the active tab is ahead of its saved view, which is only updated a second after a change
            const live = tab === active && mainEditor?.getDocumentView() === view ? mainEditor : null;

            let caret = view.getCaretOffset();
            let selection: [number, number] | null = null;
            let scrollX = view.getScrollX(), scrollY = view.getScrollY();
            if (live) {
                const primary = live.getPrimaryCaret();
                caret = primary.getOffset();
                const model = primary.getSelectionModel();
                const anchor = model.getStartOffset(), end = model.getEndOffset();
                if (model.isSelectionActive && anchor !== null && end !== null && anchor !== end) selection = [anchor, end];
                scrollX = live.getView().scrolling.scrollX;
                scrollY = live.getView().scrolling.scrollY;
            }

            return {
                tab,
                editor: {
                    file: document.getAssociatedFile(),
                    caret: NavigationSnapshot.trackOffset(document, caret),
                    selection: selection && [
                        NavigationSnapshot.trackOffset(document, selection[0]),
                        NavigationSnapshot.trackOffset(document, selection[1])
                    ],
                    scrollX,
                    scrollY
                }
            } satisfies TabState;
        });

        return new NavigationSnapshot(tabs, active?.getId() ?? null);
    }

    /**
     * A single offset tracked in a document. Text inserted at the offset goes after it, and deleting the text around
     * it moves it to the start of the deletion, so it is never invalidated.
     */
    private static trackOffset(document: Document, offset: Offset): TrackedOffset {
        return new TrackedRange(offset, offset, true, false).tracked(document);
    }

    private static mainEditor(): Editor | null {
        try {
            return GlobalState.getMainEditor() ?? null;
        } catch {
            return null; // No UI yet
        }
    }

    private static clamp(offset: TrackedOffset, document: Document): Offset {
        return Math.max(0, Math.min(offset.getStart(), document.getTotalDocumentLength()));
    }

    async restore(options: NavigationRestoreOptions): Promise<void> {
        const manager = TabsManager.getInstance();

        // Reopens the editor tabs closed since, as long as their file still exists
        for (const state of this.tabs) {
            if (manager.getById(state.tab.getId()) !== null) continue;

            const file = state.editor?.file;
            if (!file || file.isDeleted()) continue;

            const reopened = await EditorTabsHelper.newTab(file);
            if (reopened) state.tab = reopened;
        }
        const restored = this.tabs.filter(state => manager.getById(state.tab.getId()) !== null);

        // Activating a tab loads its document view, so the saved positions are written there first
        for (const state of restored) {
            if (!state.editor || !(state.tab instanceof EditorTab)) continue;

            const view = state.tab.getDocumentView();
            view.setCaretOffset(NavigationSnapshot.clamp(state.editor.caret, state.tab.getDocument()));
            view.setScrollX(state.editor.scrollX);
            view.setScrollY(state.editor.scrollY);
        }

        const active = restored.find(state => state.tab.getId() === this.activeTabId)
            ?? (this.activeTabId === null ? null : restored[0]);
        if (active) manager.setActive(manager.getById(active.tab.getId())!);

        if (options.closeOpened) {
            const kept = new Set(restored.map(state => state.tab.getId()));
            for (const tab of manager.getAllTabs()) {
                if (!kept.has(tab.getId())) manager.close(tab);
            }
        }

        // Last, as closing a tab reloads the active editor from its document view, which has no selection
        if (active?.editor && active.editor.selection) this.restoreSelection(active.tab as EditorTab, active.editor.selection);
    }

    /** Lets the tracked offsets be collected, once the snapshot is no longer going to be restored */
    dispose(): void {
        this.tabs.length = 0;
    }

    /** The caret is already on the caret side of the selection, restored with the document view */
    private restoreSelection(tab: EditorTab, [anchor, end]: [TrackedOffset, TrackedOffset]) {
        const editor = NavigationSnapshot.mainEditor();
        if (!editor || editor.getDocumentView() !== tab.getDocumentView()) return;

        const document = tab.getDocument();
        editor.getPrimaryCaret().getSelectionModel().select(NavigationSnapshot.clamp(anchor, document), NavigationSnapshot.clamp(end, document));
    }
}
