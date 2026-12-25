"use client";

import Link from 'next/link';
import {useEffect, useEffectEvent, useRef, useState} from 'react';
import {Eye, MapPin, Megaphone, Map as MapIcon, Menu, X, Plus, Minus} from 'lucide-react';
import Brand from './Brand';
import QuoteBlock from './QuoteBlock';
import LandingValues from './LandingValues';
import {useLanguage} from '../lib/use-language';
import {useModal} from '../lib/use-modal';
import {safeMapReturn} from '../lib/landing-navigation';
import OccupationHistory from './OccupationHistory';
import './landing.css';

type Panel = 'about' | 'history' | null;
const steps = [
  {icon: Eye, ka: 'შენიშნე', en: 'Notice', descriptionKa: 'დაზიანებული ტროტუარი, დაგროვილი ნარჩენები, გაუმართავი ინფრასტრუქტურა ან ადგილის უკეთ მოწყობის იდეა.', descriptionEn: 'A damaged sidewalk, accumulated litter, infrastructure that needs attention, or an idea for a better place.'},
  {icon: MapPin, ka: 'მონიშნე', en: 'Mark', descriptionKa: 'მიუთითე ადგილი, დაამატე ფოტო და მოკლე აღწერა.', descriptionEn: 'Choose the location, add a photo and a short description.'},
  {icon: Megaphone, ka: 'გამოაქვეყნე', en: 'Share', descriptionKa: 'შენს შეტყობინებას სხვებიც ნახავენ.', descriptionEn: 'Other people will see your report.'},
];

