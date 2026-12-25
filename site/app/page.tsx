"use client";

import {useEffect, useState} from 'react';
import {useRouter} from 'next/navigation';
import Landing from './Landing';
import {legacyMapTarget} from '../lib/landing-navigation';

export default function Home() {
  const router = useRouter();
  const [redirecting, setRedirecting] = useState(false);
  useEffect(() => {
    const target = legacyMapTarget(location.href);
    if (target) { setRedirecting(true); router.replace(target); }
  }, [router]);
  return redirecting ? <p className="landing-redirect" role="status">რუკა იხსნება…</p> : <Landing />;
}
