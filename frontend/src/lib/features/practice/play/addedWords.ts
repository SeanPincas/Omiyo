// Easy words that Omiyo adds when there are too few saved words for a game. Checked by hand.
// The names are those of the first categories, so an added word fits the category that is played.

export interface AddedWord {
	/** Empty for a word in katakana */
	kanji: string | null;
	kana: string;
	meaning: string;
	category: string;
}

const lists: Record<string, string> = {
	Animals: `
犬 いぬ dog
猫 ねこ cat
鳥 とり bird
馬 うま horse
牛 うし cow
魚 さかな fish
虫 むし insect
亀 かめ turtle
熊 くま bear
猿 さる monkey
羊 ひつじ sheep
豚 ぶた pig
- ライオン lion
- パンダ panda
- ペンギン penguin
- コアラ koala
- ハムスター hamster`,
	Colors: `
赤 あか red
青 あお blue
白 しろ white
黒 くろ black
緑 みどり green
茶色 ちゃいろ brown
金色 きんいろ gold
紫 むらさき purple
- ピンク pink
- オレンジ orange
- グレー gray`,
	Nature: `
花 はな flower
海 うみ sea
空 そら sky
山 やま mountain
月 つき moon
雨 あめ rain
木 き tree
水 みず water
川 かわ river
星 ほし star
雪 ゆき snow
風 かぜ wind
森 もり forest
石 いし stone`,
	Food: `
卵 たまご egg
肉 にく meat
米 こめ uncooked rice
塩 しお salt
野菜 やさい vegetable
果物 くだもの fruit
砂糖 さとう sugar
豆 まめ beans
- パン bread
- ケーキ cake
- トマト tomato
- バナナ banana
- サラダ salad
- チーズ cheese
- カレー curry`,
	Drinks: `
お茶 おちゃ tea
牛乳 ぎゅうにゅう cow's milk
お湯 おゆ hot water
紅茶 こうちゃ black tea
- コーヒー coffee
- ジュース juice
- ミルク milk
- ソーダ soda
- ココア cocoa`,
	Family: `
母 はは my mother
父 ちち my father
姉 あね my older sister
兄 あに my older brother
妹 いもうと younger sister
弟 おとうと younger brother
家族 かぞく family
子供 こども child
友達 ともだち friend
赤ちゃん あかちゃん baby`,
	Home: `
家 いえ house
窓 まど window
庭 にわ garden
部屋 へや room
机 つくえ desk
椅子 いす chair
鍵 かぎ key
箱 はこ box
台所 だいどころ kitchen
- ドア door
- テレビ television
- テーブル table
- ベッド bed
- ソファ sofa`,
	School: `
本 ほん book
紙 かみ paper
学校 がっこう school
先生 せんせい teacher
学生 がくせい student
鉛筆 えんぴつ pencil
教室 きょうしつ classroom
宿題 しゅくだい homework
- ノート notebook
- ペン pen
- テスト test
- クラス class`,
	Travel: `
駅 えき station
町 まち town
道 みち road
地図 ちず map
切符 きっぷ ticket
旅行 りょこう trip
橋 はし bridge
- ホテル hotel
- カメラ camera
- パスポート passport`,
	Transportation: `
車 くるま car
電車 でんしゃ train
船 ふね ship
自転車 じてんしゃ bicycle
飛行機 ひこうき airplane
- バス bus
- タクシー taxi
- トラック truck
- バイク motorbike`,
	'Daily Life': `
朝 あさ morning
夜 よる night
今日 きょう today
手 て hand
目 め eye
耳 みみ ear
口 くち mouth
時計 とけい clock
傘 かさ umbrella
店 みせ shop
- シャツ shirt
- スプーン spoon
- シャワー shower`,
	Work: `
仕事 しごと work
会社 かいしゃ company
電話 でんわ telephone
会議 かいぎ meeting
- メール email
- パソコン computer`
};

export const addedWords: AddedWord[] = Object.entries(lists).flatMap(([category, lines]) =>
	lines
		.trim()
		.split('\n')
		.map((line) => {
			const [first, second, ...rest] = line.split(' ');
			return first === '-'
				? { kanji: null, kana: second, meaning: rest.join(' '), category }
				: { kanji: first, kana: second, meaning: rest.join(' '), category };
		})
);