export default function Landing() {
  const {lang, change} = useLanguage();
  const ka = lang === 'ka';
  const [menu, setMenu] = useState(false), [panel, setPanel] = useState<Panel>(null);
  const [step, setStep] = useState<number | null>(null), [hidden, setHidden] = useState(false);
  const [mapHref, setMapHref] = useState('/map');
  const modal = useModal(!!panel, () => setPanel(null));
  const menuButton = useRef<HTMLButtonElement>(null), menuPanel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!menu) return;
    menuPanel.current?.querySelector<HTMLElement>('button,a[href]')?.focus();
    const outside = (event: Event) => {if (!menuPanel.current?.contains(event.target as Node) && !menuButton.current?.contains(event.target as Node)) setMenu(false);};
    const escape = (event: KeyboardEvent) => {if (event.key === 'Escape') {event.preventDefault(); setMenu(false); menuButton.current?.focus();}};
    document.addEventListener('pointerdown', outside); document.addEventListener('focusin', outside); document.addEventListener('keydown', escape);
    return () => {document.removeEventListener('pointerdown', outside); document.removeEventListener('focusin', outside); document.removeEventListener('keydown', escape);};
  }, [menu]);
  const mapTarget = new URL(mapHref, 'https://tergi.invalid');
  mapTarget.searchParams.set('lang', lang);
  mapTarget.searchParams.set('view', 'map');
  const mapDestination = mapTarget.pathname + mapTarget.search;
  const initialize = useEffectEvent(() => {
    try { setHidden(localStorage.getItem('tergi-hide-quotes') === 'true'); } catch {}
    const incoming = new URL(location.href);
    if(incoming.searchParams.get('about')==='1')setPanel('about');
    const incomingLang = incoming.searchParams.get('lang');
    if(incomingLang === 'ka' || incomingLang === 'en')change(incomingLang);
    if(incoming.searchParams.get('history')==='1' || incoming.hash === '#occupation-history')openPanel('history');
    try { setMapHref(safeMapReturn(sessionStorage.getItem('tergi-map-view'))); } catch {}
  });
  // Browser preferences and the incoming About link are read after SSR hydration.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => initialize(), []);
  function openPanel(value: Panel) { if(menu)menuButton.current?.focus(); setMenu(false); setPanel(value); }
  const panelTitle = panel === 'history' ? (ka ? 'ოკუპაციის ისტორია' : 'Occupation history') : (ka ? 'ჩვენ შესახებ' : 'About us');

  return <main className="tergi-landing">
    <a className="skip-link" href="#landing-main">{ka ? 'მთავარ ნაწილზე გადასვლა' : 'Skip to main content'}</a>
    <header className="landing-header">
      <Brand lang={lang}/>
      <nav className="landing-desktop-nav" aria-label={ka ? 'მთავარი ნავიგაცია' : 'Main navigation'}>
        <button onClick={() => openPanel('about')}>{ka ? 'ჩვენ შესახებ' : 'About us'}</button>
        <button onClick={() => openPanel('history')}>{ka ? 'ოკუპაციის ისტორია' : 'Occupation history'}</button>
      </nav>
      <div className="landing-language" role="group" aria-label="Language / ენა">
        <button lang="ka" aria-pressed={ka} onClick={() => change('ka')}>ქარ</button><span aria-hidden="true">/</span>
        <button lang="en" aria-pressed={!ka} onClick={() => change('en')}>EN</button>
      </div>
      <button ref={menuButton} className="landing-menu-toggle" aria-expanded={menu} aria-controls="landing-menu" aria-label={ka ? 'მენიუ' : 'Menu'} onClick={() => setMenu(!menu)}>{menu ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}</button>
      {menu && <nav ref={menuPanel} id="landing-menu" className="landing-mobile-menu" aria-label={ka ? 'მთავარი ნავიგაცია' : 'Main navigation'}>
        <button onClick={() => openPanel('about')}>{ka ? 'ჩვენ შესახებ' : 'About us'}</button>
        <button onClick={() => openPanel('history')}>{ka ? 'ოკუპაციის ისტორია' : 'Occupation history'}</button>
      </nav>}
    </header>

    <section className="landing-hero" id="landing-main">
      <h1>{ka ? <><span>რა ხდება</span>{' '}<span>ჩვენ გარშემო?</span></> : <><span>What’s happening</span>{' '}<span>around us?</span></>}</h1>
      <Link className="landing-map-link" href={mapDestination} prefetch={false}><MapIcon size={24} strokeWidth={1.7} aria-hidden="true"/><span>{ka ? 'გახსენი რუკა' : 'Open the map'}</span></Link>
      <QuoteBlock lang={lang} hidden={hidden}/>
    </section>

    <div className="landing-current" aria-hidden="true"><svg viewBox="0 0 1200 65" preserveAspectRatio="none" fill="none"><path d="M-20 49C190-26 310 95 559 42S924-5 1220 28" stroke="currentColor" strokeWidth="1.2"/></svg></div>
    <section className="landing-how" aria-labelledby="landing-how-heading">
      <h2 id="landing-how-heading">{ka ? 'როგორ მუშაობს' : 'How it works'}</h2>
      <div className="landing-steps">{steps.map((item, index) => {
        const Icon = item.icon, expanded = step === index;
        return <div className="landing-step" key={item.en}>
          <h3><button id={`step-button-${index}`} aria-expanded={expanded} aria-controls={`step-panel-${index}`} onClick={() => setStep(expanded ? null : index)}>
            <Icon className="step-icon" size={27} strokeWidth={1.6} aria-hidden="true"/><span>{ka ? item.ka : item.en}</span>{expanded ? <Minus size={20} aria-hidden="true"/> : <Plus size={20} aria-hidden="true"/>}
          </button></h3>
          <div id={`step-panel-${index}`} role="region" aria-labelledby={`step-button-${index}`} hidden={!expanded} className="landing-step-description"><p>{ka ? item.descriptionKa : item.descriptionEn}</p></div>
        </div>;
      })}</div>
    </section>
    <LandingValues lang={lang}/>
    <footer className="landing-footer">
      <a href="/rules#contact">{ka?"მოგვწერე":"Contact us"}</a><Link href="/rules">{ka?"ინფორმაცია":"Information"}</Link>
      <Link href="/transparency">{ka?"ღია კოდი":"Open source"}</Link>
      <Link href="/contributions" prefetch={false}>{ka?"ჩემი წვლილი":"My contributions"}</Link>
      <a href="/admin">{ka?"მოდერაცია":"Moderation"}</a>
    </footer>

    {panel && <div className="modal-backdrop landing-modal-backdrop" onClick={e => { if (e.target === e.currentTarget) setPanel(null); }}><section ref={modal} className={`information-card landing-information${panel === 'history' ? ' landing-history-information' : ''}`} role="dialog" aria-modal="true" aria-labelledby="landing-panel-title">
      <button className="icon-button close" onClick={() => setPanel(null)} aria-label={ka ? 'დახურვა' : 'Close'}><X aria-hidden="true"/></button>
      <h2 id="landing-panel-title">{panelTitle}</h2>
      {panel === 'history' && <OccupationHistory lang={lang} mapDestination={mapDestination}/>}
      {panel === 'about' && <>
        <p>{ka ? 'ადგილობრივი პრობლემების შესახებ ხშირად მხოლოდ მათ იციან, ვისაც ისინი ყოველდღიურად აწუხებს. დროთა განმავლობაში ზოგი რამ იმდენად ჩვეულებრივი ხდება, რომ ყურადღების მიღმა რჩება.' : 'Local problems are often known only to the people who face them every day. Over time, some things become so familiar that they no longer receive attention.'}</p>
        <p>{ka ? '„თერგის“ მიზანია, ეს გამოცდილება ერთ სივრცეში მოაგროვოს და ხილული გახადოს როგორც საზოგადოებისთვის, ისე მუნიციპალიტეტებისა და სხვა პასუხისმგებელი უწყებებისთვის. ასე უფრო ადვილია იმის დანახვა, სად რა საჭიროება არსებობს, რომელი პრობლემები მეორდება და რა იდეები აქვთ თავად მცხოვრებლებს.' : 'Tergi aims to bring these experiences together in one place and make them visible to the public, municipalities and other responsible bodies. This makes it easier to see where attention is needed, which problems recur and what ideas residents themselves have.'}</p>
        <p>{ka ? 'გვჯერა, რომ პრობლემის შესახებ მეტი ადამიანის ინფორმირება მის დროულ მოგვარებას შეუწყობს ხელს. „თერგი“ ამისთვის ქმნის საერთო საინფორმაციო სივრცეს.' : 'We believe that making more people aware of a problem can help it be addressed sooner. Tergi provides a shared information space for this purpose.'}</p>
        <h3>{ka ? 'რატომ „თერგი“?' : 'Why “Tergi”?'}</h3>
        <p>{ka ? 'სახელი შთაგონებულია ილია ჭავჭავაძის „მგზავრის წერილებით“, სადაც თერგის შეუჩერებელი დინება მოძრაობასა და სიცოცხლეს უკავშირდება.' : 'The name is inspired by Ilia Chavchavadze’s Letters of a Traveller, where the Tergi’s uninterrupted flow is associated with movement and life.'}</p>
        <p>{ka ? 'ჩვენთვის ეს ყოველდღიური მონაწილეობის სახეა: ყურადღება მიაქციო შენ გარშემო არსებულ საჭიროებებს და შენი დაკვირვება სხვებსაც გაუზიარო. საერთო გარემოზე ზრუნვა ხშირად სწორედ ასეთი მცირე მოქმედებით იწყება.' : 'For us, it represents everyday participation: paying attention to the needs around you and sharing your observations with others. Caring for our shared surroundings often begins with a small action like this.'}</p>
      </>}
    </section></div>}
  </main>;
}
