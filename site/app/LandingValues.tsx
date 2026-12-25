import {Plus} from 'lucide-react';
import {tergiIntroduction, tergiValues} from '../lib/tergi-values';

export default function LandingValues({lang}: {lang: 'ka' | 'en'}) {
  const ka = lang === 'ka';
  return <section className="landing-values" aria-label={ka ? 'თერგი და ჩვენი ღირებულებები' : 'Tergi and our values'}>
    <details className="landing-values-overview" id="tergi-values">
      <summary>
        <h2>{ka ? 'თერგი და ჩვენი ღირებულებები' : 'Tergi and our values'}</h2>
        <Plus aria-hidden="true" size={22}/>
      </summary>
      <div className="landing-values-content">
        <div className="values-introduction">{tergiIntroduction[lang].map(text => <p key={text}>{text}</p>)}</div>
        <div className="values-list">{tergiValues.map(value => <details className="value-entry" key={value.id}>
          <summary><h3 className="value-title" lang={lang} aria-label={value.title[lang]}><span className="value-letter" lang="ka" aria-hidden="true">{value.letter}</span><span aria-hidden={ka || undefined}>{ka ? value.title.ka.slice(value.letter.length) : value.title.en}</span></h3><Plus size={20} aria-hidden="true"/></summary>
          <div className="value-content">
            <p>{value.text[lang]}</p>
            {ka && <blockquote lang="ka"><p>„{value.quote}“</p><footer>{value.author.ka}</footer></blockquote>}
          </div>
        </details>)}</div>
      </div>
    </details>
  </section>;
}
