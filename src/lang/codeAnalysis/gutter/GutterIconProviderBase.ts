import {SynNodeVisitor} from "../../syntax/visitors/SynNodeVisitor";
import {LanguageBase} from "../../LanguageBase";
import {GutterIconHolder} from "./holder/GutterIconHolder";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
export abstract class GutterIconProviderBase {
    abstract buildVisitor(holder: GutterIconHolder): SynNodeVisitor;

    abstract getId(): string;

    abstract getApplicableLanguages(): LanguageBase[];
}
