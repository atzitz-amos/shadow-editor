import {Editor} from "../../../Editor";
import {HTMLView} from "./HTMLView";
import {HTMLViewUtils} from "./HTMLViewUtils";
import {HTMLUtils} from "../../../../core/utils/HTMLUtils";
import {TextAttributeKey} from "../../highlighter/style/TextAttributeKey";
import {HighlightTextEffects} from "../../highlighter/effects/HighlightTextEffects";
import {VisibleEditor} from "../../../VisibleEditor";

/**
 * Represents multiple inline span HTML elements in the editor UI linked together as a single view.
 *
 * @author Atzitz Amos
 * @date 09/06/2025
 * @since 1.0.0
 */
export class HTMLSpanView implements HTMLView {
    private readonly stylesheet: CSSStyleDeclaration;

    constructor(private editor: VisibleEditor, private elements: HTMLElement[]) {
        this.stylesheet = HTMLViewUtils.createStyleProxy(elements);
    }

    addEventListener(event: string, listener: (e: any) => void): unknown {
        return this.elements.forEach(e => e.addEventListener(event, listener, true));
    }

    isInBound(x: number, y: number, delta: number = 5): boolean {
        return this.elements.some(e => HTMLUtils.isInBound(e, x, y, delta));
    }

    getElementsAt(x: int, y: int): HTMLElement[] {
        return this.elements.filter(e => HTMLUtils.isInBound(e, x, y, 15));
    }

    getCombinedChildren(): Element[] {
        return this.elements.map(x => x.children).reduce((a, b) => {
            let array = Array.from(a);
            array.push(...Array.from(b));
            return array;
        }, [] as Element[]);
    }

    getClassName(): string {
        let classNames: Set<string> = new Set<string>(this.elements.map(x => x.className.trim()).filter(x => x.length > 0).flatMap(x => x.split(" ")));
        return Array.from(classNames).join(" ");
    }

    getClientHeight(): number {
        return this.elements[0].clientHeight;
    }

    getClientWidth(): number {
        return this.elements.map(x => x.clientWidth).reduce((a, b) => a + b, 0);
    }

    getClientTop(): number {
        return this.elements[0].clientTop;
    }

    getClientLeft(): number {
        return Math.min(...this.elements.map(x => x.clientLeft))
    }

    getBBox(): DOMRect {
        let rects = this.elements.map(e => e.getBoundingClientRect());
        let left = Math.min(...rects.map(r => r.left));
        let top = Math.min(...rects.map(r => r.top));
        let right = Math.max(...rects.map(r => r.right));
        let bottom = Math.max(...rects.map(r => r.bottom));
        return new DOMRect(left, top, right - left, bottom - top);
    }

    getInnerHTML(): string {
        return this.elements.map(e => e.innerHTML).join("");
    }

    getTextContent(): string {
        return this.elements.map(e => e.textContent).join("");
    }

    getCommonTagName(): string {
        return this.elements[0].tagName;
    }

    getPreviousElementSibling(): HTMLElement | null {
        return this.elements[0].previousElementSibling as HTMLElement | null;
    }

    getNextElementSibling(): Element | null {
        return this.elements[this.elements.length - 1].nextElementSibling;
    }

    getParentElement(): HTMLElement | null {
        return this.elements[0].parentElement;
    }

    getCommonStylesheet(): CSSStyleDeclaration {
        return this.stylesheet;
    }

    applyTextAttributes(attributes: TextAttributeKey, effects: HighlightTextEffects | null): void {
        for (const element of this.elements) {
            attributes.applyStyle(element);
            if (effects) {
                effects.applyTo(element);
            }
        }
    }

    getAssociatedElements(): HTMLElement[] {
        return this.elements;
    }

    getEditor(): VisibleEditor {
        return this.editor;
    }

    addClass(cls: string): void {
        this.elements.forEach(e => e.classList.add(cls));
    }

    removeClass(cls: string): void {
        this.elements.forEach(e => e.classList.remove(cls));
    }

}