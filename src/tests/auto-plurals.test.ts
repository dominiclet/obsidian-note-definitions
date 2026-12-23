import { App, TFile } from "obsidian";
import { ConsolidatedDefParser } from "src/core/consolidated-def-parser";
import { DefFileType } from "src/core/file-type";
import { DefFileParseConfig } from "src/settings";

const fs = require("node:fs");

const autoPluralsData = fs.readFileSync(
	"src/tests/def-file-samples/consolidated-auto-plurals.md",
	"utf8",
);

const makeSettings = (
	autoPlurals: boolean,
	enableCaseSensitive: boolean,
): DefFileParseConfig => ({
	defaultFileType: DefFileType.Consolidated,
	divider: {
		underscore: true,
		dash: true,
	},
	autoPlurals,
	enableCaseSensitive,
});

const file = {
	path: "src/tests/consolidated-auto-plurals.md",
};

const parse = (content: string, autoPlurals: boolean, caseSensitive = false) =>
	new ConsolidatedDefParser(
		null as unknown as App,
		file as TFile,
		makeSettings(autoPlurals, caseSensitive),
	).directParseFile(content);

const aliasesOf = (content: string, word: string, autoPlurals = true) =>
	parse(content, autoPlurals).find((d) => d.word === word)?.aliases;

// Simulate what the edit modal does: show the parsed aliases and write them
// back to the file as the alias line of the definition.
const saveWithParsedAliases = (content: string, word: string): string => {
	const aliases = aliasesOf(content, word) ?? [];
	return content.replace(
		new RegExp(`(# ${word}\\n\\n)\\*[^\\n]*\\*`),
		`$1*${aliases.join(", ")}*`,
	);
};

describe("Auto-generated plurals are not duplicated (#190)", () => {
	it("adds generated plurals after the declared aliases", () => {
		expect(aliasesOf(autoPluralsData, "happy")).toEqual([
			"happiness",
			"happies",
			"happinesses",
		]);
	});

	it("does not add a plural that is already declared as an alias", () => {
		expect(aliasesOf(autoPluralsData, "dog")).toEqual(["dogs"]);
	});

	it("removes repeated aliases, comparing case-insensitively by default", () => {
		expect(aliasesOf(autoPluralsData, "cat")).toEqual(["cats"]);
	});

	it("keeps aliases that differ only in case when case-sensitive", () => {
		const cat = parse(autoPluralsData, true, true).find(
			(d) => d.word === "cat",
		);
		expect(cat?.aliases).toEqual(["cats", "Cats"]);
	});

	it("keeps the alias list stable across repeated edits and saves", () => {
		let content = autoPluralsData;
		const first = aliasesOf(content, "happy");
		for (let i = 0; i < 5; i++) {
			content = saveWithParsedAliases(content, "happy");
		}
		expect(aliasesOf(content, "happy")).toEqual(first);
	});

	it("leaves aliases untouched when auto plurals are disabled", () => {
		expect(aliasesOf(autoPluralsData, "happy", false)).toEqual([
			"happiness",
		]);
		expect(aliasesOf(autoPluralsData, "dog", false)).toEqual(["dogs"]);
	});
});
