import {EventBus} from "../core/events/EventBus";
import {TextRange} from "../core/text/range/TextRange";
import {LanguageBase} from "../lang/LanguageBase";
import {Caret, CaretModel, CaretMovementFlags} from "./core/caret/Caret";
import {EditorCoordinateMapper} from "./core/coordinate/EditorCoordinateMapper";
import {LogicalPosition} from "./core/coordinate/LogicalPosition";
import {VisualPosition} from "./core/coordinate/VisualPosition";
import {XYPoint} from "./core/coordinate/XYPoint";
import {LineWindow} from "./core/coordinate/LineWindow";
import {Document, DocumentListener} from "./core/document/Document";
import {DocumentView} from "./core/document/view/DocumentView";
import {EditorCurrentId} from "./Editor";
import {InlayWidget} from "./ui/inline/widget/inlay/InlayWidget";
import {View} from "./ui/view/View";
import {GlobalState} from "../core/global/GlobalState";
import {VisibleEditor} from "./VisibleEditor";
import {WidgetManager} from "./core/components/WidgetManager";
import {InlayManager} from "./core/inlay/InlayManager";
import {DocumentModificationEvent} from "./core/document/events/DocumentModificationEvent";
import {HTMLUtils} from "../core/utils/HTMLUtils";
import {ContextResolver} from "../core/keybinds/context/ContextResolver";
import {CommonDataKeys} from "../core/keybinds/context/data/CommonDataKeys";
import {EditorAttachedEvent} from "./impl/events/EditorAttachedEvent";
import {Scheduler} from "../core/scheduler/Scheduler";
import {EditorDocumentChangedEvent} from "./impl/events/EditorDocumentChangedEvent";
import {ICustomHighlighter} from "../lang/highlighter/custom/ICustomHighlighter";
import {EditorKeyContextManager} from "./core/keycontext/EditorKeyContextManager";

/**
 *
 * @author Atzitz Amos
 * @date 12/18/2026
 * @since 1.0.0
 */
export abstract class VisibleEditorBase implements VisibleEditor {
    protected readonly id: number;

    protected root: HTMLElement;
    protected _attached: boolean = false;
    protected _disposed: boolean = false;
    protected readonly view: View;
    protected readonly coordinateMapper: EditorCoordinateMapper;
    protected document: Document;
    protected documentView: DocumentView;
    protected readonly widgetManager: WidgetManager;
    protected readonly inlayManager: InlayManager;
    protected readonly caretModel: CaretModel;
    protected readonly eventBus: EventBus;
    private renderingProcess: any;
    private unregisterContext: (() => void) | null = null;

    constructor(documentView: DocumentView) {
        this.id = EditorCurrentId.next();

        this.eventBus = GlobalState.getMainEventBus().createSubBus(`editor-${this.id}.bus`);

        this.widgetManager = new WidgetManager(this);

        this.view = new View(this);

        this.document = documentView.getDocument();
        this.documentView = documentView;
        this.observeDocument();

        this.inlayManager = new InlayManager(this);
        this.coordinateMapper = new EditorCoordinateMapper(this.view);

        this.caretModel = new CaretModel(this, this.offsetToLogical(documentView.getCaretOffset()));

        if (!GlobalState.isReady()) {
            throw new Error("No running shadow app instance found");
        }
    }

    getId(): number {
        return this.id;
    }

    attach(element: HTMLElement) {
        if (this._disposed) throw new Error("Editor is disposed.");
        if (this._attached) throw new Error("Editor is already attached to a DOM element.");

        this.root = HTMLUtils.createElement('div.editor', element) as HTMLDivElement;
        this.unregisterContext = ContextResolver.register(this.root, {
            provide: key => {
                if (key === CommonDataKeys.EDITOR) return this;
                if (key === CommonDataKeys.TEXT_AREA) return true;
                return undefined;
            }
        });

        Scheduler.defer(() => {
            if (this._disposed) return;

            this.view.onAttached(this.root);
            this.restoreFromDocumentView()
        });

        this.eventBus.asyncPublish(new EditorAttachedEvent(this, this.root));
        this.resumeRender();

        this._attached = true;
    }

    setWidthHeight(width: number, height: number) {
        if (this._disposed) return;

        const vLineCount = Math.floor(height / this.view.getLineHeight());
        const vCharCount = Math.floor(width / this.view.getCharSize());

        this.view.getProperties().setWidth(vCharCount * this.view.getCharSize());
        this.view.getProperties().setHeight(vLineCount * this.view.getLineHeight());
        this.view.setResizeDirty();
    }

    isAttached() {
        return this._attached;
    }

    isDisposed(): boolean {
        return this._disposed;
    }

    /**
     * Removes the editor from the page and releases everything it listens to. It cannot be used afterwards.
     */
    dispose(): void {
        if (this._disposed) return;
        this._disposed = true;

        this.pauseRender();
        this.unobserveDocument(this.document);

        this.widgetManager.clearAllOverlays();
        this.widgetManager.clearGutterComponents();
        this.view.destroy();
        EditorKeyContextManager.getInstance().release(this);

        this.unregisterContext?.();
        this.root?.remove();
        this._attached = false;

        this.eventBus.dispose();
    }

    getRootElement(): HTMLElement {
        return this.root;
    }

    getView(): View {
        return this.view;
    }

    getCurrentLanguage(): LanguageBase | null {
        return this.document.getLanguage();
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

        this.eventBus.syncPublish(new EditorDocumentChangedEvent(this, oldDocument, this.documentView));
    }

    getEventBus(): EventBus {
        return this.eventBus;
    }

    getCoordinateMapper(): EditorCoordinateMapper {
        return this.coordinateMapper;
    }

    getCustomHighlighter(): ICustomHighlighter | null {
        return null;
    }

    getWidgetManager(): WidgetManager {
        return this.widgetManager;
    }

    getInlayManager(): InlayManager {
        return this.inlayManager;
    }

    addInlay(element: InlayWidget) {
        this.widgetManager.addInlayWidget(element);
        this.view.triggerRepaint()
    }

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

    getLineCount() {
        return this.document.getLineCount();
    }

    getLineWindow(): LineWindow {
        return this.documentView.getLineWindow();
    }

    getOverscrollLines(): number {
        return 2;
    }

    getFullRange() {
        return new TextRange(0, this.document.getTotalDocumentLength());
    }

    isValidOffset(offset: Offset): boolean {
        return offset >= 0 && offset <= this.document.getTotalDocumentLength();
    }

    getPrimaryCaret(): Caret {
        return this.caretModel.getPrimary();
    }

    getCaretModel(): CaretModel {
        return this.caretModel
    }

    abstract onKeyUp(event: KeyboardEvent): void;

    abstract onKeyDown(event: KeyboardEvent): void;

    abstract onMouseDown(event: MouseEvent): void;

    abstract onMouseUp(event: MouseEvent): void ;

    abstract onMouseMove(event: MouseEvent): void;

    abstract onType(event: InputEvent): void;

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

    private restoreFromDocumentView() {
        this.caretModel.getPrimary().moveToOffset(this.documentView.getCaretOffset(), CaretMovementFlags.JUMP);
        this.view.restoreFromDocumentView(this.documentView);
    }
}