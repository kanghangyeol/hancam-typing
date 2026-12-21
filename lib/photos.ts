import type { Lang } from './i18n';

/** 사진 단어 게임 데이터: 초등 2학년 수준의 쉬운 단어. Wikimedia Commons 실제 사진을 public/photos 에 내려받아 쓰며 출처·라이선스는 public/photo-credits.json 에도 정리돼 있습니다. */
export type PhotoWord = {
  key: string; category: 'animal' | 'food' | 'object' | 'vehicle' | 'nature';
  ko: string; km: string; en: string; photo: string;
  creditTitle: string; license: string; creditPage: string;
};
export const PHOTO_WORDS: PhotoWord[] = [
 {
  "key": "apple",
  "category": "food",
  "ko": "사과",
  "km": "ផ្លែប៉ោម",
  "en": "apple",
  "photo": "/photos/apple.webp",
  "creditTitle": "File:Pink lady and cross section.jpg",
  "license": "GFDL 1.2",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Pink_lady_and_cross_section.jpg"
 },
 {
  "key": "banana",
  "category": "food",
  "ko": "바나나",
  "km": "ចេក",
  "en": "banana",
  "photo": "/photos/banana.webp",
  "creditTitle": "File:Cavendish Banana DS.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Cavendish_Banana_DS.jpg"
 },
 {
  "key": "mango",
  "category": "food",
  "ko": "망고",
  "km": "ស្វាយ",
  "en": "mango",
  "photo": "/photos/mango.webp",
  "creditTitle": "File:Mangos - single and halved.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Mangos_-_single_and_halved.jpg"
 },
 {
  "key": "egg",
  "category": "food",
  "ko": "달걀",
  "km": "ស៊ុត",
  "en": "egg",
  "photo": "/photos/egg.webp",
  "creditTitle": "File:Eierdoosmet10eierengevuld2010.jpg",
  "license": "Public domain",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Eierdoosmet10eierengevuld2010.jpg"
 },
 {
  "key": "milk",
  "category": "food",
  "ko": "우유",
  "km": "ទឹកដោះគោ",
  "en": "milk",
  "photo": "/photos/milk.webp",
  "creditTitle": "File:Glass of Milk (33657535532).jpg",
  "license": "CC BY 2.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Glass_of_Milk_(33657535532).jpg"
 },
 {
  "key": "bread",
  "category": "food",
  "ko": "빵",
  "km": "នំប៉័ង",
  "en": "bread",
  "photo": "/photos/bread.webp",
  "creditTitle": "File:Weißbrot-1.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Wei%C3%9Fbrot-1.jpg"
 },
 {
  "key": "rice",
  "category": "food",
  "ko": "밥",
  "km": "បាយ",
  "en": "rice",
  "photo": "/photos/rice.webp",
  "creditTitle": "File:Meshi 001.jpg",
  "license": "CC0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Meshi_001.jpg"
 },
 {
  "key": "dog",
  "category": "animal",
  "ko": "개",
  "km": "ឆ្កែ",
  "en": "dog",
  "photo": "/photos/dog.webp",
  "creditTitle": "File:Golde33443.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Golde33443.jpg"
 },
 {
  "key": "cat",
  "category": "animal",
  "ko": "고양이",
  "km": "ឆ្មា",
  "en": "cat",
  "photo": "/photos/cat.webp",
  "creditTitle": "File:Siam lilacpoint.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Siam_lilacpoint.jpg"
 },
 {
  "key": "cow",
  "category": "animal",
  "ko": "소",
  "km": "គោ",
  "en": "cow",
  "photo": "/photos/cow.webp",
  "creditTitle": "File:Cow (Fleckvieh breed) Oeschinensee Slaunger 2009-07-07.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Cow_(Fleckvieh_breed)_Oeschinensee_Slaunger_2009-07-07.jpg"
 },
 {
  "key": "pig",
  "category": "animal",
  "ko": "돼지",
  "km": "ជ្រូក",
  "en": "pig",
  "photo": "/photos/pig.webp",
  "creditTitle": "File:Pig farm Vampula 1.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Pig_farm_Vampula_1.jpg"
 },
 {
  "key": "fish",
  "category": "animal",
  "ko": "물고기",
  "km": "ត្រី",
  "en": "fish",
  "photo": "/photos/fish.webp",
  "creditTitle": "File:Gold fish1.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Gold_fish1.jpg"
 },
 {
  "key": "bird",
  "category": "animal",
  "ko": "새",
  "km": "បក្សី",
  "en": "bird",
  "photo": "/photos/bird.webp",
  "creditTitle": "File:House sparrow male in Prospect Park (53532).jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:House_sparrow_male_in_Prospect_Park_(53532).jpg"
 },
 {
  "key": "duck",
  "category": "animal",
  "ko": "오리",
  "km": "ទា",
  "en": "duck",
  "photo": "/photos/duck.webp",
  "creditTitle": "File:Anas platyrhynchos male female quadrat.jpg",
  "license": "CC BY-SA 2.5",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Anas_platyrhynchos_male_female_quadrat.jpg"
 },
 {
  "key": "rabbit",
  "category": "animal",
  "ko": "토끼",
  "km": "ទន្សាយ",
  "en": "rabbit",
  "photo": "/photos/rabbit.webp",
  "creditTitle": "File:Heimtier 004 2023 08 26.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Heimtier_004_2023_08_26.jpg"
 },
 {
  "key": "elephant",
  "category": "animal",
  "ko": "코끼리",
  "km": "ដំរី",
  "en": "elephant",
  "photo": "/photos/elephant.webp",
  "creditTitle": "File:Elephas maximus (Bandipur).jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Elephas_maximus_(Bandipur).jpg"
 },
 {
  "key": "monkey",
  "category": "animal",
  "ko": "원숭이",
  "km": "ស្វា",
  "en": "monkey",
  "photo": "/photos/monkey.webp",
  "creditTitle": "File:Ubud Monkey Family.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Ubud_Monkey_Family.jpg"
 },
 {
  "key": "book",
  "category": "object",
  "ko": "책",
  "km": "សៀវភៅ",
  "en": "book",
  "photo": "/photos/book.webp",
  "creditTitle": "File:Theodor Fontane Der Stechlin.jpg",
  "license": "CC BY 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Theodor_Fontane_Der_Stechlin.jpg"
 },
 {
  "key": "pencil",
  "category": "object",
  "ko": "연필",
  "km": "ខ្មៅដៃ",
  "en": "pencil",
  "photo": "/photos/pencil.webp",
  "creditTitle": "File:Pencils hb.jpg",
  "license": "CC BY 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Pencils_hb.jpg"
 },
 {
  "key": "bag",
  "category": "object",
  "ko": "가방",
  "km": "កាបូប",
  "en": "bag",
  "photo": "/photos/bag.webp",
  "creditTitle": "File:Rucksack1.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Rucksack1.jpg"
 },
 {
  "key": "chair",
  "category": "object",
  "ko": "의자",
  "km": "កៅអី",
  "en": "chair",
  "photo": "/photos/chair.webp",
  "creditTitle": "File:Set of fourteen side chairs MET DP110780.jpg",
  "license": "CC0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Set_of_fourteen_side_chairs_MET_DP110780.jpg"
 },
 {
  "key": "cup",
  "category": "object",
  "ko": "컵",
  "km": "ពែង",
  "en": "cup",
  "photo": "/photos/cup.webp",
  "creditTitle": "File:Mug of Tea.JPG",
  "license": "Public domain",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Mug_of_Tea.JPG"
 },
 {
  "key": "spoon",
  "category": "object",
  "ko": "숟가락",
  "km": "ស្លាបព្រា",
  "en": "spoon",
  "photo": "/photos/spoon.webp",
  "creditTitle": "File:Soup Spoon.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Soup_Spoon.jpg"
 },
 {
  "key": "ball",
  "category": "object",
  "ko": "공",
  "km": "បាល់",
  "en": "ball",
  "photo": "/photos/ball.webp",
  "creditTitle": "File:Adidas Trionda ball.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Adidas_Trionda_ball.jpg"
 },
 {
  "key": "hat",
  "category": "object",
  "ko": "모자",
  "km": "មួក",
  "en": "hat",
  "photo": "/photos/hat.webp",
  "creditTitle": "File:Felthat.jpg",
  "license": "CC BY 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Felthat.jpg"
 },
 {
  "key": "shoes",
  "category": "object",
  "ko": "신발",
  "km": "ស្បែកជើង",
  "en": "shoes",
  "photo": "/photos/shoes.webp",
  "creditTitle": "File:Air Jordan 1 Banned.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Air_Jordan_1_Banned.jpg"
 },
 {
  "key": "key",
  "category": "object",
  "ko": "열쇠",
  "km": "កូនសោ",
  "en": "key",
  "photo": "/photos/key.webp",
  "creditTitle": "File:Car Keys.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Car_Keys.jpg"
 },
 {
  "key": "bed",
  "category": "object",
  "ko": "침대",
  "km": "គ្រែ",
  "en": "bed",
  "photo": "/photos/bed.webp",
  "creditTitle": "File:Berlin Villa Borsig Tegel asv2019-08 img09.jpg",
  "license": "FAL",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Berlin_Villa_Borsig_Tegel_asv2019-08_img09.jpg"
 },
 {
  "key": "car",
  "category": "vehicle",
  "ko": "자동차",
  "km": "ឡាន",
  "en": "car",
  "photo": "/photos/car.webp",
  "creditTitle": "File:White Toyota Corolla sedan in San Jose California dllu.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:White_Toyota_Corolla_sedan_in_San_Jose_California_dllu.jpg"
 },
 {
  "key": "bus",
  "category": "vehicle",
  "ko": "버스",
  "km": "ឡានក្រុង",
  "en": "bus",
  "photo": "/photos/bus.webp",
  "creditTitle": "File:IC CE school bus (shortened chassis).jpg",
  "license": "CC BY-SA 2.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:IC_CE_school_bus_(shortened_chassis).jpg"
 },
 {
  "key": "bicycle",
  "category": "vehicle",
  "ko": "자전거",
  "km": "កង់",
  "en": "bicycle",
  "photo": "/photos/bicycle.webp",
  "creditTitle": "File:Left side of Flying Pigeon.jpg",
  "license": "CC BY 2.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Left_side_of_Flying_Pigeon.jpg"
 },
 {
  "key": "house",
  "category": "object",
  "ko": "집",
  "km": "ផ្ទះ",
  "en": "house",
  "photo": "/photos/house.webp",
  "creditTitle": "File:Country cottage, Inch Island - geograph.org.uk - 3951065 (cropped).jpg",
  "license": "CC BY-SA 2.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Country_cottage,_Inch_Island_-_geograph.org.uk_-_3951065_(cropped).jpg"
 },
 {
  "key": "flower",
  "category": "nature",
  "ko": "꽃",
  "km": "ផ្កា",
  "en": "flower",
  "photo": "/photos/flower.webp",
  "creditTitle": "File:Sunflower sky backdrop.jpg",
  "license": "GFDL 1.2",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Sunflower_sky_backdrop.jpg"
 },
 {
  "key": "tree",
  "category": "nature",
  "ko": "나무",
  "km": "ដើមឈើ",
  "en": "tree",
  "photo": "/photos/tree.webp",
  "creditTitle": "File:Usamljeni jasen - panoramio (cropped).jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Usamljeni_jasen_-_panoramio_(cropped).jpg"
 }
];
