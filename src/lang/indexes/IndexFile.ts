import {ReferenceResolver} from "./resolve/ReferenceResolver";
import {SynNamedElement} from "../syntax/impl/reference/SynNamedElement";
import {ResolveScope} from "./resolve/ResolveScope";

/**
 *
 * @author Atzitz Amos
 * @date 8/28/2026
 * @since 1.0.0
 */
export interface IndexFile extends ReferenceResolver {
    getParents(): IndexFile[];

    getAllDeclarations(scope: ResolveScope): Map<string, SynNamedElement>;

    makeAvailable(file: IndexFile): void;
}
