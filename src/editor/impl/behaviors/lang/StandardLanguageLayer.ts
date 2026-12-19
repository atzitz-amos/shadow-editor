import {ILanguageLayer} from "../../../core/behaviors/lang/ILanguageLayer";
import {LanguageBase} from "../../../../lang/LanguageBase";
import {CharTypedBehavior} from "../../../core/behaviors/behavior/CharTypedBehavior";
import {CopyBehavior} from "../../../core/behaviors/behavior/CopyBehavior";
import {CtrlDeleteBehavior} from "../../../core/behaviors/behavior/CtrlDeleteBehavior";
import {CutBehavior} from "../../../core/behaviors/behavior/CutBehavior";
import {DeleteBackwardBehavior} from "../../../core/behaviors/behavior/DeleteBackwardBehavior";
import {DeleteForwardBehavior} from "../../../core/behaviors/behavior/DeleteForwardBehavior";
import {EnterPressedBehavior} from "../../../core/behaviors/behavior/EnterPressedBehavior";
import {PasteBehavior} from "../../../core/behaviors/behavior/PasteBehavior";
import {ShiftTabPressedBehavior} from "../../../core/behaviors/behavior/ShiftTabPressedBehavior";
import {TabPressedBehavior} from "../../../core/behaviors/behavior/TabPressedBehavior";
import {EditorBehavior} from "../../../core/behaviors/EditorBehavior";
import {BehaviorHandlingMode} from "../../../core/behaviors/manager/BehaviorHandlingMode";
import {GlobalState} from "../../../../core/global/GlobalState";
import {KeyReleasedEvent, MouseMovedEvent} from "../../events/PhysicalEvents";
import {LangRegistry} from "../../../../lang/LangRegistry";
import {TokenHoverAction} from "../../../../lang/codeAnalysis/tokenhover/TokenHoverAction";
import {Token} from "../../../../lang/syntax/builder/tokens/Token";
import {EditorBehaviorContext} from "../../../core/behaviors/context/EditorBehaviorContext";
import {UndoStack} from "../../../core/undo/UndoStack";
import {SynDocumentManager} from "../../../../lang/syntax/manager/SynDocumentManager";

/**
 *
 * @author Atzitz Amos
 * @date 6/23/2026
 * @since 1.0.0
 */
export class StandardLanguageLayer implements ILanguageLayer {
    private language: LanguageBase;

    private tokenHoverTimeouts: NodeJS.Timeout[] = [];
    private activeTokenHovers: TokenHoverAction[] = [];
    private activeHoverToken: Token | null = null;
    private activeHoverContext: EditorBehaviorContext | null = null;

    constructor() {
        GlobalState.getMainEventBus().subscribe(this, MouseMovedEvent.SUBSCRIBER, e => this.onMouseMoved(e));
        GlobalState.getMainEventBus().subscribe(this, KeyReleasedEvent.SUBSCRIBER, e => this.onKeyReleased(e));
    }

    getCharTypedBehavior(): CharTypedBehavior {
        return CharTypedBehavior.wrapping(this, ctx => {
            for (const action of GlobalState.getLangRegistry().getAllSmartInsertActions(this.language)) {
                if (action.isApplicable(ctx)) {
                    const handlingMode = UndoStack.undoableAction(ctx.getEditor(), "type", () => action.invoke(ctx), true);
                    if (handlingMode === BehaviorHandlingMode.HANDLED) return BehaviorHandlingMode.HANDLED;
                    else UndoStack.discardFrame(ctx.getEditor());
                }
            }

            return BehaviorHandlingMode.FORWARD;
        });
    }

    getDeleteBackwardBehavior(): DeleteBackwardBehavior {
        return DeleteBackwardBehavior.wrapping(this, ctx => {
            for (const action of GlobalState.getLangRegistry().getAllSmartDeleteActions(this.language)) {
                if (action.isApplicable(ctx)) {
                    const handlingMode = UndoStack.undoableAction(ctx.getEditor(), "delete", () => action.invoke(ctx), true);
                    if (handlingMode === BehaviorHandlingMode.HANDLED) return BehaviorHandlingMode.HANDLED;
                    else UndoStack.discardFrame(ctx.getEditor());
                }
            }
            return BehaviorHandlingMode.FORWARD;
        });
    }

    getDeleteForwardBehavior(): DeleteForwardBehavior {
        return DeleteForwardBehavior.wrapping(this, ctx => {
            for (const action of GlobalState.getLangRegistry().getAllSmartDeleteActions(this.language)) {
                if (action.isApplicable(ctx)) {
                    const handlingMode = UndoStack.undoableAction(ctx.getEditor(), "delete", () => action.invoke(ctx), true);
                    if (handlingMode === BehaviorHandlingMode.HANDLED) return BehaviorHandlingMode.HANDLED;
                    else UndoStack.discardFrame(ctx.getEditor());
                }
            }
            return BehaviorHandlingMode.FORWARD;
        });
    }

