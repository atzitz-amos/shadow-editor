import {View} from "./ui/view/View";
import {TextRange} from "../core/text/range/TextRange";
import {Caret, CaretModel, CaretMovementFlags} from "./core/caret/Caret";
import {ModifierKeyHolder} from "../core/keybinds/Keybind";

import {HTMLUtils} from "../core/utils/HTMLUtils";
import {Document, DocumentListener} from "./core/document/Document";
import {WidgetManager} from "./core/components/WidgetManager";
import {LogicalPosition} from "./core/coordinate/LogicalPosition";
import {VisualPosition} from "./core/coordinate/VisualPosition";
import {XYPoint} from "./core/coordinate/XYPoint";
import {EditorCoordinateMapper} from "./core/coordinate/EditorCoordinateMapper";
import {InlayManager} from "./core/inlay/InlayManager";
import {PluginManager} from "../core/plugins/PluginManager";
import {LanguageBase} from "../lang/LanguageBase";
import {LangRegistry} from "../lang/LangRegistry";
import {EventBus} from "../core/events/EventBus";
import {KeybindManager} from "../core/keybinds/KeybindManager";
import {EditorAttachedEvent} from "./impl/events/EditorAttachedEvent";
import {
    KeyPressedEvent,
    KeyReleasedEvent,
    KeyTypedEvent,
    MouseMovedEvent,
    MousePressedEvent,
    MouseReleasedEvent
} from "./impl/events/PhysicalEvents";
import {InlayWidget} from "./ui/inline/widget/inlay/InlayWidget";
import {ContextResolver} from "../core/keybinds/context/ContextResolver";
import {CommonDataKeys} from "../core/keybinds/context/data/CommonDataKeys";
import {GlobalState} from "../core/global/GlobalState";
import {Scheduler} from "../core/scheduler/Scheduler";
import {BehaviorManager} from "./core/behaviors/manager/BehaviorManager";
import {StandardBehaviorManagerProvider} from "./impl/behaviors/StandardBehaviorManagerProvider";
import {EditorCharTypedContext} from "./core/behaviors/context/EditorCharTypedContext";
import {DocumentView} from "./core/document/view/DocumentView";
import {EditorDocumentChangedEvent} from "./impl/events/EditorDocumentChangedEvent";
import {EditorLanguageChanged} from "./core/lang/events/EditorLanguageChanged";
import {CodeAnalysisService} from "../lang/codeAnalysis/analysis/CodeAnalysisService";
import {DocumentModificationEvent} from "./core/document/events/DocumentModificationEvent";
import {EditorReadonlyMode} from "./core/behaviors/readonly/EditorReadonlyMode";

export class Editor {
    private static ID_COUNTER = 0;
    private readonly id: number;

    private readonly view: View;
    private readonly coordinateMapper: EditorCoordinateMapper;

    private root: HTMLElement;
    private _attached: boolean = false;

    private readonly: boolean = false;

    private readonly behaviorManager: BehaviorManager;

    private readonly widgetManager: WidgetManager;
    private readonly inlayManager: InlayManager;
    private readonly caretModel: CaretModel;
    private readonly codeAnalysisService: CodeAnalysisService;

    private readonly eventBus: EventBus;

    private document: Document;
    private documentView: DocumentView;

    private renderingProcess: any;
    private perfCheckRunning: boolean = false;

    private userTyping: boolean = false;

    constructor(documentView: DocumentView) {
        this.id = Editor.ID_COUNTER++;

        if (!GlobalState.isReady()) {
            throw new Error("No running shadow app instance found");
        }

        this.eventBus = GlobalState.getMainEventBus().createSubBus(`editor-${this.id}.bus`);

        this.behaviorManager = StandardBehaviorManagerProvider.createDefault(this);

        this.codeAnalysisService = new CodeAnalysisService(this);
        this.widgetManager = new WidgetManager(this);

        this.view = new View(this);

        this.document = documentView.getDocument();
        this.documentView = documentView;
        this.observeDocument();
        this.overrideLanguage(this.document.getLanguage());

        this.inlayManager = new InlayManager(this);
        this.coordinateMapper = new EditorCoordinateMapper(this.view);

        this.caretModel = new CaretModel(this, this.offsetToLogical(documentView.getCaretOffset()));
    }

