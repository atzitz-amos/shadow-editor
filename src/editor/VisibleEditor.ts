import {View} from "./ui/view/View";
import {EventBus} from "../core/events/EventBus";
import {ProjectFile} from "../core/project/filesystem/tree/ProjectFile";
import {Document} from "./core/document/Document";
import {DocumentView} from "./core/document/view/DocumentView";
import {LogicalPosition} from "./core/coordinate/LogicalPosition";
import {VisualPosition} from "./core/coordinate/VisualPosition";
import {XYPoint} from "./core/coordinate/XYPoint";
import {LineWindow} from "./core/coordinate/LineWindow";
import {TextRange} from "../core/text/range/TextRange";
import {Caret, CaretModel} from "./core/caret/Caret";
import {EditorCoordinateMapper} from "./core/coordinate/EditorCoordinateMapper";
import {LanguageBase} from "../lang/LanguageBase";
import {InlayWidget} from "./ui/inline/widget/inlay/InlayWidget";
import {WidgetManager} from "./core/components/WidgetManager";
import {InlayManager} from "./core/inlay/InlayManager";
import {ICustomHighlighter} from "../lang/highlighter/custom/ICustomHighlighter";
import {Disposable} from "../core/ui/api/Disposable";

/**
 *
 * @author Atzitz Amos
 * @date 12/18/2026
 * @since 1.0.0
 */
export interface VisibleEditor extends Disposable {
    getId(): number;

    attach(element: HTMLElement): void;

    setWidthHeight(width: number, height: number): void;

    isAttached(): boolean;

    isDisposed(): boolean;

    getRootElement(): HTMLElement;

    getView(): View;

    getCurrentLanguage(): LanguageBase | null;

    getOpenedFile(): ProjectFile | null;

    getOpenedDocument(): Document;

    changeDocument(documentView: DocumentView): void;

    getDocumentView(): DocumentView;

    getEventBus(): EventBus;

    getCoordinateMapper(): EditorCoordinateMapper;

    getWidgetManager(): WidgetManager;

    getInlayManager(): InlayManager;

    getCustomHighlighter(): ICustomHighlighter | null;

    addInlay(element: InlayWidget): void;

    isValidOffset(offset: Offset): boolean;

    offsetToLogical(offset: number): LogicalPosition;

    offsetToVisual(offset: Offset): VisualPosition;

    logicalToOffset(logical: LogicalPosition): Offset;

    logicalToVisual(logical: LogicalPosition): VisualPosition;

    visualToOffset(visual: VisualPosition): Offset;

    visualToLogical(visual: VisualPosition): LogicalPosition;

    logicalToXY(pos: LogicalPosition): XYPoint;

    visualToXY(pos: VisualPosition): XYPoint;

    xyToNearestVisual(x: number, y: number): VisualPosition;

    xyToNearestLogical(x: number, y: number): LogicalPosition;

    xyToExactOffset(xy: XYPoint): number | null;

    yToLine(y: number): number;

    getLineCount(): number;

    /**
     * The lines of the document this editor shows. Unlike {@link getLineCount}, which is always the one of the
     * document, it tells how far the editor scrolls.
     */
    getLineWindow(): LineWindow;

    /** How many empty lines can be scrolled to past the last one */
    getOverscrollLines(): number;

    getFullRange(): TextRange;

    getPrimaryCaret(): Caret;

    getCaretModel(): CaretModel;

    onKeyUp(event: KeyboardEvent): void;

    onKeyDown(event: KeyboardEvent): void;

    onMouseDown(event: MouseEvent): void;

    onMouseUp(event: MouseEvent): void;

    onMouseMove(event: MouseEvent): void;

    onType(event: InputEvent): void;

    pauseRender(): void;

    resumeRender(): void;

    repaintView(): void;
}
