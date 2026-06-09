/** Realistic name pools per nationality, EN transliteration + AR. */

export interface Nationality {
  key: string;
  en: string;
  ar: string;
  first: { en: string; ar: string }[];
  last: { en: string; ar: string }[];
}

export const NATIONALITIES: Nationality[] = [
  {
    key: "filipino",
    en: "Filipino",
    ar: "فلبيني",
    first: [
      { en: "Mark", ar: "مارك" },
      { en: "Jomar", ar: "جومار" },
      { en: "Reynaldo", ar: "رينالدو" },
      { en: "Joel", ar: "جويل" },
      { en: "Rodel", ar: "رودِل" },
      { en: "Christian", ar: "كريستيان" },
      { en: "Arnel", ar: "أرنيل" },
      { en: "Dexter", ar: "دكستر" },
      { en: "Ramon", ar: "رامون" },
      { en: "Edgardo", ar: "إدغاردو" },
    ],
    last: [
      { en: "Santos", ar: "سانتوس" },
      { en: "Reyes", ar: "رييس" },
      { en: "Dela Cruz", ar: "دي لا كروز" },
      { en: "Bautista", ar: "باوتيستا" },
      { en: "Villanueva", ar: "فيلانويفا" },
      { en: "Garcia", ar: "غارسيا" },
    ],
  },
  {
    key: "bangladeshi",
    en: "Bangladeshi",
    ar: "بنغلاديشي",
    first: [
      { en: "Rakib", ar: "راكب" },
      { en: "Shahidul", ar: "شهيد الإسلام" },
      { en: "Mizanur", ar: "ميزان الرحمن" },
      { en: "Habibur", ar: "حبيب الرحمن" },
      { en: "Jashim", ar: "جاسم" },
      { en: "Nazrul", ar: "نذر الإسلام" },
      { en: "Anwar", ar: "أنور" },
      { en: "Faruk", ar: "فاروق" },
      { en: "Kamal", ar: "كمال" },
      { en: "Sohel", ar: "سوهيل" },
    ],
    last: [
      { en: "Hossain", ar: "حسين" },
      { en: "Islam", ar: "الإسلام" },
      { en: "Rahman", ar: "الرحمن" },
      { en: "Miah", ar: "مياه" },
      { en: "Ahmed", ar: "أحمد" },
      { en: "Uddin", ar: "الدين" },
    ],
  },
  {
    key: "indian",
    en: "Indian",
    ar: "هندي",
    first: [
      { en: "Rajesh", ar: "راجيش" },
      { en: "Suresh", ar: "سوريش" },
      { en: "Vijay", ar: "فيجاي" },
      { en: "Anand", ar: "أناند" },
      { en: "Mahesh", ar: "ماهيش" },
      { en: "Pradeep", ar: "براديب" },
      { en: "Sunil", ar: "سونيل" },
      { en: "Manoj", ar: "مانوج" },
      { en: "Ravi", ar: "رافي" },
      { en: "Deepak", ar: "ديباك" },
    ],
    last: [
      { en: "Kumar", ar: "كومار" },
      { en: "Sharma", ar: "شارما" },
      { en: "Nair", ar: "ناير" },
      { en: "Patel", ar: "باتيل" },
      { en: "Singh", ar: "سينغ" },
      { en: "Pillai", ar: "بيلاي" },
    ],
  },
  {
    key: "pakistani",
    en: "Pakistani",
    ar: "باكستاني",
    first: [
      { en: "Imran", ar: "عمران" },
      { en: "Bilal", ar: "بلال" },
      { en: "Usman", ar: "عثمان" },
      { en: "Tariq", ar: "طارق" },
      { en: "Asif", ar: "آصف" },
      { en: "Adnan", ar: "عدنان" },
      { en: "Naveed", ar: "نويد" },
      { en: "Zahid", ar: "زاهد" },
      { en: "Saeed", ar: "سعيد" },
      { en: "Waqar", ar: "وقار" },
    ],
    last: [
      { en: "Khan", ar: "خان" },
      { en: "Hussain", ar: "حسين" },
      { en: "Iqbal", ar: "إقبال" },
      { en: "Aslam", ar: "أسلم" },
      { en: "Mahmood", ar: "محمود" },
      { en: "Raza", ar: "رضا" },
    ],
  },
  {
    key: "srilankan",
    en: "Sri Lankan",
    ar: "سريلانكي",
    first: [
      { en: "Nuwan", ar: "نوان" },
      { en: "Kasun", ar: "كاسون" },
      { en: "Sampath", ar: "سامباث" },
      { en: "Pradeepa", ar: "براديبا" },
      { en: "Chaminda", ar: "شاميندا" },
      { en: "Lakmal", ar: "لاكمال" },
      { en: "Roshan", ar: "روشان" },
      { en: "Dilip", ar: "ديليب" },
      { en: "Sunil", ar: "سونيل" },
      { en: "Asanka", ar: "أسانكا" },
    ],
    last: [
      { en: "Perera", ar: "بيريرا" },
      { en: "Fernando", ar: "فيرناندو" },
      { en: "Silva", ar: "سيلفا" },
      { en: "Jayawardena", ar: "جاياواردينا" },
      { en: "Bandara", ar: "باندارا" },
      { en: "Wickrama", ar: "ويكراما" },
    ],
  },
  {
    key: "nepali",
    en: "Nepali",
    ar: "نيبالي",
    first: [
      { en: "Bishnu", ar: "بيشنو" },
      { en: "Ram", ar: "رام" },
      { en: "Hari", ar: "هاري" },
      { en: "Suman", ar: "سومان" },
      { en: "Dipak", ar: "ديباك" },
      { en: "Krishna", ar: "كريشنا" },
      { en: "Bikash", ar: "بيكاش" },
      { en: "Santosh", ar: "سانتوش" },
      { en: "Rajan", ar: "راجان" },
      { en: "Gopal", ar: "غوبال" },
    ],
    last: [
      { en: "Gurung", ar: "غورونغ" },
      { en: "Tamang", ar: "تامانغ" },
      { en: "Thapa", ar: "تابا" },
      { en: "Shrestha", ar: "شريستا" },
      { en: "Magar", ar: "ماغار" },
      { en: "Rai", ar: "راي" },
    ],
  },
  {
    key: "egyptian",
    en: "Egyptian",
    ar: "مصري",
    first: [
      { en: "Ahmed", ar: "أحمد" },
      { en: "Mohamed", ar: "محمد" },
      { en: "Mahmoud", ar: "محمود" },
      { en: "Mostafa", ar: "مصطفى" },
      { en: "Hossam", ar: "حسام" },
      { en: "Tamer", ar: "تامر" },
      { en: "Khaled", ar: "خالد" },
      { en: "Sayed", ar: "سيد" },
      { en: "Islam", ar: "إسلام" },
      { en: "Ayman", ar: "أيمن" },
    ],
    last: [
      { en: "Abdelrahman", ar: "عبدالرحمن" },
      { en: "Mansour", ar: "منصور" },
      { en: "El-Sayed", ar: "السيد" },
      { en: "Farouk", ar: "فاروق" },
      { en: "Gomaa", ar: "جمعة" },
      { en: "Saleh", ar: "صالح" },
    ],
  },
  {
    key: "sudanese",
    en: "Sudanese",
    ar: "سوداني",
    first: [
      { en: "Osman", ar: "عثمان" },
      { en: "Abubakr", ar: "أبوبكر" },
      { en: "Salah", ar: "صلاح" },
      { en: "Yousif", ar: "يوسف" },
      { en: "Mubarak", ar: "مبارك" },
      { en: "Tariq", ar: "طارق" },
      { en: "Idris", ar: "إدريس" },
      { en: "Babiker", ar: "بابكر" },
      { en: "Hatim", ar: "حاتم" },
      { en: "Siddig", ar: "صديق" },
    ],
    last: [
      { en: "Mohamed", ar: "محمد" },
      { en: "Ahmed", ar: "أحمد" },
      { en: "Abdalla", ar: "عبدالله" },
      { en: "Ibrahim", ar: "إبراهيم" },
      { en: "Hassan", ar: "حسن" },
      { en: "Adam", ar: "آدم" },
    ],
  },
];

export interface Sector {
  key: string;
  en: string;
  ar: string;
}

export const SECTORS: Sector[] = [
  { key: "industrial", en: "Industrial", ar: "صناعي" },
  { key: "hospitality", en: "Hospitality", ar: "ضيافة" },
  { key: "healthcare", en: "Healthcare", ar: "رعاية صحية" },
  { key: "retail", en: "Retail", ar: "تجزئة" },
  { key: "domestic", en: "Domestic", ar: "خدمة منزلية" },
  { key: "construction", en: "Construction", ar: "إنشاءات" },
];
