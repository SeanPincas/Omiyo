// Everyday words for beginners. They are the words of the day, and until the dictionary is built
// (backend Phase 10) they also help the add-word form to know some kanji.

import type { KnownWord } from './wordFinder.ts';

const lines = `
花 はな flower
空 そら sky
魚 さかな fish
夢 ゆめ dream
道 みち road
海 うみ sea
山 やま mountain
川 かわ river
月 つき moon
星 ほし star
雪 ゆき snow
風 かぜ wind
森 もり forest
木 き tree
石 いし stone
火 ひ fire
水 みず water
朝 あさ morning
夜 よる night
春 はる spring
夏 なつ summer
秋 あき autumn
冬 ふゆ winter
犬 いぬ dog
猫 ねこ cat
鳥 とり bird
馬 うま horse
虫 むし insect
手 て hand
目 め eye
耳 みみ ear
口 くち mouth
足 あし foot, leg
心 こころ heart, mind
声 こえ voice
歌 うた song
本 ほん book
紙 かみ paper
車 くるま car
駅 えき station
町 まち town
店 みせ shop
家 いえ house, home
窓 まど window
庭 にわ garden
茶 ちゃ tea
卵 たまご egg
肉 にく meat
米 こめ rice
塩 しお salt
友達 ともだち friend
家族 かぞく family
先生 せんせい teacher
学生 がくせい student
電車 でんしゃ train
天気 てんき weather
時間 じかん time
仕事 しごと work
言葉 ことば word, language
旅行 りょこう travel
音楽 おんがく music
写真 しゃしん photograph
`;

export const commonWords: KnownWord[] = lines
	.trim()
	.split('\n')
	.map((line) => {
		const [written, kana, ...meaning] = line.split(' ');
		return { written, kana, meaning: meaning.join(' ') };
	});
