import {EditorPlugin} from "../../core/plugins/loader/Plugin";

export default class TSLangPlugin extends EditorPlugin {
    getId(): string {
        return "default.tsLang";
    }
}
