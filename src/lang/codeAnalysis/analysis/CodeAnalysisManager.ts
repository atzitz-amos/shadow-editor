import {CodeAnalysisPass} from "./api/CodeAnalysisPass";
import {SynDocument} from "../../syntax/api/document/SynDocument";
import {SynNodeVisitor} from "../../syntax/visitors/SynNodeVisitor";
import {CollectionUtils} from "../../../core/utils/collection/CollectionUtils";
import {SynLazyVisitorOptimizer} from "../../syntax/visitors/SynLazyVisitorOptimizer";
import {ExtensionPoint} from "../../../core/plugins/extensionPoints/ExtensionPoint";
import {
    ReferenceCollectorAnalysisPassProvider
} from "../references/collector/ReferenceCollectorAnalysisPassProvider";
import {
    InspectionsCodeAnalysisPassProvider
} from "../inspections/analysis/InspectionsCodeAnalysisPassProvider";
import {AnnotatorsCodeAnalysisPassProvider} from "../annotators/AnnotatorsCodeAnalysisPassProvider";
import {CodeAnalysisPassProvider} from "./api/CodeAnalysisPassProvider";
import {GutterIconCodeAnalysisPassProvider} from "../gutter/GutterIconCodeAnalysisPassProvider";

/**
 *
 * @author Atzitz Amos
 * @date 10/22/2026
 * @since 1.0.0
 */
export class CodeAnalysisManager {
    private static readonly instance: CodeAnalysisManager = new CodeAnalysisManager();

    private static readonly codeAnalysisPassEP = new ExtensionPoint("codeAnalysis/pass", CodeAnalysisPassProvider)
        .withDefaultContributors(
            ReferenceCollectorAnalysisPassProvider.INSTANCE,
            InspectionsCodeAnalysisPassProvider.INSTANCE,
            AnnotatorsCodeAnalysisPassProvider.INSTANCE,
            GutterIconCodeAnalysisPassProvider.INSTANCE
        );

    public static getInstance() {
        return this.instance;
    }

    public ensureUpToDate(synDocument: SynDocument) {
        if (synDocument.getModificationTimestamp() === synDocument.getCodeAnalysisHolder().getLastUpdatedTimestamp()) {
            return synDocument.getCodeAnalysisHolder();
        }
        this.runCodeAnalysis(synDocument);
        return synDocument.getCodeAnalysisHolder();
    }

    public getPassProviders(): CodeAnalysisPassProvider<any>[] {
        return CodeAnalysisManager.codeAnalysisPassEP.getAll();
    }

    public forceRunCodeAnalysis(synDocument: SynDocument) {
        this.runCodeAnalysis(synDocument);
    }

    private runCodeAnalysis(synDocument: SynDocument) {
        const providers = CodeAnalysisManager.codeAnalysisPassEP.getAll();

        const visitors: Map<number, SynNodeVisitor[]> = new Map<number, SynNodeVisitor[]>();
        const passes: CodeAnalysisPass<any>[] = [];

        for (const provider of providers) {
            const pass = provider.createPass(synDocument);
            CollectionUtils.getOrSet(visitors, provider.getPriority(), () => []).push(...pass.collectVisitors());
            passes.push(pass);
        }

        new SynLazyVisitorOptimizer(visitors).visitNode(synDocument.getTree());

        synDocument.getCodeAnalysisHolder().setCodeAnalysisPasses(passes);
    }
}
