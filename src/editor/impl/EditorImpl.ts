import {BehaviorManager} from "../core/behaviors/manager/BehaviorManager";
import {Caret} from "../core/caret/Caret";
import {CodeAnalysisService} from "../../lang/codeAnalysis/analysis/CodeAnalysisService";
import {DocumentView} from "../core/document/view/DocumentView";
import {StandardBehaviorManagerProvider} from "./behaviors/StandardBehaviorManagerProvider";
import {
    KeyPressedEvent,
    KeyReleasedEvent,
    KeyTypedEvent,
    MouseMovedEvent,
    MousePressedEvent,
    MouseReleasedEvent
} from "./events/PhysicalEvents";
import {ModifierKeyHolder} from "../../core/keybinds/Keybind";
import {EditorReadonlyMode} from "../core/behaviors/readonly/EditorReadonlyMode";
import {ContextResolver} from "../../core/keybinds/context/ContextResolver";
import {LanguageBase} from "../../lang/LanguageBase";
import {EditorLanguageChanged} from "../core/lang/events/EditorLanguageChanged";
import {EditorCharTypedContext} from "../core/behaviors/context/EditorCharTypedContext";
import {TextRange} from "../../core/text/range/TextRange";
import {KeybindManager} from "../../core/keybinds/KeybindManager";
import {VisibleEditorBase} from "../VisibleEditorBase";
import {Editor} from "../Editor";
import {ICustomHighlighter} from "../../lang/highlighter/custom/ICustomHighlighter";


/**
 *
 * @author Atzitz Amos
 * @date 12/18/2026
 * @since 1.0.0
 */
export class EditorImpl extends VisibleEditorBase implements Editor {
    private isEditorReadonly: boolean = false;

    private readonly behaviorManager: BehaviorManager;

    private readonly codeAnalysisService: CodeAnalysisService;

    private perfCheckRunning: boolean = false;

    private userTyping: boolean = false;

    constructor(documentView: DocumentView) {
        super(documentView);

        this.behaviorManager = StandardBehaviorManagerProvider.createDefault(this);
        this.codeAnalysisService = new CodeAnalysisService(this);

        this.overrideLanguage(this.document.getLanguage());
    }

    dispose(): void {
        if (this._disposed) return;

        this.perfCheckEnd();
        this.behaviorManager.dispose();
        this.codeAnalysisService.dispose();
        super.dispose();
    }

    getBehaviorManager(): BehaviorManager {
        return this.behaviorManager;
    }

    getCustomHighlighter(): ICustomHighlighter | null {
        const mode = this.behaviorManager.getCurrentMode();
        return mode ? mode.getCustomHighlighter() : null;
    }

    setReadonly(readonly: boolean) {
        if (readonly && !this.isEditorReadonly) {
            this.behaviorManager.enterMode(new EditorReadonlyMode());
        } else if (this.isEditorReadonly) this.behaviorManager.exitMode();
        this.isEditorReadonly = readonly;
    }

    isReadonly() {
        return this.isEditorReadonly;
    }

    overrideLanguage(language: LanguageBase | null) {
        this.behaviorManager.setLanguage(language);

        this.codeAnalysisService.restart();
        this.eventBus.asyncPublish(new EditorLanguageChanged(this, language));
    }

    changeDocument(documentView: DocumentView) {
        super.changeDocument(documentView);

        this.overrideLanguage(this.document.getLanguage());
    }


    getCodeAnalysisService(): CodeAnalysisService {
        return this.codeAnalysisService;
    }

    type(content: string) {
        this.caretModel.forEachCaret(caret => {
            this.typeForCaret(caret, content);
        });
    }

    typeForCaret(caret: Caret, content: string, moveCaret: boolean = true) {
        if (!this.eventBus.publishCancellable(new KeyTypedEvent(this, content, caret))) {
            return;
        }

        this.behaviorManager.invokeCharTyped(new EditorCharTypedContext(this, caret, content, moveCaret));
    }

    insertText(offset: Offset, text: string) {
        this.document.insertText(offset, text);
        this.view.triggerRepaint();
    }

