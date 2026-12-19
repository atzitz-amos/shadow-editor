import {IncrementalLexer} from "./syntax/builder/lexer/IncrementalLexer";
import {ExtensionPointSupplier} from "../core/plugins/extensionPoints/ExtensionPointSupplier";
import {HighlighterBase} from "./highlighter/HighlighterBase";
import {Icon} from "../core/ui/icons/Icon";
import {ILexer} from "./syntax/builder/lexer/ILexer";

export abstract class LanguageBase implements ExtensionPointSupplier {
    public static readonly PLAIN_TEXT = new class extends LanguageBase {
        public getKey(): string {
            return "plainText"
        }

        public getDisplayName(): string {
            return "Plain Text"
        }

        public getDefaultExtension(): string {
            return "";
        }

        public createLexer(): IncrementalLexer {
            throw new Error("Method not implemented.");
        }

        public createHighlighter(): HighlighterBase {
            throw new Error("Method not implemented.");
        }

    };

    /**
     * Whether a contribution registered for the languages `applicable` applies to `language`,
     * either directly or through one of its base languages.
     */
    public static isApplicable(applicable: LanguageBase[], language: LanguageBase | null | undefined): boolean {
        return !!language && applicable.some(candidate => language.isKindOf(candidate));
    }

    /**
     * Calls `lookup` for `language`, then for each of its base languages, and returns the first result found.
     * The closest language always wins, so a dialect can override what it would otherwise inherit.
     */
    public static findInHierarchy<T>(language: LanguageBase | null | undefined, lookup: (language: LanguageBase) => T | null | undefined): T | null {
        for (let current = language; current; current = current.getBaseLanguage()) {
            const result = lookup(current);
            if (result !== null && result !== undefined) return result;
        }
        return null;
    }

    public abstract getKey(): string;

    public abstract getDisplayName(): string;

    public abstract getDefaultExtension(): string;

    public abstract createLexer(): ILexer;

    public abstract createHighlighter(): HighlighterBase;

    public getIcon(): Icon | null {
        return null;
    }

    /**
     * The language this one is a dialect of. Everything registered for the base language (intents, inspections,
     * completion, smart actions, ...) applies to the dialect as well, and the base language's parser and code style
     * are used unless the dialect defines its own.
     */
    public getBaseLanguage(): LanguageBase | null {
        return null;
    }

    /**
     * Whether this language is `other`, or a direct or indirect dialect of it.
     */
    public isKindOf(other: LanguageBase): boolean {
        return this === other || (this.getBaseLanguage()?.isKindOf(other) ?? false);
    }
}