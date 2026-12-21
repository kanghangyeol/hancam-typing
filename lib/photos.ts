import type { Lang } from './i18n';

/** 사진 단어 게임 데이터: 초등 기초 생활 단어. 사진은 Wikimedia Commons 실제 사진이며 출처·라이선스는 public/photo-credits.json 에도 정리돼 있습니다. */
export type PhotoWord = {
  key: string; category: 'animal' | 'food' | 'object' | 'vehicle' | 'nature';
  ko: string; km: string; en: string; photo: string;
  creditTitle: string; license: string; creditPage: string;
};
export const PHOTO_WORDS: PhotoWord[] = [
 {
  "key": "refrigerator",
  "ko": "냉장고",
  "km": "ទូទឹកកក",
  "en": "refrigerator",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Refrigerator.jpg?width=800",
  "creditTitle": "File:Refrigerator.jpg",
  "license": "Public domain",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Refrigerator.jpg"
 },
 {
  "key": "bicycle",
  "ko": "자전거",
  "km": "កង់",
  "en": "bicycle",
  "category": "vehicle",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Bicycle.jpg?width=800",
  "creditTitle": "File:Bicycle.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Bicycle.jpg"
 },
 {
  "key": "chair",
  "ko": "의자",
  "km": "កៅអី",
  "en": "chair",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Stacked%20chairs%2001.jpg?width=800",
  "creditTitle": "File:Stacked chairs 01.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Stacked_chairs_01.jpg"
 },
 {
  "key": "book",
  "ko": "책",
  "km": "សៀវភៅ",
  "en": "book",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Open%20book.jpg?width=800",
  "creditTitle": "File:Open book.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Open_book.jpg"
 },
 {
  "key": "pencil",
  "ko": "연필",
  "km": "ខ្មៅដៃ",
  "en": "pencil",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Pencil.jpg?width=800",
  "creditTitle": "File:Pencil.jpg",
  "license": "CC BY 2.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Pencil.jpg"
 },
 {
  "key": "apple",
  "ko": "사과",
  "km": "ផ្លែប៉ោម",
  "en": "apple",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Red%20apple.jpg?width=800",
  "creditTitle": "File:Red apple.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Red_apple.jpg"
 },
 {
  "key": "banana",
  "ko": "바나나",
  "km": "ចេក",
  "en": "banana",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Banana.jpg?width=800",
  "creditTitle": "File:Banana.jpg",
  "license": "Public domain",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Banana.jpg"
 },
 {
  "key": "dog",
  "ko": "개",
  "km": "ឆ្កែ",
  "en": "dog",
  "category": "animal",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Labrador%20Retriever.jpg?width=800",
  "creditTitle": "File:Labrador Retriever.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Labrador_Retriever.jpg"
 },
 {
  "key": "cat",
  "ko": "고양이",
  "km": "ឆ្មា",
  "en": "cat",
  "category": "animal",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Cat%20playing%20with%20a%20lizard.jpg?width=800",
  "creditTitle": "File:Cat playing with a lizard.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Cat_playing_with_a_lizard.jpg"
 },
 {
  "key": "car",
  "ko": "자동차",
  "km": "ឡាន",
  "en": "car",
  "category": "vehicle",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Automobile.jpg?width=800",
  "creditTitle": "File:Automobile.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Automobile.jpg"
 },
 {
  "key": "bus",
  "ko": "버스",
  "km": "ឡានក្រុង",
  "en": "bus",
  "category": "vehicle",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Bus.jpg?width=800",
  "creditTitle": "File:Bus.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Bus.jpg"
 },
 {
  "key": "house",
  "ko": "집",
  "km": "ផ្ទះ",
  "en": "house",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/House.jpg?width=800",
  "creditTitle": "File:House.jpg",
  "license": "CC BY 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:House.jpg"
 },
 {
  "key": "door",
  "ko": "문",
  "km": "ទ្វារ",
  "en": "door",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Door.jpg?width=800",
  "creditTitle": "File:Door.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Door.jpg"
 },
 {
  "key": "window",
  "ko": "창문",
  "km": "បង្អួច",
  "en": "window",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Window.jpg?width=800",
  "creditTitle": "File:Window.jpg",
  "license": "Public domain",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Window.jpg"
 },
 {
  "key": "shoes",
  "ko": "신발",
  "km": "ស្បែកជើង",
  "en": "shoes",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Sneakers.jpg?width=800",
  "creditTitle": "File:Sneakers.jpg",
  "license": "CC BY 2.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Sneakers.jpg"
 },
 {
  "key": "hat",
  "ko": "모자",
  "km": "មួក",
  "en": "hat",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Hat.jpg?width=800",
  "creditTitle": "File:Hat.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Hat.jpg"
 },
 {
  "key": "umbrella",
  "ko": "우산",
  "km": "ឆ័ត្រ",
  "en": "umbrella",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Red%20umbrella.jpg?width=800",
  "creditTitle": "File:Red umbrella.jpg",
  "license": "CC BY 2.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Red_umbrella.jpg"
 },
 {
  "key": "clock",
  "ko": "시계",
  "km": "នាឡិកា",
  "en": "clock",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Wall%20clock.jpg?width=800",
  "creditTitle": "File:Wall clock.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Wall_clock.jpg"
 },
 {
  "key": "telephone",
  "ko": "전화기",
  "km": "ទូរស័ព្ទ",
  "en": "telephone",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Telephone.jpg?width=800",
  "creditTitle": "File:Telephone.jpg",
  "license": "CC BY 2.5",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Telephone.jpg"
 },
 {
  "key": "computer",
  "ko": "컴퓨터",
  "km": "កុំព្យូទ័រ",
  "en": "computer",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Computer.jpg?width=800",
  "creditTitle": "File:Computer.jpg",
  "license": "CC0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Computer.jpg"
 },
 {
  "key": "table",
  "ko": "탁자",
  "km": "តុ",
  "en": "table",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Wooden%20table.jpg?width=800",
  "creditTitle": "File:Wooden table.jpg",
  "license": "CC BY 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Wooden_table.jpg"
 },
 {
  "key": "bed",
  "ko": "침대",
  "km": "គ្រែ",
  "en": "bed",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Bed.jpg?width=800",
  "creditTitle": "File:Bed.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Bed.jpg"
 },
 {
  "key": "cup",
  "ko": "컵",
  "km": "ពែង",
  "en": "cup",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Coffee%20cup.jpg?width=800",
  "creditTitle": "File:Coffee cup.jpg",
  "license": "CC BY 2.5",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Coffee_cup.jpg"
 },
 {
  "key": "spoon",
  "ko": "숟가락",
  "km": "ស្លាបព្រា",
  "en": "spoon",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Spoon.jpg?width=800",
  "creditTitle": "File:Spoon.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Spoon.jpg"
 },
 {
  "key": "ball",
  "ko": "공",
  "km": "បាល់",
  "en": "ball",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Soccer%20ball.jpg?width=800",
  "creditTitle": "File:Soccer ball.jpg",
  "license": "CC BY 2.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Soccer_ball.jpg"
 },
 {
  "key": "bag",
  "ko": "가방",
  "km": "កាបូប",
  "en": "bag",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Backpack.jpg?width=800",
  "creditTitle": "File:Backpack.jpg",
  "license": "Public domain",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Backpack.jpg"
 },
 {
  "key": "key",
  "ko": "열쇠",
  "km": "សោ",
  "en": "key",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Key.jpg?width=800",
  "creditTitle": "File:Key.jpg",
  "license": "Public domain",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Key.jpg"
 },
 {
  "key": "egg",
  "ko": "달걀",
  "km": "ស៊ុត",
  "en": "egg",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Egg.jpg?width=800",
  "creditTitle": "File:Egg.jpg",
  "license": "CC BY 2.5",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Egg.jpg"
 },
 {
  "key": "bread",
  "ko": "빵",
  "km": "នំប៉័ង",
  "en": "bread",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Bread.jpg?width=800",
  "creditTitle": "File:Bread.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Bread.jpg"
 },
 {
  "key": "milk",
  "ko": "우유",
  "km": "ទឹកដោះគោ",
  "en": "milk",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Glass%20of%20milk.jpg?width=800",
  "creditTitle": "File:Glass of milk.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Glass_of_milk.jpg"
 },
 {
  "key": "flower",
  "ko": "꽃",
  "km": "ផ្កា",
  "en": "flower",
  "category": "nature",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Red%20flower.jpg?width=800",
  "creditTitle": "File:Red flower.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Red_flower.jpg"
 },
 {
  "key": "rabbit",
  "ko": "토끼",
  "km": "ទន្សាយ",
  "en": "rabbit",
  "category": "animal",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Rabbit.jpg?width=800",
  "creditTitle": "File:Rabbit.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Rabbit.jpg"
 }
];
