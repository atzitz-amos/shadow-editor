import {IdeIconListItem} from "../../../../core/ui/lib/lists/IdeIconListItem";
import {HTMLUtils} from "../../../../core/utils/HTMLUtils";
import {FaIcon} from "../../../../core/ui/icons/FaIcon";
import {ContextActionBase} from "./provider/ContextActionBase";

/**
 * The row of a {@link ContextActionBase}, with an arrow at its end if the action has a submenu.
 *
 * @author Atzitz Amos
 * @date 12/17/2026
 * @since 1.0.0
 */
export class ContextActionListItem extends IdeIconListItem<ContextActionBase> {
    public static isSubmenuArrow(target: EventTarget | null): boolean {
        return target instanceof Element && target.closest(".context-action-submenu-arrow") !== null;
    }

    public draw(): void {
        super.draw();
        if (!this.getData().hasSubmenu()) return;

        const arrow = HTMLUtils.createElement("span.context-action-submenu-arrow", this.getUnderlyingElement());
        arrow.appendChild(FaIcon.solid("fa-chevron-right").toHTML());
        arrow.addEventListener("dblclick", e => e.stopPropagation());
    }
}
