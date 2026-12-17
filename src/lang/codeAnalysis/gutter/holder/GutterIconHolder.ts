import {GutterComponent} from "../../../../editor/ui/gutter/components/GutterComponent";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
export class GutterIconHolder {
    private readonly icons: GutterComponent[] = [];

    public addGutterIcon(icon: GutterComponent) {
        this.icons.push(icon);
    }

    public getIcons(): GutterComponent[] {
        return this.icons;
    }
}
