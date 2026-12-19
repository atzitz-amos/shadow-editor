import {IntentBase} from "../IntentBase";
import {SynNode} from "../../../syntax/api/SynNode";
import {Editor} from "../../../../editor/Editor";
import {IntentsAnalysis} from "./IntentsAnalysis";

export class ApplicableIntent {
    constructor(public readonly intent: IntentBase, public readonly node: SynNode) {
    }

    async execute(editor: Editor): Promise<void> {
        await IntentsAnalysis.executeIntent(editor, this);
    }
}