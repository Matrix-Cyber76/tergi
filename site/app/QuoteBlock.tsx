"use client";
import {useEffect, useState} from 'react';
import {quoteForDocument} from '../lib/quote-selection';
import type {Quote} from '../lib/quotes';

export function QuoteText({quote}:{quote:Quote}){return <blockquote lang="ka"><p>„{quote.textKa}“</p><footer>{quote.authorKa}</footer></blockquote>}

export default function QuoteBlock({lang,hidden}: {lang: string; hidden: boolean}) {
  const [quote, setQuote] = useState<Quote | null>(null);
  useEffect(() => { setQuote(quoteForDocument()); }, []);
  if (hidden || lang !== "ka") return null;
  return <div className="landing-quote" data-quote-id={quote?.id}>
    {quote && <QuoteText quote={quote}/>}
  </div>;
}
