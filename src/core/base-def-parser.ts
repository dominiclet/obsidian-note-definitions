import { DefFileParseConfig, getSettings } from "src/settings";

var pluralize = require("pluralize");

export class BaseDefParser {
	parseSettings: DefFileParseConfig;

	constructor(parseSettings?: DefFileParseConfig) {
		this.parseSettings = parseSettings
			? parseSettings
			: this.getParseSettings();
	}

	calculatePlurals(aliases: string[]) {
		let plurals: string[] = [];

		if (this.parseSettings.autoPlurals) {
			aliases.forEach((alias) => {
				let pl = pluralize(alias);
				if (pl !== alias) {
					plurals.push(pl);
				}
			});
		}

		return plurals;
	}

	// Build the final alias list for a definition: the declared aliases followed
	// by any auto-generated plurals, without duplicates. Declared aliases are
	// kept as written (apart from repeated entries).
	//
	// Generated plurals end up in the edit modal and are written back to the
	// file when the definition is saved, so without de-duplication the same
	// plural would be appended again on every parse and edit (see #190).
	// Duplicates are compared the same way lookups are (respecting the case
	// sensitivity setting), and the first occurrence is kept.
	buildAliases(phrase: string, aliases: string[]): string[] {
		const caseSensitive = !!this.parseSettings.enableCaseSensitive;
		const normalise = (text: string) => {
			const trimmed = String(text ?? "").trim();
			return caseSensitive ? trimmed : trimmed.toLowerCase();
		};

		const seen = new Set<string>();
		const result: string[] = [];
		const addUnique = (alias: string) => {
			const key = normalise(alias);
			if (!key || seen.has(key)) {
				return;
			}
			seen.add(key);
			result.push(alias);
		};

		aliases.forEach(addUnique);
		// A generated plural that equals the phrase itself adds nothing
		seen.add(normalise(phrase));
		this.calculatePlurals([phrase].concat(aliases)).forEach(addUnique);
		return result;
	}

	getParseSettings(): DefFileParseConfig {
		return getSettings().defFileParseConfig;
	}
}