    setReadonly(readonly: boolean) {
        if (readonly && !this.readonly) {
            this.behaviorManager.enterMode(new EditorReadonlyMode());
        } else if (this.readonly) this.behaviorManager.exitMode();
        this.readonly = readonly;
    }

    isReadonly() {
        return this.readonly;
    }


    isAttached() {
        return this._attached;
    }

    attach(element: HTMLElement) {
        if (this._attached)
            throw new Error("Editor is already attached to a DOM element.");

        this.root = HTMLUtils.createElement('div.editor', element) as HTMLDivElement;
        ContextResolver.register(this.root, {
            provide: key => {
                if (key === CommonDataKeys.EDITOR) return this;
                if (key === CommonDataKeys.TEXT_AREA) return true;
                return undefined;
            }
        });

        Scheduler.defer(() => {
            this.view.onAttached(this.root);
            this.restoreFromDocumentView()
        });

        this.eventBus.asyncPublish(new EditorAttachedEvent(this, this.root));
        this.resumeRender();

        this._attached = true;
    }

    changeDocument(documentView: DocumentView) {
        this.caretModel.removeAllIncludingPrimary();
        this.widgetManager.clearAllOverlays();

        const oldDocument = this.document;
        this.document = documentView.getDocument();
        this.documentView = documentView;
        this.caretModel.addCaret(this.offsetToLogical(documentView.getCaretOffset()));

        this.restoreFromDocumentView()
        this.repaintView();

        this.unobserveDocument(oldDocument);
        this.observeDocument();

        this.overrideLanguage(this.document.getLanguage());

        this.eventBus.syncPublish(new EditorDocumentChangedEvent(this, oldDocument, this.documentView));
    }

    overrideLanguage(language: LanguageBase | null) {
        this.behaviorManager.setLanguage(language);

        this.codeAnalysisService.restart();

        // Published asynchronously: the constructor calls this before the editor is fully built
        this.eventBus.asyncPublish(new EditorLanguageChanged(this, language));
    }

    /**
     +--------------------------+
     |           Data           |
     +--------------------------+    */
    getId(): number {
        return this.id;
    }

    getView(): View {
        return this.view;
    }

    getBehaviorManager(): BehaviorManager {
        return this.behaviorManager;
    }

    getCoordinateMapper(): EditorCoordinateMapper {
        return this.coordinateMapper;
    }

    getRootElement(): HTMLElement {
        return this.root;
    }

    getEventBus(): EventBus {
        return this.eventBus;
    }

    getOpenedFile() {
        return this.document.getAssociatedFile();
    }

    getOpenedDocument(): Document {
        return this.document;
    }

    getDocumentView() {
        return this.documentView;
    }

    getCurrentLanguage(): LanguageBase | null {
        return this.document.getLanguage();
    }

    getLangRegistry(): LangRegistry {
        return LangRegistry.getInstance();
    }

    getCodeAnalysisService(): CodeAnalysisService {
        return this.codeAnalysisService;
    }

    getWidgetManager(): WidgetManager {
        return this.widgetManager;
    }

    getCaretModel(): CaretModel {
        return this.caretModel;
    }

    getPrimaryCaret(): Caret {
        return this.caretModel.getPrimary();
    }

    getPluginManager(): PluginManager {
        return PluginManager.getInstance();
    }

    getInlayManager(): InlayManager {
        return this.inlayManager;
    }

    setWidthHeight(width: number, height: number) {
        const vLineCount = Math.floor(height / this.view.getLineHeight());
        const vCharCount = Math.floor(width / this.view.getCharSize());

        this.view.getProperties().setWidth(vCharCount * this.view.getCharSize());
        this.view.getProperties().setHeight(vLineCount * this.view.getLineHeight());
        this.view.setResizeDirty();
    }

    /**
     +--------------------------+
     |         Position         |
     +--------------------------+    */

    public offsetToLogical(offset: number): LogicalPosition {
        return this.coordinateMapper.offsetToLogical(offset);
    }

