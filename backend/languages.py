import re

PATTERNS = {
    "ur": ("پاس ورڈ|او ٹی پی|فیس", "بھیجیں|بتائیں|ادا کریں", "خفیہ معلومات یا رقم نہ بھیجیں۔"),
    "hi": ("पासवर्ड|ओटीपी|फीस", "भेजें|बताएं|दें", "कोड या पैसे न भेजें।"),
    "ar": ("كلمة المرور|رمز التحقق|الرسوم", "أرسل|شارك|ادفع", "لا ترسل المال أو رموز الدخول."),
}

def local_hits(text):
    for lang,(target,action,tip) in PATTERNS.items():
        m=re.search(f"(?:{target}).{{0,24}}(?:{action})|(?:{action}).{{0,24}}(?:{target})",text)
        if m and not re.search("نہ|मत|नहीं|لا ",text[max(0,m.start()-8):m.end()]):
            yield (f"Sensitive request ({lang})",m.group(),tip,55)
