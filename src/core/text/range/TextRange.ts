import {Serializable, SerializableType} from "../../persistence/serializable/Serializable";
import {Document} from "../../../editor/core/document/Document";
import {TrackedRange} from "./TrackedRange";

export type HasRange = { getTextRange(): TextRange };

/**
 * Represents a TextRange in the editor
 */
export class TextRange implements Serializable {
    start: Offset;
    end: Offset;

    constructor(begin: Offset, end: Offset) {
        this.start = begin;
        this.end = end;
    }

    /**
     * Create a new TextRange around the supplied offset.
     * */
    static around(v: Offset): TextRange {
        return new TextRange(v, v + 1);
    }

    static at(v: Offset): TextRange {
        return new TextRange(v, v);
    }

    static enclosing(items: (HasRange | TextRange)[]) {
        let start = 0, end = 0;
        for (const item of items) {
            const textRange = (item instanceof TextRange) ? item : item.getTextRange();
            if (textRange.start < start) start = textRange.start;
            if (textRange.end > end) end = textRange.end;
        }

        return new TextRange(start, end);
    }

    getStart() {
        return this.start;
    }

    getEnd() {
        return this.end;
    }

    serialize(): SerializableType {
        return {
            start: this.start,
            end: this.end
        };
    }

    moveBy(offset: Offset) {
        this.start += offset;
        this.end += offset;
    }

    intersects(other: TextRange) {
        return this.start <= other.getEnd() && this.end >= other.getStart();
    }

    contains(offset: Offset): boolean ;

    contains(range: TextRange): boolean;

    contains(value: Offset | TextRange): boolean {
        if (typeof value === "number") {
            return this.start <= value && this.end >= value;
        }
        return this.start <= value.getStart() && this.end >= value.getEnd();
    }

    union(other: TextRange) {
        // Returns a new TextRange that encloses both this and the other range
        const newStart = Math.min(this.start, other.getStart());
        const newEnd = Math.max(this.end, other.getEnd());
        return new TextRange(newStart, newEnd);
    }

    clone() {
        return new TextRange(this.start, this.end);
    }

    is(range: TextRange) {
        return this.start === range.start && this.end === range.end;
    }

    getLength() {
        return this.end - this.start;
    }

    delta(offset: Offset) {
        return new TextRange(this.start + offset, this.end + offset);
    }

    toString() {
        return `[${this.start}:${this.end}]`;
    }

    shiftedBy(delta: number) {
        return new TextRange(this.start + delta, this.end + delta);
    }
}


export type TextContext = {
    begin: Offset;
    end: Offset;
    text: string;
};
