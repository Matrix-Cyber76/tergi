"use client";
import Brand from "../Brand";
import {useLanguage} from "../../lib/use-language";

const sections = [
  ["რას ხედავს საზოგადოება?", "What becomes public?",
   "მოდერატორის თანხმობის შემდეგ ყველას შეუძლია ნახოს პრობლემის პინი, აღწერა, თარიღი და გამოქვეყნებული ფოტო ან ვიდეო. ზუსტმა ადგილმა, სახემ ან ხმამ შეიძლება ადამიანი ამოაცნობინოს სხვებს. გადაღებული მასალა გაგზავნამდე შეამოწმე.",
   "After moderation, anyone can see the issue pin, description, date and approved media. A precise location, face or voice can identify someone. Review each photo and video before submitting."],
  ["რა რჩება პირადი?", "What stays private?",
   "განცხადების დამატება ანგარიშის გარეშეც შეგიძლია. სერვერი გაზიარებულ GPS მონაცემებს შემოწმების შემდეგ არ ინახავს. საჯაროდ რჩება შენ მიერ არჩეული პინი. ხელით მონიშნულ ადგილს დაუდასტურებელი მდებარეობის იარლიყი აქვს. აღდგენის ბმული საიდუმლოდ შეინახე — მისი მფლობელი შენს განცხადებას მართავს.",
   "You can report without an account. The server discards your raw GPS reading after validation. The pin you choose is public after approval. Manual locations are labelled unverified. Keep recovery links secret. Anyone with a link can manage that report."],
  ["ვის აქვს წვდომა?", "Who has access?",
   "მოდერატორები ხედავენ განსახილველ მასალას. ადმინისტრატორებს აქვთ წვდომა კერძო ჩანაწერებსა და სარეზერვო ასლებზე. მფლობელობის იდენტიფიკატორები, აღდგენის გასაღებების ჰეშები და შიდა შენიშვნები საჯარო კოდში არ შედის. კოდში წვლილის შეტანა მონაცემებზე წვდომას არ იძლევა.",
   "Moderators review pending material. Administrators can access private records and backups. Ownership identifiers, recovery key hashes and internal notes are excluded from the public source. Contributing code gives no access to those records."],
  ["როგორ წავშალო მასალა?", "How do I remove content?",
   "„ჩემი წვლილიდან“ წაშლილი მასალა საჯაროდ მაშინვე ქრება. აღდგენა 30 დღის განმავლობაში შეგიძლია. ვადის გასვლის შემდეგ ჩანაწერი იშლება მომდევნო გაწმენდისას. სარეზერვო ასლებში შეიძლება უფრო დიდხანს დარჩეს. სხვის განცხადებაზე პირადი ინფორმაციის წასაშლელად მოითხოვე განხილვა.",
   "Removing your report or photo in My contributions hides it immediately. You have 30 days to restore it. The next cleanup then removes it from active storage. Backup copies can persist longer. Request privacy removal on someone else’s report if it exposes you."],
  ["ვინ იღებს რუკის მონაცემებს?", "Who receives map requests?",
   "OpenFreeMap ხედავს კავშირის IP მისამართს და რუკის ნანახ არეალს. მოძებნილი მისამართი სერვერის გავლით ეგზავნება Photon-ს. ჰოსტინგის მომწოდებელს შეუძლია კავშირის მონაცემების დამუშავება. სრული ანონიმურობა გარანტირებული არ არის.",
   "OpenFreeMap receives your IP address and the area you view. Address queries go through the server to Photon. Hosting providers can process connection details. Anonymity cannot be guaranteed."],
  ["როგორ შევამოწმო კოდი?", "How can I check the code?",
   "კოდი ხელმისაწვდომია AGPL-3.0 ლიცენზიით. შეგიძლია შეისწავლო, გამოცადო და შემოგვთავაზო ცვლილებები. ოფიციალურ საიტზე ცვლილებებს პროექტის გუნდი აქვეყნებს. კოდის ნახვა ვერ ადასტურებს, რომ სერვერზე ზუსტად იგივე ვერსია მუშაობს.",
   "Review, test or propose changes to the code under AGPL-3.0. Maintainers decide what goes live. Reading the source alone cannot verify the version running on a server."]
];
export default function Transparency(){
 const {lang,change,t}=useLanguage();
 const ka=lang==="ka";
 return <main className="rules-page">
  <header className="site-header"><Brand lang={lang}/><a className="outline" href="/map">{t("Back to map")}</a>
   <div className="language-switch"><button aria-pressed={ka} onClick={()=>change("ka")}>ქარ</button><button aria-pressed={!ka} onClick={()=>change("en")}>EN</button></div>
  </header>
  <article className="rules-article" lang={lang}>
   <h1>{ka?"გამჭვირვალობა":"Transparency"}</h1>
   <div className="rules-content">
    <a href="https://github.com/Matrix-Cyber76/tergi" rel="noreferrer">{ka?"თერგის კოდი GitHub-ზე":"Tergi source on GitHub"}</a>
    {sections.map(([title,en,body,english])=><section key={en}><h2>{ka?title:en}</h2><p>{ka?body:english}</p></section>)}
    <section><h2>{ka?"უსაფრთხოების შემოწმება":"Security checks"}</h2>
    <p>{ka?"ვიყენებთ ავტომატურ ტესტებს. დამოუკიდებელი აუდიტი ჯერ არ ჩატარებულა. ხარვეზი პირადად შეგვატყობინე ქვემოთ მითითებულ მისამართზე.":"We run automated checks. No independent audit has been completed yet. Report concerns privately using the address below."}</p>
    <p>{ka?"გამოწერილი არეალი და განახლებების ნიშნები ამ ბრაუზერში ინახება. რუკის გახსნისას სერვერს ეგზავნება არეალის დამრგვალებული საზღვრები. კავშირის შეფერხებისას ახალი ჩანაწერის გაგზავნას კიდევ ორჯერ ვცდით, სანამ მტკიცებულება მოქმედია.":"Followed area and update markers stay in this browser. The open map checks rounded area bounds with the server. On connection loss we retry a new submission up to twice while evidence is fresh."}</p></section>
    <p><a href="/rules#privacy">{ka?"კონფიდენციალურობის წესები":"Privacy policy"}</a></p>
    <p>{ka?"პირადი საკითხებისთვის მოგვწერე. აღდგენის ბმულს ნუ გამოგზავნი.":"Contact us privately. Never send your recovery link."} <a href="mailto:info@tergi.org">info@tergi.org</a></p>
   </div>
  </article>
 </main>;
}