    public offsetToVisual(offset: Offset): VisualPosition {
        return this.coordinateMapper.offsetToVisual(offset);
    }

    public logicalToOffset(logical: LogicalPosition): Offset {
        return this.coordinateMapper.logicalToOffset(logical);
    }

    public logicalToVisual(logical: LogicalPosition): VisualPosition {
        return this.coordinateMapper.logicalToVisual(logical);
    }

    public visualToOffset(visual: VisualPosition): Offset {
        return this.coordinateMapper.visualToOffset(visual);
    }

    public visualToLogical(visual: VisualPosition): LogicalPosition {
        return this.coordinateMapper.visualToLogical(visual);
    }

    public logicalToXY(pos: LogicalPosition): XYPoint {
        return this.coordinateMapper.logicalToXY(pos);
    }

    public visualToXY(pos: VisualPosition): XYPoint {
        return this.coordinateMapper.visualToXY(pos);
    }

    public xyToNearestVisual(x: number, y: number): VisualPosition {
        return this.coordinateMapper.xyToNearestVisual(new XYPoint(x, y));
    }

    public xyToNearestLogical(x: number, y: number): LogicalPosition {
        return this.coordinateMapper.xyToLogical(new XYPoint(x, y));
    }

    public xyToExactOffset(xy: XYPoint) {
        return this.coordinateMapper.xyToExactOffset(xy);
    }

    public yToLine(y: number): number {
        return this.coordinateMapper.yToLine(y);
    }

    getFullRange() {
        return new TextRange(0, this.document.getTotalDocumentLength());
    }

    isValidOffset(offset: Offset): boolean {
        return offset >= 0 && offset <= this.document.getTotalDocumentLength();
    }

    /**
     +---------------------------+
     |           Logic           |
     +---------------------------+    */

    moveCaretToMouseEvent(event: MouseEvent) {
        let [x, y] = this.view.getRelativePos(event);
        let visual = this.xyToNearestVisual(x, y);

        this.getPrimaryCaret().moveToVisual(visual);

        this.view.resetBlink();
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

    /**
     * Insert text at the specified offset
     * @see type
     */
    insertText(offset: Offset, text: string) {
        // Insert the text at the specified offset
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

        // Delete the character at the specified offset
        const deleted = this.document.deleteAt(offset, n);

        this.view.triggerRepaint();
    }

    deleteSelection(caret: Caret) {
        let selection = caret.getSelectionModel();
        if (!selection.isSelectionActive) return;

        let start = selection.getActualStart();

        this.deleteAt(start, selection.getSelectionLength());
        caret.moveToOffset(start);
    }

    getLineCount() {
        return this.document.getLineCount();
    }

    /**
     +-----------------------+
     |       Components      |
     +-----------------------+    */

    addInlay(element: InlayWidget) {
        this.widgetManager.addInlayWidget(element);
        this.view.triggerRepaint()
    }

    /**
     +---------------------------+
     |      Event Listeners      |
     +---------------------------+    */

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

    /**
     * Whether the document is being modified by the user typing text on the keyboard, as opposed to an intent, a
     * quick fix, a paste, a reformat...
     */
    isUserTyping(): boolean {
        return this.userTyping;
    }

    /**
     * Repeatedly log the fps of the application */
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

    pauseRender() {
        clearInterval(this.renderingProcess);
    }

    resumeRender() {
        this.renderingProcess = setInterval(() => {
            this.view.render();
        }, 20);
    }

    repaintView() {
        this.view.triggerRepaint();
    }

    private restoreFromDocumentView() {
        this.caretModel.getPrimary().moveToOffset(this.documentView.getCaretOffset(), CaretMovementFlags.JUMP);
        this.view.restoreFromDocumentView(this.documentView);
    }

    private observeDocument() {
        const editor = this;
        this.document.addObserver(this, new class implements DocumentListener {
            documentModified(event: DocumentModificationEvent): void {
                editor.repaintView();
            }
        });
    }

    private unobserveDocument(doc: Document): void {
        doc.removeObserver(this);
    }
}
