import {
	App,
	Component,
	MarkdownRenderer,
	normalizePath,
	Modal,
} from "obsidian";
import { Definition } from "src/core/model";

let defModal: DefinitionModal;

export class DefinitionModal extends Component {
	app: App;
	modal: Modal;

	constructor(app: App) {
		super();
		this.app = app;
		this.modal = new Modal(app);
	}

	open(definition: Definition) {
		this.modal.contentEl.empty();
		this.modal.contentEl.createEl("h1", {
			text: definition.word,
		});
		this.modal.contentEl.createEl("i", {
			text: definition.aliases.join(", "),
		});
		// markdown-rendered applies Obsidian's reading view styles, e.g. table borders and padding
		const defContent = this.modal.contentEl.createEl("div", {
			cls: "markdown-rendered definition-content",
			attr: {
				ctx: "def-popup",
			},
		});
		MarkdownRenderer.render(
			this.app,
			definition.definition,
			defContent,
			normalizePath(definition.file.path) ?? "",
			this,
		);
		this.modal.open();
	}
}

export function initDefinitionModal(app: App) {
	defModal = new DefinitionModal(app);
	return defModal;
}

export function getDefinitionModal() {
	return defModal;
}
