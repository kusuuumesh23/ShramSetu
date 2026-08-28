import { useEffect } from 'react';
import { LANGUAGES, type LangCode } from '../utils/languages';
import { usePersistentState } from './usePersistentState';

const COPY: Record<string, Partial<Record<LangCode, string>>> = {
  'Register in 3 steps. Get your e-Card instantly.': {
    hi: '3 चरणों में पंजीकरण करें। तुरंत ई-कार्ड पाएं।',
    gu: '3 પગલામાં નોંધણી કરો. તરત ઈ-કાર્ડ મેળવો.'
  },
  'Register now': { hi: 'अभी पंजीकरण करें', gu: 'હમણાં નોંધણી કરો' },
  'Download e-Card': { hi: 'ई-कार्ड डाउनलोड करें', gu: 'ઈ-કાર્ડ ડાઉનલોડ કરો' },
  'Find CSC help': { hi: 'CSC सहायता खोजें', gu: 'CSC સહાય શોધો' }
};

export function useLanguage() {
  const [lang, setLang] = usePersistentState<LangCode>('eshram-lang', 'en');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function t(text: string) {
    return COPY[text]?.[lang] || text;
  }

  return { lang, setLang, t, languages: LANGUAGES };
}
