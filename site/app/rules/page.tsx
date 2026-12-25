"use client";
import Brand from '../Brand';
import RulesContent from '../RulesContent';
import PublicMobileNav from '../PublicMobileNav';
import {useLanguage} from '../../lib/use-language';
export default function RulesPage(){const {lang,t,change}=useLanguage();return <main className="rules-page"><header className="site-header"><Brand lang={lang}/><a className="outline" href="/map">{t('Back to map')}</a><div className="language-switch"><button aria-pressed={lang==='ka'} onClick={()=>change('ka')}>ქარ</button><button aria-pressed={lang==='en'} onClick={()=>change('en')}>EN</button></div></header><article className="rules-article"><h1>{lang==='ka'?'წესები და ინფორმაცია':'Rules and information'}</h1><RulesContent lang={lang} t={t}/></article><PublicMobileNav lang={lang} t={t}/></main>}
