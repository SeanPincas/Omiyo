import { expect, test } from 'vitest';
import { withSoftHyphen } from './softHyphen.ts';

test('only a long name gets a place to break', () => {
	expect(withSoftHyphen('Transportation')).toBe('Transpor\u00ADtation');
	expect(withSoftHyphen('Technology')).toBe('Tech\u00ADnology');
	expect(withSoftHyphen('Station')).toBe('Station');
});