    getCtrlDeleteBehavior(): CtrlDeleteBehavior {
        return CtrlDeleteBehavior.wrapping(this, ctx => {
            for (const action of GlobalState.getLangRegistry().getAllSmartDeleteActions(this.language)) {
                if (action.isApplicable(ctx)) {
                    const handlingMode = UndoStack.undoableAction(ctx.getEditor(), "delete", () => action.invoke(ctx), true);
                    if (handlingMode === BehaviorHandlingMode.HANDLED) return BehaviorHandlingMode.HANDLED;
                    else UndoStack.discardFrame(ctx.getEditor());
                }
            }
            return BehaviorHandlingMode.FORWARD;
        });
    }

    getEnterPressedBehavior(): EnterPressedBehavior {
        return EnterPressedBehavior.wrapping(this, ctx => {
            for (const action of GlobalState.getLangRegistry().getAllSmartEnterActions(this.language)) {
                if (action.isApplicable(ctx)) {
                    const handlingMode = UndoStack.undoableAction(ctx.getEditor(), "enter", () => action.invoke(ctx));
                    if (handlingMode === BehaviorHandlingMode.HANDLED) return BehaviorHandlingMode.HANDLED;
                    else UndoStack.discardFrame(ctx.getEditor());
                }
            }
            return BehaviorHandlingMode.FORWARD;
        });
    }

    getTabPressedBehavior(): TabPressedBehavior {
        return EditorBehavior.FORWARD_ALL;
    }

    getShiftTabPressedBehavior(): ShiftTabPressedBehavior {
        return EditorBehavior.FORWARD_ALL;
    }

    getCopyBehavior(): CopyBehavior {
        return EditorBehavior.FORWARD_ALL;
    }

    getCutBehavior(): CutBehavior {
        return EditorBehavior.FORWARD_ALL;
    }

    getPasteBehavior(): PasteBehavior {
        return EditorBehavior.FORWARD_ALL;
    }

    getLanguage(): LanguageBase {
        return this.language;
    }

    setLanguage(language: LanguageBase): void {
        this.language = language;
    }

    dispose(): void {
        GlobalState.getMainEventBus().unsubscribeAll(this);

        this.clearTokenHoverTimeouts();
        if (this.activeHoverContext) this.cleanupTokenHovers(this.activeHoverContext, null);
        this.activeHoverContext = null;
    }

    private onMouseMoved(event: MouseMovedEvent) {
        const editor = event.getEditor();
        const ctx = new EditorBehaviorContext(editor, editor.getPrimaryCaret());

        this.clearTokenHoverTimeouts();

        const offset = editor.xyToExactOffset(event.getRelativeXY());
        if (!offset) return this.cleanupTokenHovers(ctx, null);

        const tokenAt = editor.getOpenedDocument().getTokenAt(offset);
        this.cleanupTokenHovers(ctx, tokenAt);
        if (!tokenAt) return;
        this.activeHoverContext = ctx;

        const tokenHovers = LangRegistry.getInstance().getAllTokenHoverActions(this.language);
        const synDocument = SynDocumentManager.getSynDocument(editor.getOpenedDocument());

        for (const tokenHover of tokenHovers) {
            if (!this.hoverRequirementsSatisfied(tokenHover, tokenAt, event.getEvent())) continue;

            if (tokenHover.isApplicable(ctx, tokenAt)) {
                this.tokenHoverTimeouts.push(setTimeout(() => {
                    this.activeTokenHovers.push(tokenHover);
                    tokenHover.execute(ctx, synDocument.getTree(), tokenAt);
                }, tokenHover.getDelay()));
            }
        }
    }

    private clearTokenHoverTimeouts() {
        for (const timeout of this.tokenHoverTimeouts) {
            clearTimeout(timeout);
        }
        this.tokenHoverTimeouts = [];
    }

    private cleanupTokenHovers(ctx: EditorBehaviorContext, tokenAt: Token | null) {
        if (tokenAt === this.activeHoverToken) return;
        for (const hover of this.activeTokenHovers) {
            hover.cleanup(ctx);
        }
        this.activeTokenHovers = [];
        this.activeHoverToken = tokenAt;
    }

    private hoverRequirementsSatisfied(tokenHover: TokenHoverAction, token: Token, event: any) {
        return (!tokenHover.requiresAlt(token) || event.altKey)
            && (!tokenHover.requiresShift(token) || event.shiftKey)
            && (!tokenHover.requiresControl(token) || event.ctrlKey);

    }

    private onKeyReleased(event: KeyReleasedEvent) {
        const ctx = new EditorBehaviorContext(event.getEditor(), event.getEditor().getPrimaryCaret());

        const newHovers: TokenHoverAction[] = [];
        for (const hover of this.activeTokenHovers) {
            if (this.hoverRequirementsSatisfied(hover, this.activeHoverToken!, event.getEvent())) {
                newHovers.push(hover);
            } else {
                hover.cleanup(ctx);
            }
        }

        this.activeTokenHovers = newHovers;
    }
}