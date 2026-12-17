import {ExtensionPoint} from "../../../../../core/plugins/extensionPoints/ExtensionPoint";
import {ContextActionProvider} from "./ContextActionProvider";

/**
 *
 * @author Atzitz Amos
 * @date 11/19/2026
 * @since 1.0.0
 */
export class ContextActionProviderRegistry {
    private static readonly contextActionEP = new ExtensionPoint("contextActions", ContextActionProvider)

    static getAllProviders() {
        return this.contextActionEP.getAll();
    }
}
