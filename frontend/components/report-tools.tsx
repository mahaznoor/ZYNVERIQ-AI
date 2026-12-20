import type { InvestigationReport } from "../lib/api";

export const words = {
  en:["One workspace. Six ways to verify.","Text & messages","Screenshots","Website URLs","Emails","PDF documents","Job offers","Start investigation","Clear data","History","Investigation report","Analyzing…"],
  ur:["ایک جگہ، جانچ کے چھ طریقے","پیغامات","اسکرین شاٹس","ویب لنکس","ای میل","پی ڈی ایف","ملازمت کی پیشکش","جانچ شروع کریں","ڈیٹا صاف کریں","سابقہ نتائج","تحقیقی رپورٹ","جانچ جاری ہے"],
  hi:["एक जगह, जाँच के छह तरीके","संदेश","स्क्रीनशॉट","वेबसाइट","ईमेल","पीडीएफ","नौकरी के प्रस्ताव","जाँच शुरू करें","डेटा मिटाएँ","इतिहास","जाँच रिपोर्ट","जाँच जारी है"],
  ar:["مساحة واحدة وست طرق للتحقق","الرسائل","لقطات الشاشة","المواقع","البريد الإلكتروني","مستندات PDF","عروض العمل","ابدأ الفحص","مسح البيانات","السجل","تقرير الفحص","جارٍ الفحص"]
};

export const labels = {
  en:["Investigation workspace","Risk assessment","Risk points","Generated","Warning signs & supporting evidence","Export JSON","Print / Save PDF","Export CSV","Security assistant","Ask","Explain report","Clear chat","Choose the material to examine. Submission sends it to the analysis API.","History stays in this tab."],
  ur:["تحقیق کی جگہ","خطرے کا اندازہ","خطرے کے پوائنٹس","تاریخ","انتباہی علامات اور شواہد","JSON محفوظ کریں","پرنٹ یا PDF","CSV محفوظ کریں","سکیورٹی معاون","پوچھیں","رپورٹ سمجھائیں","گفتگو صاف کریں","جانچ کے لیے مواد منتخب کریں۔ جمع کرنے پر مواد تجزیاتی سروس کو بھیجا جائے گا۔","نتائج اسی ٹیب میں رہتے ہیں۔"],
  hi:["जाँच कार्यक्षेत्र","जोखिम आकलन","जोखिम अंक","समय","चेतावनी और सबूत","JSON सहेजें","प्रिंट या PDF","CSV सहेजें","सुरक्षा सहायक","पूछें","रिपोर्ट समझाएँ","चैट मिटाएँ","जाँच के लिए सामग्री चुनें। जमा करने पर सामग्री विश्लेषण सेवा को भेजी जाएगी।","इतिहास इसी टैब में रहता है।"],
  ar:["مساحة التحقيق","تقييم المخاطر","نقاط الخطر","التاريخ","علامات التحذير والأدلة","تصدير JSON","طباعة أو حفظ PDF","تصدير CSV","مساعد الأمان","اسأل","اشرح التقرير","مسح المحادثة","اختر المادة للفحص. عند الإرسال ستصل إلى خدمة التحليل.","يبقى السجل في علامة التبويب هذه."]
};

function csv(r:InvestigationReport){
  const rows=[["Finding","Severity","Evidence","Action"],...r.findings.map(f=>[f.title,f.severity,f.evidence,f.recommendation])];
  const data=rows.map(row=>row.map(v=>'"'+(/^[\s]*[=+@-]/.test(v)?"'":"")+v.replaceAll('"','""')+'"').join(",")).join("\r\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob(["\ufeff",data],{type:"text/csv"}));
  a.download="zynveriq-findings.csv";a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

export function ReportTools({report:r,l}:{l:string[];report:InvestigationReport}){
  return <>
    <div className="report-tools">
      <button onClick={()=>window.print()}>{l[6]}</button>
      <button onClick={()=>csv(r)}>{l[7]}</button>
    </div>
    <div className="report-meta">
      <b>ZYNVERIQ AI · {r.scanType}</b>
      <p>{r.scanId} · {r.processingMs} ms</p>
      <meter min={0} max={100} low={25} high={55} optimum={0} value={r.confidence.score} aria-label="Risk points"/>
      <p>Sources · {r.availableEngines?.join(", ")} {r.modelVersion}</p>
      {r.attachmentTypes?.length ? <p>Attachment types · {r.attachmentTypes.join(", ")}</p>:null}
    </div>
  </>;
}
