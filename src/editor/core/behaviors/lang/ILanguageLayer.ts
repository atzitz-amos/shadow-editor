import {IBehaviorProvider} from "../IBehaviorProvider";
import {LanguageBase} from "../../../../lang/LanguageBase";
import {Disposable} from "../../../../core/ui/api/Disposable";

/**
 *
 * @author Atzitz Amos
 * @date 6/22/2026
 * @since 1.0.0
 */
export interface ILanguageLayer extends IBehaviorProvider, Disposable {
    getLanguage(): LanguageBase;

    setLanguage(language: LanguageBase): void;
}
