import { useEffect, useMemo, useState } from 'react';
import type { ECard, Registration } from './types/registration';
import { useLanguage } from './hooks/useLanguage';
import { usePersistentState } from './hooks/usePersistentState';
import { SCHEMES, SERVICES, STATES, TEST_USER } from './utils/mockData';
import { cleanDigits, isAadhaar, isMobile, validateStep } from './utils/validation';
import { createECard, downloadECard } from './utils/ecard';

const EMPTY_REGISTRATION: Registration = {
  aadhaar: '',
  name: '',
  hindiName: '',
  dob: '',
  gender: '',
  state: '',
  district: '',
  mobile: '',
  email: '',
  address1: '',
  address2: '',
  pincode: '',
  occupation: '',
  monthlyIncome: ''
};

type Page = 'home' | 'indexmain' | 'benefits' | 'objectives' | 'acts' | 'employment' | 'social' | 'stakeholders' | 'guidelines' | 'csc' | 'faq' | 'contact' | 'dashboard';
type RegistrationMode = 'self' | 'gig';

const NAV_ITEMS: Array<[Page, string]> = [
  ['home', 'Services'],
  ['objectives', 'Objectives'],
  ['acts', 'Acts & Rules'],
  ['employment', 'Employment schemes'],
  ['social', 'Social security'],
  ['stakeholders', 'Stakeholders'],
  ['benefits', 'All schemes'],
  ['guidelines', 'Documents'],
  ['csc', 'CSC Locator'],
  ['contact', 'Contact & grievance'],
  ['faq', 'Help']
];

type ApplicationRecord = {
  reference: string;
  schemeName: string;
  status: 'saved' | 'checking' | 'ready';
  isMock: true;
};

type ChatMessage = {
  role: 'worker' | 'saathi';
  text: string;
};

const JOB_CATEGORIES = [
  { id: 'construction', title: 'Construction', plain: 'Mason, helper, painter, plumber', occupation: 'Construction labourer', icon: 'Br' },
  { id: 'delivery', title: 'Delivery / gig', plain: 'Delivery, cab, platform work', occupation: 'Gig / platform worker', icon: 'Go' },
  { id: 'domestic', title: 'Domestic help', plain: 'House work, care work, cleaning', occupation: 'Domestic worker', icon: 'Ho' },
  { id: 'agriculture', title: 'Agriculture', plain: 'Farm work, dairy, seasonal work', occupation: 'Agriculture worker', icon: 'Ag' },
  { id: 'vendor', title: 'Street vendor', plain: 'Small shop, cart, vending', occupation: 'Street vendor', icon: 'Ve' }
] as const;

const HELP_TOPICS = [
  ['Registration stuck', 'Check mobile number, Aadhaar format and age range before visiting a CSC.'],
  ['Card download', 'Open the dashboard after submission and use Download e-Card.'],
  ['Scheme confusion', 'Use scheme discovery to see why a scheme may fit your profile.'],
  ['Occupation update', 'Choose the job category in plain language; this demo maps it to a formal occupation.']
] as const;

const CSC_CENTRES = [
  { name: 'Surat Worker Help Kendra', state: 'Gujarat', district: 'Surat', address: 'Ring Road, Surat', pin: '395002', note: 'Open 9 AM - 6 PM, demo listing' },
  { name: 'Ahmedabad CSC Support', state: 'Gujarat', district: 'Ahmedabad', address: 'Near Labour Chowk, Ahmedabad', pin: '380001', note: 'Assisted registration, demo listing' },
  { name: 'Mumbai Worker Seva Centre', state: 'Maharashtra', district: 'Mumbai', address: 'Dadar East, Mumbai', pin: '400014', note: 'Registration and e-card help, demo listing' },
  { name: 'Pune Labour Support Desk', state: 'Maharashtra', district: 'Pune', address: 'Shivajinagar, Pune', pin: '411005', note: 'Occupation update support, demo listing' },
  { name: 'Gurugram Migrant Worker CSC', state: 'Haryana', district: 'Gurugram', address: 'Sector 14, Gurugram', pin: '122001', note: 'Migrant worker help, demo listing' },
  { name: 'Faridabad Saathi Centre', state: 'Haryana', district: 'Faridabad', address: 'NIT Faridabad', pin: '121001', note: 'Assisted registration, demo listing' },
  { name: 'Delhi Worker Facilitation Centre', state: 'Delhi', district: 'New Delhi', address: 'Near Labour Chowk, New Delhi', pin: '110001', note: 'Card download and scheme guidance, demo listing' },
  { name: 'Lucknow CSC Help Point', state: 'Uttar Pradesh', district: 'Lucknow', address: 'Charbagh, Lucknow', pin: '226001', note: 'Registration support, demo listing' },
  { name: 'Varanasi Worker Sewa Kendra', state: 'Uttar Pradesh', district: 'Varanasi', address: 'Lahurabir, Varanasi', pin: '221001', note: 'Document guidance, demo listing' },
  { name: 'Bengaluru Urban CSC Desk', state: 'Karnataka', district: 'Bengaluru Urban', address: 'Majestic, Bengaluru', pin: '560009', note: 'Gig worker support, demo listing' },
  { name: 'Chennai Worker Help Centre', state: 'Tamil Nadu', district: 'Chennai', address: 'T. Nagar, Chennai', pin: '600017', note: 'Assisted profile update, demo listing' },
  { name: 'Kolkata Labour CSC', state: 'West Bengal', district: 'Kolkata', address: 'Sealdah, Kolkata', pin: '700014', note: 'Scheme information help, demo listing' },
  { name: 'Patna CSC Worker Desk', state: 'Bihar', district: 'Patna', address: 'Fraser Road, Patna', pin: '800001', note: 'Registration and card help, demo listing' },
  { name: 'Jaipur Worker Support CSC', state: 'Rajasthan', district: 'Jaipur', address: 'MI Road, Jaipur', pin: '302001', note: 'Assisted registration, demo listing' },
  { name: 'Hyderabad CSC Saathi', state: 'Telangana', district: 'Hyderabad', address: 'Nampally, Hyderabad', pin: '500001', note: 'Platform worker guidance, demo listing' }
] as const;

function icon(label: string) {
  return <span aria-hidden="true" className="icon">{label}</span>;
}

