import Link from 'next/link';
import {Map as MapIcon} from 'lucide-react';
import {occupationHistory} from '../lib/occupation-history';

export default function OccupationHistory({lang,mapDestination}: {lang:'ka'|'en';mapDestination:string}) {
  const ka=lang==='ka';
  return <section className="landing-history history-dialog-content" id="occupation-history">
    <h3 className="history-overview-title">{ka ? 'საქართველოს 20 პროცენტი ოკუპირებულია რუსეთის მიერ.' : '20% of Georgia is occupied by Russia.'}</h3>
    <div className="history-content">
          <p>{ka ? 'საქართველოს ისტორიის ცოდნა გვეხმარება, უკეთ გავიგოთ ჩვენი ქვეყნის დღევანდელი მდგომარეობა და დამოუკიდებლობის ფასი. მნიშვნელოვანია, გვახსოვდეს თავისუფლებისთვის ბრძოლა, დაკარგული სიცოცხლეები და საკუთარი სახლებიდან განდევნილი ადამიანები.' : 'Knowing Georgia’s history helps us understand the country’s situation today and the value of independence. It is important to remember the struggle for freedom, the lives lost and the people driven from their homes.'}</p>
          {ka && <blockquote className="history-quote" lang="ka"><p>„ერის დაცემა და გათახსირება მაშინ იწყება, როცა ერი, თავისდა საუბედუროდ, თავის ისტორიას ივიწყებს.“</p><footer>ილია ჭავჭავაძე</footer></blockquote>}
          <p>{ka ? 'აფხაზეთი და ცხინვალის რეგიონი / სამხრეთ ოსეთი საქართველოს საერთაშორისოდ აღიარებული ტერიტორიის ნაწილია. რუსეთის სამხედრო ყოფნა და ამ რეგიონების დამოუკიდებელ სახელმწიფოებად აღიარება საქართველოს სუვერენიტეტსა და ტერიტორიულ მთლიანობას არღვევს.' : 'Abkhazia and the Tskhinvali region / South Ossetia are part of Georgia’s internationally recognised territory. Russia’s military presence and its recognition of these regions as independent states violate Georgia’s sovereignty and territorial integrity.'}</p>
          <h2 className="history-timeline-heading">{ka ? 'მოვლენათა ქრონოლოგია' : 'Timeline of events'}</h2>
          <ol className="history-timeline" aria-label={ka ? 'მოვლენები ქრონოლოგიური თანმიმდევრობით' : 'Events in chronological order'}>{occupationHistory.map(entry => <li key={entry.id} className="history-event">
            <time dateTime={entry.dateTime} className="history-event-date">{entry.date[lang]}</time>
            <div className="history-event-content"><h3>{entry.title[lang]}</h3>{entry.text[lang].split('\n\n').map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div>
          </li>)}</ol>
          <h2 className="history-timeline-heading">{ka ? 'საერთაშორისო აღიარება' : 'International recognition'}</h2>
          <p>{ka ? 'საქართველოს ტერიტორიულ მთლიანობას საერთაშორისოდ აღიარებულ საზღვრებში მსოფლიოს სახელმწიფოთა აბსოლუტური უმრავლესობა აღიარებს. საქართველოს სუვერენიტეტისა და ტერიტორიული მთლიანობის პატივისცემა გაეროს დოკუმენტებშიც არის განმტკიცებული.' : 'The overwhelming majority of countries recognise Georgia’s territorial integrity within its internationally recognised borders. Respect for Georgia’s sovereignty and territorial integrity is also affirmed in United Nations documents.'}</p>
          <Link href={mapDestination} prefetch={false} className="history-map-return">{ka ? 'რუკაზე გადასვლა' : 'Go to the map'} <MapIcon size={18} aria-hidden="true"/></Link>
        </div>
  </section>;
}
