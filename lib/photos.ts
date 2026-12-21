import type { Lang } from './i18n';

/** 사진 단어 게임 데이터. 사진은 Wikimedia Commons 실제 사진이며 출처·라이선스는 public/photo-credits.json 에도 정리돼 있습니다. */
export type PhotoWord = {
  key: string; category: 'animal' | 'food' | 'object' | 'vehicle' | 'nature';
  ko: string; km: string; en: string; photo: string;
  creditTitle: string; license: string; creditPage: string;
};
export const PHOTO_WORDS: PhotoWord[] = [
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
  "key": "dog",
  "ko": "개",
  "km": "ឆ្កែ",
  "en": "dog",
  "category": "animal",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/White%20dog%20sleeping%20on%20the%20floor%20with%20puppies%20after%20nursing%20in%20Don%20Det%20Laos.jpg?width=800",
  "creditTitle": "File:White dog sleeping on the floor with puppies after nursing in Don Det Laos.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:White_dog_sleeping_on_the_floor_with_puppies_after_nursing_in_Don_Det_Laos.jpg"
 },
 {
  "key": "elephant",
  "ko": "코끼리",
  "km": "ដំរី",
  "en": "elephant",
  "category": "animal",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/African%20bush%20elephants%20%28Loxodonta%20africana%29%20female%20with%20six-week-old%20baby.jpg?width=800",
  "creditTitle": "File:African bush elephants (Loxodonta africana) female with six-week-old baby.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:African_bush_elephants_(Loxodonta_africana)_female_with_six-week-old_baby.jpg"
 },
 {
  "key": "panda",
  "ko": "판다",
  "km": "ខ្លាឃ្មុំផេនដា",
  "en": "panda",
  "category": "animal",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Lightmatter%20panda.jpg?width=800",
  "creditTitle": "File:Lightmatter panda.jpg",
  "license": "CC BY 1.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Lightmatter_panda.jpg"
 },
 {
  "key": "owl",
  "ko": "부엉이",
  "km": "សត្វទីទុយ",
  "en": "owl",
  "category": "animal",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Eastern%20screech%20owl%20rehabilitated%20after%20eye%20injury%20%2844333%29.jpg?width=800",
  "creditTitle": "File:Eastern screech owl rehabilitated after eye injury (44333).jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Eastern_screech_owl_rehabilitated_after_eye_injury_(44333).jpg"
 },
 {
  "key": "monkey",
  "ko": "원숭이",
  "km": "ស្វា",
  "en": "monkey",
  "category": "animal",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Golden%20monkey%20%28Cercopithecus%20kandti%29%20eating.jpg?width=800",
  "creditTitle": "File:Golden monkey (Cercopithecus kandti) eating.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Golden_monkey_(Cercopithecus_kandti)_eating.jpg"
 },
 {
  "key": "fish",
  "ko": "물고기",
  "km": "ត្រី",
  "en": "fish",
  "category": "animal",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Fantail%20Goldfish%20Carrot.jpg?width=800",
  "creditTitle": "File:Fantail Goldfish Carrot.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Fantail_Goldfish_Carrot.jpg"
 },
 {
  "key": "rabbit",
  "ko": "토끼",
  "km": "ទន្សាយ",
  "en": "rabbit",
  "category": "animal",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Domestic%20rabbit%20with%20large%20ears.jpg?width=800",
  "creditTitle": "File:Domestic rabbit with large ears.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Domestic_rabbit_with_large_ears.jpg"
 },
 {
  "key": "apple",
  "ko": "사과",
  "km": "ប៉ោម",
  "en": "apple",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Red%20Apple.jpg?width=800",
  "creditTitle": "File:Red Apple.jpg",
  "license": "CC BY 2.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Red_Apple.jpg"
 },
 {
  "key": "banana",
  "ko": "바나나",
  "km": "ចេក",
  "en": "banana",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Cavendish%20banana%20from%20Maracaibo.jpg?width=800",
  "creditTitle": "File:Cavendish banana from Maracaibo.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Cavendish_banana_from_Maracaibo.jpg"
 },
 {
  "key": "mango",
  "ko": "망고",
  "km": "ស្វាយ",
  "en": "mango",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Mangos%20-%20single%20and%20halved.jpg?width=800",
  "creditTitle": "File:Mangos - single and halved.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Mangos_-_single_and_halved.jpg"
 },
 {
  "key": "coconut",
  "ko": "코코넛",
  "km": "ដូង",
  "en": "coconut",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Coconuts%20-%20single%20and%20cracked%20open.jpg?width=800",
  "creditTitle": "File:Coconuts - single and cracked open.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Coconuts_-_single_and_cracked_open.jpg"
 },
 {
  "key": "bread",
  "ko": "빵",
  "km": "នំប៉័ង",
  "en": "bread",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Fresh%20made%20bread%2005.jpg?width=800",
  "creditTitle": "File:Fresh made bread 05.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Fresh_made_bread_05.jpg"
 },
 {
  "key": "egg",
  "ko": "달걀",
  "km": "ពងមាន់",
  "en": "egg",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Chicken%20Egg%20without%20Eggshell%205859.jpg?width=800",
  "creditTitle": "File:Chicken Egg without Eggshell 5859.jpg",
  "license": "CC BY 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Chicken_Egg_without_Eggshell_5859.jpg"
 },
 {
  "key": "orange",
  "ko": "오렌지",
  "km": "ក្រូច",
  "en": "orange",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Orange%20Fruit%20Close-up.jpg?width=800",
  "creditTitle": "File:Orange Fruit Close-up.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Orange_Fruit_Close-up.jpg"
 },
 {
  "key": "strawberry",
  "ko": "딸기",
  "km": "ស្ត្រប៊ែរី",
  "en": "strawberry",
  "category": "food",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Still%20life%20with%20strawberries%20in%20a%20crystal%20bowl.jpg?width=800",
  "creditTitle": "File:Still life with strawberries in a crystal bowl.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Still_life_with_strawberries_in_a_crystal_bowl.jpg"
 },
 {
  "key": "pencil",
  "ko": "연필",
  "km": "ខ្មៅដៃ",
  "en": "pencil",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Colouring%20pencils.jpg?width=800",
  "creditTitle": "File:Colouring pencils.jpg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Colouring_pencils.jpg"
 },
 {
  "key": "ball",
  "ko": "공",
  "km": "បាល់",
  "en": "ball",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Soccer%20ball%20on%20grass.jpg?width=800",
  "creditTitle": "File:Soccer ball on grass.jpg",
  "license": "CC BY 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Soccer_ball_on_grass.jpg"
 },
 {
  "key": "clock",
  "ko": "시계",
  "km": "នាឡិកា",
  "en": "clock",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Pendulum%20clock%20by%20Jacob%20Kock%2C%20antique%20furniture%20photography%2C%20IMG%200931%20edit.jpg?width=800",
  "creditTitle": "File:Pendulum clock by Jacob Kock, antique furniture photography, IMG 0931 edit.jpg",
  "license": "CC0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Pendulum_clock_by_Jacob_Kock,_antique_furniture_photography,_IMG_0931_edit.jpg"
 },
 {
  "key": "umbrella",
  "ko": "우산",
  "km": "ឆ័ត្រ",
  "en": "umbrella",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Colorful%20umbrellas.jpg?width=800",
  "creditTitle": "File:Colorful umbrellas.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Colorful_umbrellas.jpg"
 },
 {
  "key": "camera",
  "ko": "카메라",
  "km": "កាមេរ៉ា",
  "en": "camera",
  "category": "object",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Cameras%20Zenit%2011.jpg?width=800",
  "creditTitle": "File:Cameras Zenit 11.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Cameras_Zenit_11.jpg"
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
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Books%20on%20the%20shelf%20%D0%9A%D0%BD%D0%B8%D0%B3%D0%B8%20%D0%BD%D0%B0%20%D0%BF%D0%BE%D0%BB%D0%BA%D0%B5.jpg?width=800",
  "creditTitle": "File:Books on the shelf Книги на полке.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Books_on_the_shelf_%D0%9A%D0%BD%D0%B8%D0%B3%D0%B8_%D0%BD%D0%B0_%D0%BF%D0%BE%D0%BB%D0%BA%D0%B5.jpg"
 },
 {
  "key": "tuktuk",
  "ko": "툭툭",
  "km": "ម៉ូតូកង់បី",
  "en": "tuk-tuk",
  "category": "vehicle",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/2016%20Phnom%20Penh%2C%20Kambod%C5%BCa%C5%84ski%20tuk-tuk%20%2802%29.jpg?width=800",
  "creditTitle": "File:2016 Phnom Penh, Kambodżański tuk-tuk (02).jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:2016_Phnom_Penh,_Kambod%C5%BCa%C5%84ski_tuk-tuk_(02).jpg"
 },
 {
  "key": "bus",
  "ko": "버스",
  "km": "ឡានក្រុង",
  "en": "bus",
  "category": "vehicle",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Landskrona%20City%20bus%201.jpg?width=800",
  "creditTitle": "File:Landskrona City bus 1.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Landskrona_City_bus_1.jpg"
 },
 {
  "key": "airplane",
  "ko": "비행기",
  "km": "យន្តហោះ",
  "en": "airplane",
  "category": "vehicle",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Flying%20Airplane%20in%20the%20Sky.jpg?width=800",
  "creditTitle": "File:Flying Airplane in the Sky.jpg",
  "license": "CC BY 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Flying_Airplane_in_the_Sky.jpg"
 },
 {
  "key": "bicycle",
  "ko": "자전거",
  "km": "កង់",
  "en": "bicycle",
  "category": "vehicle",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Parked%20bicycle%20with%20graffitied%20building%20facade%20and%20doors%20in%20Amsterdam.jpg?width=800",
  "creditTitle": "File:Parked bicycle with graffitied building facade and doors in Amsterdam.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Parked_bicycle_with_graffitied_building_facade_and_doors_in_Amsterdam.jpg"
 },
 {
  "key": "boat",
  "ko": "배",
  "km": "ទូក",
  "en": "boat",
  "category": "vehicle",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Boat%20in%20front%20of%20the%20Sea%20Mills%20Viaduct%20-%20DSC%200901.jpg?width=800",
  "creditTitle": "File:Boat in front of the Sea Mills Viaduct - DSC 0901.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Boat_in_front_of_the_Sea_Mills_Viaduct_-_DSC_0901.jpg"
 },
 {
  "key": "lotus",
  "ko": "연꽃",
  "km": "ផ្កាឈូក",
  "en": "lotus",
  "category": "nature",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Lotus%20flower%20%28978659%29.jpg?width=800",
  "creditTitle": "File:Lotus flower (978659).jpg",
  "license": "CC0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Lotus_flower_(978659).jpg"
 },
 {
  "key": "palm",
  "ko": "야자수",
  "km": "ដើមត្នោត",
  "en": "palm tree",
  "category": "nature",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Palm%20tree%20Alcazar%20of%20Seville.jpg?width=800",
  "creditTitle": "File:Palm tree Alcazar of Seville.jpg",
  "license": "CC BY-SA 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Palm_tree_Alcazar_of_Seville.jpg"
 },
 {
  "key": "mountain",
  "ko": "산",
  "km": "ភ្នំ",
  "en": "mountain",
  "category": "nature",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Zagedan%20Lakes%2C%20Mountain%20cirque%2C%20Caucasus%20Mountains.jpg?width=800",
  "creditTitle": "File:Zagedan Lakes, Mountain cirque, Caucasus Mountains.jpg",
  "license": "CC BY 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Zagedan_Lakes,_Mountain_cirque,_Caucasus_Mountains.jpg"
 },
 {
  "key": "beach",
  "ko": "해변",
  "km": "ឆ្នេរ",
  "en": "beach",
  "category": "nature",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Beach%20of%20Cape%20Fiolent%2C%20Crimea.jpg?width=800",
  "creditTitle": "File:Beach of Cape Fiolent, Crimea.jpg",
  "license": "CC BY 4.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Beach_of_Cape_Fiolent,_Crimea.jpg"
 },
 {
  "key": "angkor",
  "ko": "앙코르와트",
  "km": "អង្គរវត្ត",
  "en": "Angkor Wat",
  "category": "nature",
  "photo": "https://commons.wikimedia.org/wiki/Special:FilePath/Angkor%20Wat%20Sunrise%20%28209237385%29.jpeg?width=800",
  "creditTitle": "File:Angkor Wat Sunrise (209237385).jpeg",
  "license": "CC BY-SA 3.0",
  "creditPage": "https://commons.wikimedia.org/wiki/File:Angkor_Wat_Sunrise_(209237385).jpeg"
 }
];
export const photoWordLabel = (w: PhotoWord, lang: Lang) => w[lang];