function App() {
  const { lang, setLang, t, languages } = useLanguage();
  const [page, setPage] = useState<Page>('home');
  const [step, setStep] = useState(0);
  const [registrationMode, setRegistrationMode] = usePersistentState<RegistrationMode>('eshram-registration-mode', 'self');
  const [registration, setRegistration] = usePersistentState<Registration>('eshram-registration', EMPTY_REGISTRATION);
  const [ecard, setEcard] = usePersistentState<ECard | null>('eshram-ecard', null);
  const [toast, setToast] = useState('');
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [mockSession, setMockSession] = usePersistentState('eshram-mock-session', false);
  const [selectedJob, setSelectedJob] = usePersistentState('eshram-job-category', 'construction');
  const [schemeNeeds, setSchemeNeeds] = usePersistentState('eshram-scheme-needs', {
    pension: true,
    health: true,
    work: false,
    housing: false,
    maternity: false
  });
  const [application, setApplication] = usePersistentState<ApplicationRecord | null>('eshram-application', null);
  const [claimState, setClaimState] = useState<'idle' | 'processing' | 'done'>('idle');
  const [workLocation, setWorkLocation] = usePersistentState('eshram-work-location', 'Haryana, Gurugram');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>([
    { role: 'saathi', text: 'Namaste. Ask me about registration, documents, schemes, card download, or grievance status. Demo answers use only this prototype data.' }
  ]);
  const [grievanceText, setGrievanceText] = useState('');
  const [grievanceRef, setGrievanceRef] = usePersistentState('eshram-grievance-ref', '');

  useEffect(() => {
    const update = () => setIsOffline(!navigator.onLine);
    addEventListener('online', update);
    addEventListener('offline', update);
    return () => {
      removeEventListener('online', update);
      removeEventListener('offline', update);
    };
  }, []);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
  }, []);

  const selectedState = STATES.find((state) => state.code === registration.state);
  const errors = validateStep(step, registration);
  const currentJob = JOB_CATEGORIES.find((job) => job.id === selectedJob) || JOB_CATEGORIES[0];
  const recommendedSchemes = useMemo(() => {
    const wanted = new Set<string>();
    if (schemeNeeds.pension) wanted.add('pm-sym');
    if (schemeNeeds.health) {
      wanted.add('ayushman');
      wanted.add('pmsby');
    }
    if (schemeNeeds.work) {
      wanted.add('skill');
      wanted.add('ncs');
    }
    if (schemeNeeds.housing) wanted.add('pmay');
    if (schemeNeeds.maternity) wanted.add('pmmvy');
    if (registration.occupation.toLowerCase().includes('gig')) wanted.add('pmsby');
    if (registration.occupation.toLowerCase().includes('construction')) wanted.add('pm-sym');
    return SCHEMES.filter((scheme) => wanted.has(scheme.id)).slice(0, 5);
  }, [registration.occupation, schemeNeeds]);

  function update<K extends keyof Registration>(key: K, value: Registration[K]) {
    const next = { ...registration, [key]: value };
    if (key === 'state') next.district = '';
    setRegistration(next);
  }

  function selectJob(jobId: string) {
    const job = JOB_CATEGORIES.find((item) => item.id === jobId) || JOB_CATEGORIES[0];
    setSelectedJob(job.id);
    update('occupation', job.occupation);
    setToast(`${job.title} selected. NCO-style occupation complexity is hidden in this demo.`);
  }

  function goTo(target: Page) {
    setPage(target);
    requestAnimationFrame(() => {
      document.getElementById('main')?.focus();
      scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function submitRegistration() {
    const first = validateStep(0, registration);
    const second = validateStep(1, registration);
    if (Object.keys(first).length || Object.keys(second).length) {
      setStep(Object.keys(first).length ? 0 : 1);
      setToast('Please complete the highlighted fields.');
      return;
    }
    const card = createECard(registration);
    setEcard(card);
    setMockSession(true);
    setPage('dashboard');
    setToast('Registration saved locally. Demo e-card created.');
  }

  function loadTestUser() {
    setRegistration(TEST_USER);
    setStep(2);
    setToast('Testing user loaded: Raju Kumar. All data is synthetic.');
  }

  function startRegistration(mode: RegistrationMode) {
    setRegistrationMode(mode);
    if (mode === 'gig') setRegistration({ ...registration, occupation: 'Gig / platform worker' });
    setPage('home');
    setStep(0);
    setToast(mode === 'gig' ? 'Gig / platform worker registration selected. This is a mock-only flow.' : 'Start with your personal details. No data leaves this device.');
    requestAnimationFrame(() => document.getElementById('register')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  function mockLogin() {
    setRegistration(TEST_USER);
    setEcard(ecard || createECard(TEST_USER));
    setMockSession(true);
    setPage('dashboard');
    setToast('Demo account opened for Raju Kumar. All details are synthetic.');
  }

  function startOccupationUpdate() {
    setRegistration(TEST_USER);
    setRegistrationMode('self');
    setPage('home');
    setStep(1);
    setToast('Demo profile loaded. Update the occupation field and review your details.');
    requestAnimationFrame(() => document.getElementById('register')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  function transliterateName() {
    const map: Record<string, string> = { 'asha patel': 'आशा पटेल', 'ramesh kumar': 'रमेश कुमार', 'sita devi': 'सीता देवी', 'raju kumar': 'राजू कुमार' };
    update('hindiName', map[registration.name.toLowerCase().trim()] || `${registration.name} (mock Hindi assist)`);
    setToast('Mock AI transliteration added. Offline fallback used.');
  }

  function requestMockOtp() {
    if (!isMobile(registration.mobile)) {
      setToast('Enter a 10 digit mobile number before requesting mock OTP.');
      return;
    }
    setMockSession(true);
    setToast('Mock OTP verified. No SMS was sent.');
  }

  function startApplication(schemeName?: string) {
    const name = schemeName || recommendedSchemes[0]?.name || 'PM-SYM pension';
    setApplication({
      reference: `APP-2026-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      schemeName: name,
      status: 'ready',
      isMock: true
    });
    setToast(`Mock application created for ${name}.`);
  }

  function instantClaim() {
    setClaimState('processing');
    setToast('Demo DBT check started. No bank or government system is contacted.');
    window.setTimeout(() => {
      setClaimState('done');
      setToast('Demo claim completed: status updated locally.');
    }, 1100);
  }

  function updateLocation() {
    setWorkLocation(workLocation.includes('Haryana') ? 'Delhi, New Delhi' : 'Haryana, Gurugram');
    setToast('Mock work location updated. Portable schemes refreshed locally.');
  }

  function askWorkSaathi() {
    const question = aiQuestion.trim();
    if (!question) return;
    const lower = question.toLowerCase();
    let answer = 'I can guide you with registration, documents, scheme eligibility, e-card download and grievance status using only this demo data.';
    if (lower.includes('document')) answer = 'For this demo journey, keep Aadhaar number, Aadhaar-linked mobile, address, occupation and bank details ready. No document upload happens here.';
    if (lower.includes('scheme') || lower.includes('benefit')) answer = `Based on ${registration.occupation || currentJob.occupation}, start with ${recommendedSchemes.map((scheme) => scheme.name).slice(0, 3).join(', ') || 'the scheme discovery cards'}. This is guidance, not an official approval.`;
    if (lower.includes('card') || lower.includes('uan')) answer = ecard ? `Your demo card is ready: ${ecard.cardNumber}. Open Dashboard to download the PDF.` : 'Complete the 3 step mock registration first, then the dashboard will show your demo e-card.';
    if (lower.includes('status') || lower.includes('application')) answer = application ? `Your mock application ${application.reference} is at: documents ready for assisted submission.` : 'No mock application exists yet. Choose a scheme and tap Start application.';
    if (lower.includes('help') || lower.includes('grievance')) answer = grievanceRef ? `Your mock grievance reference is ${grievanceRef}. It is saved locally for demo tracking.` : 'Use Contact and grievance to create a mock grievance reference, or call official helpdesk channels for real support.';
    setAiMessages([...aiMessages, { role: 'worker', text: question }, { role: 'saathi', text: answer }]);
    setAiQuestion('');
  }

  function submitGrievance() {
    if (grievanceText.trim().length < 12) {
      setToast('Please describe the issue in a little more detail.');
      return;
    }
    const ref = `GRV-2026-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    setGrievanceRef(ref);
    setToast(`Mock grievance saved locally: ${ref}`);
    setGrievanceText('');
  }

  return (
    <div>
      <a className="skip-link" href="#main">Skip to main content</a>
      {isOffline && <div className="offline">You are offline. Demo changes are saved on this device.</div>}
      <header className="top">
        <div className="gov">
          <span className="demo-pill">{t('Hackathon demo')}</span>
          <span>{t('Worker help desk')}</span>
        </div>
        <div className="tools" aria-label="Accessibility controls">
          <a className="tool-link help-link" href="tel:14434"><span>{t('Help 14434')}</span><small>{t('9 AM-6 PM')}</small></a>
          <button className="tool-button test-button" onClick={loadTestUser}>{t('Try Raju')}</button>
        </div>
      </header>

      <nav className="nav" aria-label="Main navigation">
        <button className="brand" onClick={() => goTo('home')} aria-label={t('ShramSetu home')}>
          <span className="brand-logo" aria-hidden="true">S</span>
          <span><strong>ShramSetu</strong><small>Demo worker portal</small></span>
        </button>
        <div className="navlinks">
          {NAV_ITEMS.map(([target, label]) => (
            <button key={target} className={page === target ? 'active' : ''} aria-current={page === target ? 'page' : undefined} onClick={() => goTo(target)}>
              {t(label)}
            </button>
          ))}
        </div>
        <label className="language">
          <span>{t('Language')}</span>
          <select value={lang} onChange={(event) => setLang(event.target.value as typeof lang)}>
            {languages.map(([code, name, native]) => <option key={code} value={code}>{native} - {name}</option>)}
          </select>
        </label>
      </nav>

      <main id="main" tabIndex={-1}>
        {page === 'home' && (
          <>
            <section className="notice">
              <span>{t('ShramSetu users should keep profile and occupation details updated for continued benefits.')}</span>
              <button onClick={() => setToast('Update occupation is a mock demo action.')}>{t('Update now')}</button>
            </section>
            <section className="hero">
              <div>
                <p className="eyebrow">{t('National database for unorganised workers')}</p>
                <h1>{t('ShramSetu: National Database of Unorganized Workers')}</h1>
                <p>{t('Register in 3 steps. Get your e-Card instantly.')} {t('Access 12+ social-security schemes.')}</p>
                <div className="actions">
                  <button className="primary" onClick={() => startRegistration('self')}>{t('Register now')}</button>
                  <button className="secondary" onClick={() => startRegistration('gig')}>{t('Register as Gig / Platform Worker')}</button>
                </div>
                <div className="hero-links">
                  <button className="text-action" onClick={mockLogin}>{t('Already registered? Log in')}</button>
                  <button className="text-action" onClick={() => goTo('benefits')}>{t('Understand benefits first')}</button>
                </div>
              </div>
              <aside className="hero-panel" aria-label="Quick actions">
                <strong>{t('What do you need help with?')}</strong>
                <button onClick={() => startRegistration('self')}>{t('New registration')}</button>
                <button onClick={mockLogin}>{t('Download my demo e-Card')}</button>
                <button onClick={() => goTo('benefits')}>{t('Check scheme eligibility')}</button>
                <button onClick={() => goTo('csc')}>{t('Find nearby CSC help')}</button>
              </aside>
            </section>

            <section className="stats" aria-label="Demo statistics">
              <span><strong>2.8 Cr+</strong> workers registered — mock display</span>
              <span><strong>36</strong> States and UTs covered in demo data</span>
              <span><strong>4.5 Lakh+</strong> CSC centres — illustrative</span>
              <span><strong>12+</strong> linked schemes explained</span>
            </section>

            <section className="command-strip" aria-label="Worker tasks">
              <button onClick={() => startRegistration('self')}>{icon('Re')}<span>{t('Register')}</span></button>
              <button onClick={() => goTo('benefits')}>{icon('Sc')}<span>{t('Find schemes')}</span></button>
              <button onClick={mockLogin}>{icon('Ca')}<span>{t('Get card')}</span></button>
              <button onClick={startOccupationUpdate}>{icon('Up')}<span>{t('Update info')}</span></button>
              <button onClick={() => document.getElementById('tracking')?.scrollIntoView({ behavior: 'smooth' })}>{icon('Tr')}<span>{t('Track')}</span></button>
              <button onClick={() => goTo('contact')}>{icon('He')}<span>{t('Get help')}</span></button>
            </section>

            <WorkerProfilePanel
              data={registration}
              session={mockSession}
              requestOtp={requestMockOtp}
              loadTestUser={loadTestUser}
              updateLocation={updateLocation}
              location={workLocation}
            />

            <OccupationSwitcher current={currentJob.id} onSelect={selectJob} />

            <SchemeDiscovery
              needs={schemeNeeds}
              setNeeds={setSchemeNeeds}
              schemes={recommendedSchemes}
              occupation={registration.occupation || currentJob.occupation}
              onApply={startApplication}
              claimState={claimState}
              onClaim={instantClaim}
            />

            <section className="section">
              <div className="section-head"><div><p className="eyebrow">{t('Benefits at a glance')}</p><h2>{t('Support that is easier to understand')}</h2></div><button className="secondary" onClick={() => goTo('benefits')}>{t('Explore all schemes')}</button></div>
              <div className="grid">{SCHEMES.filter((scheme) => ['pm-sym', 'ayushman', 'pmay', 'skill'].includes(scheme.id)).map((scheme) => <article className="card" key={scheme.id}><h3>{scheme.name}</h3><p>{scheme.benefit}</p><button className="secondary" onClick={() => goTo('benefits')}>Know more</button></article>)}</div>
            </section>

            <section className="section how-it-works">
              <p className="eyebrow">{t('How it works')}</p><h2>{t('Three short steps. One clear result.')}</h2>
              <div className="grid"><article className="card"><strong className="step-number">1</strong><h3>Enter details</h3><p>Share Aadhaar and basic personal details in this local-only demo.</p></article><article className="card"><strong className="step-number">2</strong><h3>Check contact and address</h3><p>Review mobile, address and work information one field at a time.</p></article><article className="card"><strong className="step-number">3</strong><h3>Get a demo e-Card</h3><p>Save your mock registration and download a client-side PDF card.</p></article></div>
            </section>

            <section className="section documents-teaser">
              <div className="two-col"><div><p className="eyebrow">Before you start</p><h2>Documents required</h2><div className="checklist"><p>Aadhaar number</p><p>Mobile number linked to Aadhaar</p><p>Bank-account details</p><p>Occupation and nominee details, if available</p></div><button className="secondary" onClick={() => goTo('guidelines')}>Read the registration guide</button></div><aside className="card csc-teaser"><h2>Need help registering?</h2><p>Find assisted registration at a nearby Common Service Centre.</p><label className="field"><span>PIN code</span><input inputMode="numeric" placeholder="For example, 395002" /></label><button className="primary" onClick={() => goTo('csc')}>Find CSC</button><small>4.5 Lakh+ centres nationwide — mock figure.</small></aside></div>
            </section>

            <section className="section">
              <h2>Services</h2>
              <div className="grid">
                {SERVICES.map(([id, title, body]) => (
                  <button key={id} className="service" onClick={() => id === 'card' ? mockLogin() : id === 'occupation' ? startOccupationUpdate() : id === 'gig' ? startRegistration('gig') : id === 'csc' ? goTo('csc') : id === 'schemes' ? goTo('benefits') : setToast(`${title} is shown with mock data.`)}>
                    {icon(id.slice(0, 1).toUpperCase())}
                    <span><strong>{title}</strong><small>{body}</small></span>
                  </button>
                ))}
              </div>
            </section>
            <ApplicationTracker application={application} onStart={() => startApplication()} />
            <WorkSaathiPanel messages={aiMessages} question={aiQuestion} setQuestion={setAiQuestion} ask={askWorkSaathi} />
            <RegistrationForm
              data={registration}
              errors={errors}
              selectedState={selectedState}
              step={step}
              setStep={setStep}
              update={update}
              submit={submitRegistration}
              transliterateName={transliterateName}
              mode={registrationMode}
            />
            <Ecosystem />
          </>
        )}
        {page === 'dashboard' && <Dashboard card={ecard} data={registration} application={application} goHome={() => goTo('home')} download={() => ecard && downloadECard(ecard)} />}
        {page === 'indexmain' && <IndexMain goTo={goTo} />}
        {page === 'benefits' && <Benefits />}
        {page === 'objectives' && <Objectives />}
        {page === 'acts' && <ActAndRules notify={setToast} />}
        {page === 'employment' && <EmploymentSchemes />}
        {page === 'social' && <SocialSecurity />}
        {page === 'stakeholders' && <Stakeholders />}
        {page === 'guidelines' && <Guidelines />}
        {page === 'csc' && <CSC />}
        {page === 'faq' && <FAQ />}
        {page === 'contact' && <Contact grievanceText={grievanceText} setGrievanceText={setGrievanceText} submitGrievance={submitGrievance} grievanceRef={grievanceRef} />}
      </main>

      <footer>
        <div className="footer-links" aria-label="Footer links">
          <button onClick={() => setToast('Accessibility statement: WCAG-aware demo with keyboard navigation, contrast toggle and scalable text.')}>Accessibility Statement</button>
          <button onClick={() => setToast('Terms: Hackathon demo only. No official service transaction is performed.')}>Terms &amp; Conditions</button>
          <button onClick={() => setToast('Disclaimer: Mock data only. Not an official government website.')}>Disclaimer</button>
          <button onClick={() => goTo('faq')}>Help</button>
          <button onClick={() => goTo('contact')}>Contact Us</button>
          <button onClick={() => setToast('Sitemap: use the main navigation for all core sections.')}>Sitemap</button>
        </div>
        <strong>Ministry of Labour & Employment, Government of India</strong>
        <p>Shram Shakti Bhawan, Rafi Marg, New Delhi – 110001</p>
        <p>Demo redesign for hackathon use. Not an official website, and not connected to government systems, Aadhaar, OTP, bank, or payment services.</p>
      </footer>
      {toast && <div className="toast" role="status" aria-live="polite">{toast}</div>}
    </div>
  );
}

function RegistrationForm(props: {
  data: Registration;
  errors: Partial<Record<keyof Registration, string>>;
  selectedState?: { code: string; name: string; districts: string[] };
  step: number;
  setStep: (step: number) => void;
  update: <K extends keyof Registration>(key: K, value: Registration[K]) => void;
  submit: () => void;
  transliterateName: () => void;
  mode: RegistrationMode;
}) {
  const { t } = useLanguage();
  const { data, errors, selectedState, step, setStep, update, submit, transliterateName, mode } = props;
  const steps = ['Personal', 'Contact', 'Review'];
  const goNext = () => {
    if (Object.keys(errors).length) {
      const firstError = document.querySelector('[aria-invalid="true"]') as HTMLElement | null;
      firstError?.focus();
      return;
    }
    setStep(step + 1);
  };
  return (
    <section id="register" className="register">
      <div className="section-head">
        <div><p className="eyebrow">{t('Citizen journey')}</p><h2>{mode === 'gig' ? 'Gig / Platform Worker Registration' : t('Register on ShramSetu')}</h2></div>
        <span className="mock">{t('Mock only')}</span>
      </div>
      <ol className="stepper" aria-label="Registration steps">
        {steps.map((label, index) => <li key={label} className={step === index ? 'active' : index < step ? 'complete' : ''} aria-current={step === index ? 'step' : undefined}>{index + 1}. {t(label)}</li>)}
      </ol>
      {mode === 'gig' && <p className="form-note">Your occupation is preselected for this mock journey. You can change it at any time.</p>}
      {step === 0 && (
        <div className="form-grid">
          <Field label={t('Aadhaar number')} error={errors.aadhaar} hint={isAadhaar(data.aadhaar) ? 'Valid format for demo' : '12 digits, stored only locally'}>
            <input inputMode="numeric" aria-invalid={Boolean(errors.aadhaar)} value={data.aadhaar} onChange={(e) => update('aadhaar', cleanDigits(e.target.value).slice(0, 12))} />
          </Field>
          <Field label={t('Full name')} error={errors.name}>
            <input aria-invalid={Boolean(errors.name)} value={data.name} onChange={(e) => update('name', e.target.value)} />
          </Field>
          <Field label={t('Hindi name assist')} hint="Mock AI transliteration">
            <div className="inline">
              <input value={data.hindiName} onChange={(e) => update('hindiName', e.target.value)} />
              <button type="button" onClick={transliterateName}>Convert</button>
            </div>
          </Field>
          <Field label={t('Date of birth')} error={errors.dob}>
            <input type="date" aria-invalid={Boolean(errors.dob)} value={data.dob} onChange={(e) => update('dob', e.target.value)} />
          </Field>
          <Field label={t('Gender')} error={errors.gender}>
            <select aria-invalid={Boolean(errors.gender)} value={data.gender} onChange={(e) => update('gender', e.target.value as Registration['gender'])}>
              <option value="">{t('Select')}</option><option value="female">{t('Female')}</option><option value="male">{t('Male')}</option><option value="transgender">{t('Transgender')}</option><option value="prefer-not">{t('Prefer not to say')}</option>
            </select>
          </Field>
          <Field label={t('State')} error={errors.state}>
            <select aria-invalid={Boolean(errors.state)} value={data.state} onChange={(e) => update('state', e.target.value)}>
              <option value="">{t('Select state')}</option>
              {STATES.map((state) => <option key={state.code} value={state.code}>{state.name}</option>)}
            </select>
          </Field>
          <Field label={t('District')} error={errors.district}>
            <select aria-invalid={Boolean(errors.district)} value={data.district} onChange={(e) => update('district', e.target.value)} disabled={!selectedState}>
              <option value="">{t('Select district')}</option>
              {selectedState?.districts.map((district) => <option key={district}>{district}</option>)}
            </select>
          </Field>
        </div>
      )}
      {step === 1 && (
        <div className="form-grid">
          <Field label={t('Mobile number')} error={errors.mobile} hint={isMobile(data.mobile) ? 'Mock OTP ready' : '10 digits starting 6-9'}>
            <input inputMode="tel" aria-invalid={Boolean(errors.mobile)} value={data.mobile} onChange={(e) => update('mobile', cleanDigits(e.target.value).slice(0, 10))} />
          </Field>
          <Field label={t('Email optional')}><input type="email" value={data.email} onChange={(e) => update('email', e.target.value)} /></Field>
          <Field label={t('Address line 1')} error={errors.address1}><input aria-invalid={Boolean(errors.address1)} value={data.address1} onChange={(e) => update('address1', e.target.value)} /></Field>
          <Field label={t('Address line 2')}><input value={data.address2} onChange={(e) => update('address2', e.target.value)} /></Field>
          <Field label={t('PIN code')} error={errors.pincode}><input inputMode="numeric" aria-invalid={Boolean(errors.pincode)} value={data.pincode} onChange={(e) => update('pincode', cleanDigits(e.target.value).slice(0, 6))} /></Field>
          <Field label={t('Occupation')} error={errors.occupation}><input aria-invalid={Boolean(errors.occupation)} value={data.occupation} onChange={(e) => update('occupation', e.target.value)} /></Field>
          <Field label={t('Monthly income')}><input inputMode="numeric" value={data.monthlyIncome} onChange={(e) => update('monthlyIncome', cleanDigits(e.target.value).slice(0, 6))} /></Field>
        </div>
      )}
      {step === 2 && <Summary data={data} />}
      <div className="form-actions">
        <button className="secondary" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>{t('Back')}</button>
        {step < 2 ? <button className="primary" onClick={goNext}>{t('Next')}</button> : <button className="primary" onClick={submit}>{t('Submit registration')}</button>}
      </div>
    </section>
  );
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return <label className="field"><span>{label}</span>{children}{error ? <small className="error">{error}</small> : hint ? <small>{hint}</small> : null}</label>;
}

function Summary({ data }: { data: Registration }) {
  const rows = [['Name', data.name], ['Hindi name', data.hindiName || 'Not added'], ['Aadhaar', `XXXX XXXX ${data.aadhaar.slice(-4)}`], ['DOB', data.dob], ['Mobile', data.mobile], ['Address', `${data.address1}, ${data.district}`], ['Occupation', data.occupation]];
  return <div className="summary">{rows.map(([label, value]) => <p key={label}><strong>{label}</strong><span>{value}</span></p>)}</div>;
}

function WorkerProfilePanel({
  data,
  session,
  requestOtp,
  loadTestUser,
  updateLocation,
  location
}: {
  data: Registration;
  session: boolean;
  requestOtp: () => void;
  loadTestUser: () => void;
  updateLocation: () => void;
  location: string;
}) {
  const { t } = useLanguage();
  return (
    <section className="section worker-console">
      <div>
        <p className="eyebrow">Worker profile</p>
        <h2>{session ? `Namaste, ${data.name || 'worker'}` : 'Continue with a mock worker profile'}</h2>
        <p>Use the test user or verify a mock OTP to unlock the dashboard journey. No real OTP or identity check happens.</p>
      </div>
      <div className="profile-grid">
        <article className="card profile-card">
          <span className="avatar" aria-hidden="true">{(data.name || 'W').slice(0, 1).toUpperCase()}</span>
          <h3>{data.name || 'Worker profile not loaded'}</h3>
          <p>{data.occupation || 'Choose an occupation to personalize schemes'}</p>
          <small>{session ? 'Mock session active' : 'Mock session not started'}</small>
          <div className="form-actions compact">
            <button className="secondary" onClick={loadTestUser}>Use Raju test user</button>
            <button className="primary" onClick={requestOtp}>Verify mock OTP</button>
          </div>
        </article>
        <article className="card location-card">
          <h3>Migration portability</h3>
          <p>Current work location</p>
          <strong>{location}</strong>
          <button className="secondary" onClick={updateLocation}>Update location</button>
          <small>Changing location refreshes local scheme guidance only.</small>
        </article>
      </div>
    </section>
  );
}

function OccupationSwitcher({ current, onSelect }: { current: string; onSelect: (jobId: string) => void }) {
  return (
    <section className="section occupation-section">
      <div className="section-head">
        <div>
          <p className="eyebrow">No NCO jargon</p>
          <h2>Choose the work you do</h2>
        </div>
        <span className="mock">Maps to formal category in demo</span>
      </div>
      <div className="job-row" role="list" aria-label="Job categories">
        {JOB_CATEGORIES.map((job) => (
          <button key={job.id} className={current === job.id ? 'job-card active' : 'job-card'} onClick={() => onSelect(job.id)} aria-pressed={current === job.id}>
            {icon(job.icon)}
            <strong>{job.title}</strong>
            <small>{job.plain}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

function SchemeDiscovery({
  needs,
  setNeeds,
  schemes,
  occupation,
  onApply,
  claimState,
  onClaim
}: {
  needs: { pension: boolean; health: boolean; work: boolean; housing: boolean; maternity: boolean };
  setNeeds: (needs: { pension: boolean; health: boolean; work: boolean; housing: boolean; maternity: boolean }) => void;
  schemes: typeof SCHEMES;
  occupation: string;
  onApply: (schemeName?: string) => void;
  claimState: 'idle' | 'processing' | 'done';
  onClaim: () => void;
}) {
  const { t } = useLanguage();
  const needItems: Array<[keyof typeof needs, string]> = [
    ['pension', 'Pension'],
    ['health', 'Health cover'],
    ['work', 'Jobs or training'],
    ['housing', 'Housing'],
    ['maternity', 'Maternity support']
  ];
  return (
    <section className="section scheme-discovery">
      <div className="section-head">
        <div>
          <p className="eyebrow">{t('Scheme discovery')}</p>
          <h2>{t('Benefits matched to your situation')}</h2>
          <p>Showing guidance for: <strong>{occupation}</strong></p>
        </div>
        <span className="mock">Eligibility guidance only</span>
      </div>
      <div className="need-row" aria-label="Help needed">
        {needItems.map(([key, label]) => (
          <label key={key} className={needs[key] ? 'need active' : 'need'}>
            <input type="checkbox" checked={needs[key]} onChange={(event) => setNeeds({ ...needs, [key]: event.target.checked })} />
            <span>{t(label)}</span>
          </label>
        ))}
      </div>
      <div className="grid">
        {schemes.length ? schemes.map((scheme) => (
          <article className="card scheme-card" key={scheme.id}>
            <span className="mock">{scheme.category}</span>
            <h3>{scheme.name}</h3>
            <p>{scheme.benefit}</p>
            <small>Why shown: {scheme.eligibility}</small>
            <div className="form-actions compact">
              {scheme.id === 'pmmvy' ? <button className="primary" onClick={onClaim}>{claimState === 'processing' ? 'Verifying...' : claimState === 'done' ? 'Demo claim done' : 'Instant claim demo'}</button> : null}
              <button className="secondary" onClick={() => onApply(scheme.name)}>{t('Start application')}</button>
            </div>
          </article>
        )) : <article className="card empty"><h3>No matched schemes yet</h3><p>Select one or more needs to see demo recommendations.</p></article>}
      </div>
      {claimState !== 'idle' && (
        <div className={claimState === 'done' ? 'claim-status done' : 'claim-status'}>
          <span aria-hidden="true">{claimState === 'done' ? '✓' : '...'}</span>
          <p>{claimState === 'done' ? 'Demo: Rs 5,000 marked as transferred to linked SBI A/c *4920 via mock DBT.' : 'Demo: verifying bank seeding and eligibility locally.'}</p>
        </div>
      )}
    </section>
  );
}

function ApplicationTracker({ application, onStart }: { application: ApplicationRecord | null; onStart: () => void }) {
  const steps = application
    ? ['Application created', 'Documents ready', 'Assisted submission pending', 'Benefit authority review']
    : ['Choose a scheme', 'Check documents', 'Submit application', 'Track next action'];
  return (
    <section id="tracking" className="section tracking">
      <div className="section-head">
        <div>
          <p className="eyebrow">Applications and tracking</p>
          <h2>{application ? application.schemeName : 'Start a mock application'}</h2>
        </div>
        {application ? <span className="mock">{application.reference}</span> : <button className="primary" onClick={onStart}>Create demo application</button>}
      </div>
      <ol className="timeline">
        {steps.map((label, index) => (
          <li key={label} className={application && index < 2 ? 'done' : ''}>
            <strong>{label}</strong>
            <small>{application && index === 1 ? 'Current next action: visit CSC with documents' : 'Demo status event'}</small>
          </li>
        ))}
      </ol>
    </section>
  );
}

function WorkSaathiPanel({
  messages,
  question,
  setQuestion,
  ask
}: {
  messages: ChatMessage[];
  question: string;
  setQuestion: (value: string) => void;
  ask: () => void;
}) {
  return (
    <section className="section worksaathi">
      <div>
        <p className="eyebrow">WorkSaathi</p>
        <h2>Ask in plain language</h2>
        <p>Grounded demo assistant for schemes, registration, documents, e-card and status. It does not call OpenAI or government services in this build.</p>
      </div>
      <div className="chat-panel" aria-live="polite">
        {messages.map((message, index) => <p key={`${message.role}-${index}`} className={message.role}>{message.text}</p>)}
      </div>
      <div className="search">
        <input value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && ask()} placeholder="Ask: Which scheme can I apply for?" />
        <button className="primary" onClick={ask}>Ask</button>
      </div>
    </section>
  );
}

function Dashboard({ card, data, application, goHome, download }: { card: ECard | null; data: Registration; application: ApplicationRecord | null; goHome: () => void; download: () => void }) {
  if (!card) return <section className="section empty"><h1>No e-card yet</h1><p>Complete demo registration first.</p><button className="primary" onClick={goHome}>Start registration</button></section>;
  return <section className="section dashboard"><div className="ecard"><div className="ecard-top"><span className="mock">Demo e-Card</span><span>ShramSetu</span></div><div className="ecard-identity"><div className="ecard-avatar" aria-hidden="true">{(data.name || 'W').slice(0, 1)}</div><div><h1>{data.name}</h1>{data.hindiName && <p>{data.hindiName}</p>}<strong>{card.cardNumber}</strong></div></div><div className="ecard-details"><span><small>Occupation</small>{data.occupation || 'Unorganised worker'}</span><span><small>State</small>{data.state || 'Demo state'}</span><span><small>Issued</small>{new Date(card.issuedDate).toLocaleDateString('en-IN')}</span></div><div className="ecard-qr-row"><div className="qr" aria-label="Mock QR code">{card.cardNumber.slice(-6)}</div><p>{card.disclaimer}</p></div><div className="ecard-actions"><button className="primary" onClick={download}>Download e-Card</button><button className="secondary" onClick={() => print()}>Print as PDF</button></div></div><div className="dashboard-stack"><Summary data={data} />{application && <article className="card"><h2>Latest application</h2><p>{application.schemeName}</p><strong>{application.reference}</strong><small>Current demo status: Documents ready for assisted submission.</small></article>}<FAQInline /></div></section>;
}

function FAQInline() {
  return <article className="card"><h2>Common questions</h2>{HELP_TOPICS.slice(0, 3).map(([topic, answer]) => <details key={topic}><summary>{topic}</summary><p>{answer}</p></details>)}</article>;
}

function IndexMain({ goTo }: { goTo: (page: Page) => void }) {
  return <section className="section"><p className="eyebrow">Worker dashboard</p><h1>Welcome to ShramSetu</h1><p>Choose a simple task. Every link below is demo content, saved only in this browser.</p><div className="stats"><span><strong>36</strong> States and UTs in mock data</span><span><strong>12+</strong> schemes explained in plain language</span><span><strong>4.5 lakh+</strong> CSC centres — illustrative only</span></div><div className="grid section-gap"><ActionCard title="Register or update" copy="Finish your ShramSetu details in three steps." action={() => goTo('home')} /><ActionCard title="Find a scheme" copy="See eligibility, benefit and next step." action={() => goTo('benefits')} /><ActionCard title="Find CSC support" copy="Get assisted registration in your area." action={() => goTo('csc')} /><ActionCard title="Important information" copy="Objectives, rules, stakeholders and help." action={() => goTo('objectives')} /></div><section className="announcement"><h2>Announcements</h2><p><strong>Demo notice:</strong> Profile and occupation details should stay current for continued service guidance.</p><p><strong>Demo notice:</strong> All figures and links in this prototype are illustrative, not official announcements.</p></section></section>;
}

function ActionCard({ title, copy, action }: { title: string; copy: string; action: () => void }) {
  return <article className="card"><h2>{title}</h2><p>{copy}</p><button className="secondary" onClick={action}>Open</button></article>;
}

function Objectives() {
  const objectives = ['Build a comprehensive worker database', 'Support portable social-security guidance', 'Make benefit pathways easier to understand', 'Help direct-benefit delivery information reach workers', 'Support evidence-informed public policy', 'Enable scheme convergence across services'];
  return <section className="section"><p className="eyebrow">About ShramSetu</p><h1>Mission, vision and objectives</h1><div className="two-col"><article className="card"><h2>Mission</h2><p>To create a national database of unorganised workers and make services easier to find. This is a plain-language demo summary.</p></article><article className="card"><h2>Vision</h2><p>Universal, portable social-security coverage that works across occupations and states.</p></article></div><h2>What the platform aims to support</h2><div className="checklist">{objectives.map((objective) => <p key={objective}>{objective}</p>)}</div><h2>Who this demo is designed for</h2><p>Construction workers, domestic workers, street vendors, agricultural workers, platform workers, transport workers and other unorganised workers. The demo eligibility guide uses age 16–59 and income below ₹15,000/month as a simplified starting point; official eligibility must always be verified.</p></section>;
}

function ActAndRules({ notify }: { notify: (message: string) => void }) {
  return <section className="section"><p className="eyebrow">Information centre</p><h1>Acts, rules and notifications</h1><div className="grid"><article className="card"><h2>Code on Social Security, 2020</h2><p>Plain-language legal framework reference for social-security provisions.</p><button className="secondary" onClick={() => notify('Mock document opened: Code on Social Security summary. No legal document was downloaded.')}>View mock document</button></article><article className="card"><h2>ShramSetu demo rules, 2021</h2><p>Illustrative rules and worker registration guidance.</p><button className="secondary" onClick={() => notify('Mock document opened: ShramSetu rules summary. This is demo content only.')}>View mock document</button></article><article className="card"><h2>State rules</h2><p>State-specific provisions may differ. Select your state during official verification.</p><button className="secondary" onClick={() => notify('Mock state list: official state rules are not fetched in this prototype.')}>Browse mock state list</button></article></div><h2>Notifications and circulars</h2>{['2026-08-26 - Demo update: occupation profile notice', '2026-07-15 - Demo circular: assisted-registration guidance', '2026-06-02 - Demo notification: scheme information update'].map((item) => <details key={item}><summary>{item}</summary><p>This is a placeholder record for hackathon demonstration. It is not a government notification or legal document.</p></details>)}</section>;
}

function EmploymentSchemes() {
  return <section className="section"><p className="eyebrow">Employment and skill</p><h1>Work, training and career support</h1><p>Explore simple next steps for skills, jobs and self-employment. Confirm eligibility with the relevant official service.</p><SchemeList filter="Employment & skill" /><div className="two-col"><article className="card"><h2>Rozgar melas</h2><p>Mock information point for job fairs and local placement events.</p></article><article className="card"><h2>Recognition of Prior Learning</h2><p>Mock guidance for workers who want their existing skills recognised.</p></article></div></section>;
}

function SocialSecurity() {
  return <section className="section"><p className="eyebrow">Social security and welfare</p><h1>Benefits explained simply</h1><p>These cards explain possible pathways, not an approval or entitlement decision.</p><SchemeList filter="Pension & insurance" /><SchemeList filter="Health & welfare" /><SchemeList filter="Housing & others" /></section>;
}

function SchemeList({ filter }: { filter: string }) {
  const items = SCHEMES.filter((scheme) => scheme.category === filter);
  return <section className="scheme-group"><h2>{filter}</h2><div className="grid">{items.map((scheme) => <article className="card" key={scheme.id}><h3>{scheme.name}</h3><p>{scheme.benefit}</p><small>Eligibility: {scheme.eligibility}</small><button className="secondary">Check eligibility (demo)</button></article>)}</div></section>;
}

function Stakeholders() {
  const stakeholders = [['Ministry of Labour & Employment', 'Policy direction, oversight and service coordination.'], ['State Governments', 'Local implementation and worker support.'], ['Common Service Centers', 'Assisted registration at the last mile.'], ['Village Level Entrepreneurs', 'Field support and worker mobilisation.'], ['Unorganised Workers', 'People the service is built to support.'], ['Employers and contractors', 'Worker registration facilitation and compliance information.']];
  return <section className="section"><p className="eyebrow">Service ecosystem</p><h1>Who supports workers</h1><div className="grid">{stakeholders.map(([title, copy]) => <article className="card" key={title}><h2>{title}</h2><p>{copy}</p><span className="mock">Demo summary</span></article>)}</div></section>;
}

function Contact({
  grievanceText,
  setGrievanceText,
  submitGrievance,
  grievanceRef
}: {
  grievanceText: string;
  setGrievanceText: (value: string) => void;
  submitGrievance: () => void;
  grievanceRef: string;
}) {
  return <section className="section"><p className="eyebrow">Help and grievance</p><h1>Contact support</h1><div className="two-col"><article className="card"><h2>Helpdesk</h2><p><a href="tel:14434">14434</a> / <a href="tel:18008896811">18008896811</a></p><p>9 AM-6 PM, daily including Sundays. Confirm current support details through official channels.</p></article><article className="card"><h2>Assisted support</h2><p>Find a nearby CSC for help completing a registration or understanding documents.</p><p><strong>This prototype cannot process real grievances or cases.</strong></p></article></div><section className="help-grid"><article className="card"><h2>Help topics</h2>{HELP_TOPICS.map(([topic, answer]) => <details key={topic}><summary>{topic}</summary><p>{answer}</p></details>)}</article><article className="card"><h2>Create mock grievance</h2><label className="field"><span>What went wrong?</span><textarea value={grievanceText} onChange={(event) => setGrievanceText(event.target.value)} placeholder="Example: I cannot download my e-card after registration." /></label><button className="primary" onClick={submitGrievance}>Save mock grievance</button>{grievanceRef && <p className="claim-status done"><span aria-hidden="true">✓</span><strong>{grievanceRef}</strong> saved locally. Current status: received.</p>}</article></section><h2>Escalation guide</h2><div className="checklist"><p>1. Keep your reference number if you have one.</p><p>2. Contact the official helpdesk or authorised CSC.</p><p>3. Follow the official grievance channel for the relevant service.</p></div></section>;
}

function Benefits() {
  return <section className="section"><p className="eyebrow">Scheme explorer</p><h1>Schemes and services</h1><p>Check a scheme’s purpose and the next action first. This page never makes a real eligibility decision.</p>{['Pension & insurance', 'Health & welfare', 'Employment & skill', 'Housing & others'].map((category) => <SchemeList key={category} filter={category} />)}</section>;
}

function Guidelines() {
  return <section className="section"><p className="eyebrow">Before you start</p><h1>Documents and eligibility guide</h1><div className="checklist"><p>Aadhaar number — this demo validates only the format and stores it locally.</p><p>Mobile number — no actual OTP or SMS is sent.</p><p>Bank passbook details, if you are using an official registration service.</p><p>Occupation and address details.</p><p>For this demo, workers aged 16–59 are shown as the simplified starting point; official checks may differ.</p></div></section>;
}

function CSC() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const normalizedQuery = query.trim().toLowerCase();
  const results = normalizedQuery
    ? CSC_CENTRES.filter((centre) => {
      const searchable = `${centre.name} ${centre.state} ${centre.district} ${centre.address} ${centre.pin}`.toLowerCase();
      return searchable.includes(normalizedQuery) || centre.pin.startsWith(normalizedQuery);
    })
    : CSC_CENTRES.slice(0, 4);
  const supportedStates = ['Gujarat', 'Maharashtra', 'Haryana', 'Delhi', 'Uttar Pradesh', 'Karnataka', 'Tamil Nadu', 'West Bengal', 'Bihar', 'Rajasthan', 'Telangana'];

  function runSearch() {
    setSearched(true);
  }

  return (
    <section className="section">
      <p className="eyebrow">Mock CSC locator</p>
      <h1>{t('Find CSC assistance')}</h1>
      <p>Search by major state, district, city or PIN code. These are demo listings only.</p>
      <div className="search csc-search">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && runSearch()}
          placeholder="Try Gujarat, Surat, Delhi, Gurugram or 122001"
          aria-label="Search CSC by state, district, city or PIN code"
        />
        <button className="primary" onClick={runSearch}>{t('Search')}</button>
      </div>
      <div className="chips" aria-label="Supported major states">
        {supportedStates.map((state) => <button key={state} onClick={() => { setQuery(state); setSearched(true); }}>{state}</button>)}
      </div>
      {searched && !results.length ? (
        <article className="card empty">
          <h2>{t('No demo CSC found')}</h2>
          <p>This prototype currently supports major states only. Try Gujarat, Maharashtra, Haryana, Delhi, Uttar Pradesh, Karnataka, Tamil Nadu, West Bengal, Bihar, Rajasthan or Telangana.</p>
        </article>
      ) : (
        <div className="grid csc-results">
          {results.map((centre) => (
            <article className="card csc-card" key={`${centre.name}-${centre.pin}`}>
              <span className="mock">Demo listing</span>
              <h2>{centre.name}</h2>
              <p>{centre.address}</p>
              <dl>
                <div><dt>State</dt><dd>{centre.state}</dd></div>
                <div><dt>District</dt><dd>{centre.district}</dd></div>
                <div><dt>PIN</dt><dd>{centre.pin}</dd></div>
              </dl>
              <small>{centre.note}</small>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function FAQ() {
  return <section className="section"><h1>Frequently asked questions</h1>{['Is this official?', 'Can I use a real Aadhaar?', 'Will OTP be sent?', 'Where is my data stored?', 'How do I get the card?'].map((q, i) => <details key={q}><summary>{q}</summary><p>{i === 0 ? 'No. This is a hackathon demo.' : 'This prototype uses mock data and browser local storage only.'}</p></details>)}</section>;
}

function Ecosystem() {
  return <section className="section ecosystem"><p className="eyebrow">Beyond registration</p><h2>Find work, training and mobile access</h2><div className="grid"><article className="card"><h3>UMANG</h3><p>Recommended for people who prefer a single mobile app for public-service access. This demo does not connect to UMANG.</p></article><article className="card"><h3>National Career Service</h3><p>Job-discovery guidance for workers looking for work, interviews or local opportunities.</p></article><article className="card"><h3>Skill India</h3><p>Training and skills-certification guidance based on the work you do today.</p></article><article className="card"><h3>ShramSetu mobile app</h3><p>A dedicated ShramSetu app can keep registration, card and update tasks in one familiar place. This is a prototype explanation, not an app link.</p></article></div></section>;
}

export default App;
