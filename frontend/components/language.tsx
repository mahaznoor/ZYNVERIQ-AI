"use client";

import {createContext, useContext, useState, type ReactNode} from "react";

const copy = {
  ur: {
    nav:["اسکینر","خطرات کی فہرست","طریقۂ کار","تعارف","جانچ شروع کریں","رازداری","رابطہ"],
    title:["جو نظر آئے","اس کی تصدیق کریں۔"],
    intro:"مشکوک پیغامات، ویب سائٹس، دستاویزات اور پیشکشوں کا جائزہ لیں اور ہر انتباہ کی وجہ جانیں۔",
    note:"اکاؤنٹ ضروری نہیں۔ بھیجنے سے پہلے مواد اسی صفحے پر رہتا ہے۔",
    chat:"فشنگ، ملازمت یا اکاؤنٹ کی بحالی کے بارے میں انگریزی میں پوچھیں۔ ذاتی معلومات نہ دیں۔ Groq کو صرف موضوعات کے نام ملتے ہیں۔",
  },
  hi: {
    nav:["स्कैनर","खतरों की सूची","कार्यप्रणाली","परिचय","जाँच शुरू करें","गोपनीयता","संपर्क"],
    title:["जो दिखता है","उसकी जाँच करें।"],
    intro:"संदिग्ध संदेशों, वेबसाइटों, दस्तावेज़ों और प्रस्तावों की जाँच करें और हर चेतावनी का कारण जानें।",
    note:"खाते की ज़रूरत नहीं। भेजने तक सामग्री इसी पेज पर रहती है।",
    chat:"फ़िशिंग, नौकरी या खाता वापस पाने के बारे में अंग्रेज़ी में पूछें। निजी जानकारी न दें। Groq को केवल विषयों के नाम मिलते हैं।",
  },
  ar: {
    nav:["الفاحص","دليل التهديدات","طريقة العمل","نبذة","ابدأ الفحص","الخصوصية","تواصل معنا"],
    title:["تحقّق مما تراه","قبل أن تثق به."],
    intro:"افحص الرسائل والمواقع والمستندات والعروض المشبوهة وتعرّف على سبب كل تحذير.",
    note:"لا يلزم حساب. يبقى المحتوى في الصفحة حتى ترسله.",
    chat:"اسأل بالإنجليزية عن التصيّد أو الوظائف أو استعادة الحساب. تجنب البيانات الشخصية. يتلقى Groq أسماء الموضوعات فقط.",
  },
};

type Language = "en" | keyof typeof copy;
const LanguageContext = createContext<{lang:Language; setLang:(value:Language)=>void} | null>(null);

export function LanguageProvider({children}:{children:ReactNode}) {
  const [lang,setLang] = useState<Language>("en");
  return <LanguageContext.Provider value={{lang,setLang}}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw Error("Missing LanguageProvider");
  const {lang} = context;
  return {...context, translated:lang==="en" ? null : copy[lang], dir:lang==="ur" || lang==="ar" ? "rtl" : "ltr"};
}
