// Chrome and Edge can translate on the computer itself: free, without a key, and nothing is sent away.
// Other browsers do not have it. Then there is no translation, and both sentences are typed by hand.

type Language = 'ja' | 'en';
type Pair = { sourceLanguage: Language; targetLanguage: Language };

interface BrowserTranslator {
	translate(text: string): Promise<string>;
}

interface TranslatorMaker {
	availability(pair: Pair): Promise<'unavailable' | 'downloadable' | 'downloading' | 'available'>;
	create(pair: Pair): Promise<BrowserTranslator>;
}

export type Translate = (text: string, from: Language) => Promise<string | undefined>;

const ready = new Map<Language, Promise<BrowserTranslator>>();

/** The first time the browser downloads the languages, so it can take a while. */
export const translateHere: Translate = async (text, from) => {
	const maker = (globalThis as { Translator?: TranslatorMaker }).Translator;
	if (!maker) return undefined;
	const pair: Pair = { sourceLanguage: from, targetLanguage: from === 'ja' ? 'en' : 'ja' };
	try {
		if (!ready.has(from)) {
			if ((await maker.availability(pair)) === 'unavailable') return undefined;
			ready.set(from, maker.create(pair));
		}
		return await (await ready.get(from)!).translate(text);
	} catch {
		ready.delete(from); // The next word tries again
		return undefined;
	}
};
