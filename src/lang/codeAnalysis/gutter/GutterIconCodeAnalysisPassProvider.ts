import {ExtensionPoint} from "../../../core/plugins/extensionPoints/ExtensionPoint";
import {SynDocument} from "../../syntax/api/document/SynDocument";
import {CodeAnalysisPass} from "../analysis/api/CodeAnalysisPass";
import {CodeAnalysisPassProvider} from "../analysis/api/CodeAnalysisPassProvider";
import {GutterIconProviderBase} from "./GutterIconProviderBase";
import {GutterIconCodeAnalysisPass} from "./GutterIconCodeAnalysisPass";
import {GutterIconHolder} from "./holder/GutterIconHolder";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
export class GutterIconCodeAnalysisPassProvider extends CodeAnalysisPassProvider<GutterIconHolder> {
    public static readonly INSTANCE = new GutterIconCodeAnalysisPassProvider();

    private static readonly providersEP: ExtensionPoint<GutterIconProviderBase> = new ExtensionPoint("gutterIcons", GutterIconProviderBase);

    createPass(document: SynDocument): CodeAnalysisPass<GutterIconHolder> {
        return new GutterIconCodeAnalysisPass(document, GutterIconCodeAnalysisPassProvider.providersEP.getAll());
    }

    getPriority(): number {
        return 100;
    }
}