    replaceRange(range: TextRange, text: string) {
        this.document.replaceRange(range, text);
    }

    deleteWholeLine(caret: Caret) {
        let lineNum = this.document.getLineAt(caret.getOffset()).getLineNumber();
        let start = this.document.getLineStart(caret.getOffset());
        let end = this.document.getLineEnd(caret.getOffset());

        this.deleteAt(lineNum === 0 ? start : start - 1, end - start + 1);
        this.view.resetBlink();
    }

    deleteAt(offset: Offset, n: number = 1) {
        if (offset < 0 || offset >= this.document.getTotalDocumentLength()) {
            return;
        }
        this.document.deleteAt(offset, n);

        this.view.triggerRepaint();
    }

    deleteSelection(caret: Caret) {
        let selection = caret.getSelectionModel();
        if (!selection.isSelectionActive) return;

        let start = selection.getActualStart();

        this.deleteAt(start, selection.getSelectionLength());
        caret.moveToOffset(start);
    }

    onKeyUp(event: KeyboardEvent) {
        ModifierKeyHolder.getInstance().set(event);

        this.eventBus.syncPublish(new KeyReleasedEvent(this, event));
    }

    onKeyDown(event: KeyboardEvent) {
        ModifierKeyHolder.getInstance().set(event);

        if (!this.eventBus.publishCancellable(new KeyPressedEvent(this, event))) return;
        if (!KeybindManager.getInstance().onKeydown(ContextResolver.fromEvent(event))) {
            if (event.key === "Escape") {
                if (this.getBehaviorManager().getCurrentMode()?.escapeWillExit()) this.getBehaviorManager().exitMode();
            }
        }
    }

    onMouseDown(event: MouseEvent) {
        ModifierKeyHolder.getInstance().set(event);

        this.caretModel.removeAll();
        this.moveCaretToMouseEvent(event);

        KeybindManager.getInstance().onMousedown(ContextResolver.fromEvent(event));
        this.eventBus.syncPublish(new MousePressedEvent(this, event));
    }

    onMouseUp(event: MouseEvent) {
        ModifierKeyHolder.getInstance().set(event);
        ModifierKeyHolder.getInstance().setIsDragging(false);
        ModifierKeyHolder.getInstance().isMouseDown = false;

        this.eventBus.syncPublish(new MouseReleasedEvent(this, event));
    }

    onMouseMove(event: MouseEvent) {
        if (!this.eventBus.publishCancellable(new MouseMovedEvent(this, event))) return;

        ModifierKeyHolder.getInstance().isMouseDown = (event.buttons & 1) !== 0;
        if (ModifierKeyHolder.isMouseDown()) {
            ModifierKeyHolder.getInstance().setIsDragging(true);
            this.moveCaretToMouseEvent(event);
        } else {
            ModifierKeyHolder.getInstance().setIsDragging(false);
        }
    }

    onType(event: InputEvent) {
        ModifierKeyHolder.getInstance().clear();
        if (event.data) {
            this.userTyping = true;
            try {
                this.type(event.data);
            } finally {
                this.userTyping = false;
            }
        }
    }

    isUserTyping(): boolean {
        return this.userTyping;
    }

    perfCheckBegin() {
        let lastTime = performance.now();

        this.perfCheckRunning = true;
        let perfCheckRunning = () => this.perfCheckRunning

        requestAnimationFrame(function update(time) {
            const delta = time - lastTime;
            let fps = 1000 / delta;
            console.log(`FPS: ${fps.toFixed(2)}`);
            lastTime = time;

            if (perfCheckRunning()) requestAnimationFrame(update);
        });
    }

    perfCheckEnd() {
        this.perfCheckRunning = false;
    }

    private moveCaretToMouseEvent(event: MouseEvent) {
        let [x, y] = this.view.getRelativePos(event);
        let visual = this.xyToNearestVisual(x, y);

        this.getPrimaryCaret().moveToVisual(visual);

        this.view.resetBlink();
    }
}

