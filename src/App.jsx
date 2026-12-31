import React, { useEffect, useState } from 'react';
import AboutRing from './components/AboutRing';
import AdminPage from './components/AdminPage';
import CheckoutPage from './components/CheckoutPage';
import EventModal from './components/EventModal';
import EventsSection from './components/EventsSection';
import FightSchedule from './components/FightSchedule';
import FilmGrain from './components/FilmGrain';
import FindPassPage from './components/FindPassPage';
import Hero from './components/Hero';
import MarqueeTicker from './components/MarqueeTicker';
import Navbar from './components/Navbar';
import Preloader from './components/Preloader';
import Registration from './components/Registration';
import SponsorsFooter from './components/SponsorsFooter';
import { EVENTS_DATA } from './data/festData';
import { useBoxingBell } from './hooks/useBoxingBell';

export default function App() {
  const [showPreloader, setShowPreloader] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [activeModalEvent, setActiveModalEvent] = useState(null);
  const [selectedRegisterEvent, setSelectedRegisterEvent] = useState(EVENTS_DATA[0].title);
  const [activeView, setActiveView] = useState(() => {
    if (window.location.hash === '#admin' || window.location.search.includes('admin=1')) {
      return 'admin';
    }
    if (window.location.hash === '#find-pass') {
      return 'find-pass';
    }
    return 'home';
  });
  const [findPassPhone, setFindPassPhone] = useState('');

  const { playBell } = useBoxingBell(isMuted);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPreloader(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') setActiveView('admin');
      else if (window.location.hash === '#find-pass') setActiveView('find-pass');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleToggleSound = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (!next) {
        playBell(1, true);
      }
      return next;
    });
  };

  const handleOpenCheckout = (eventTitle) => {
    if (eventTitle) {
      setSelectedRegisterEvent(eventTitle);
    }
    setActiveModalEvent(null);
    setActiveView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFindPass = (prefillPhone = '') => {
    setFindPassPhone(typeof prefillPhone === 'string' ? prefillPhone : '');
    setActiveView('find-pass');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdmin = () => {
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackHome = () => {
    setActiveView('home');
    if (window.location.hash === '#admin' || window.location.hash === '#find-pass') {
      window.history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickRegister = (eventTitle) => {
    handleOpenCheckout(eventTitle);
  };

  const handleRegisterSuccess = () => {
    playBell(2);
  };

  if (activeView === 'checkout') {
    return (
      <div className="relative min-h-screen overflow-x-clip bg-ring-charcoal text-parchment">
        <FilmGrain />
        <CheckoutPage
          initialEventTitle={selectedRegisterEvent}
          onBackHome={handleBackHome}
          onOpenFindPass={handleOpenFindPass}
          onPaymentSuccess={handleRegisterSuccess}
        />
      </div>
    );
  }

  if (activeView === 'find-pass') {
    return (
      <div className="relative min-h-screen overflow-x-clip bg-ring-charcoal text-parchment">
        <FilmGrain />
        <FindPassPage
          initialPhone={findPassPhone}
          onBackHome={handleBackHome}
          onOpenRegister={() => handleOpenCheckout(selectedRegisterEvent)}
        />
      </div>
    );
  }

  if (activeView === 'admin') {
    return (
      <div className="relative min-h-screen overflow-x-clip bg-ring-charcoal text-parchment">
        <FilmGrain />
        <AdminPage onBackHome={handleBackHome} />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-ring-charcoal text-parchment">
      <Preloader visible={showPreloader} onSkip={() => setShowPreloader(false)} />
      <FilmGrain />

      <Navbar isMuted={isMuted} onToggleSound={handleToggleSound} />

      <main>
        <Hero />
        <MarqueeTicker />
        <AboutRing />
        <EventsSection onSelectEvent={setActiveModalEvent} />
        <FightSchedule />
        <Registration
          selectedEvent={selectedRegisterEvent}
          onOpenCheckout={handleOpenCheckout}
          onOpenFindPass={() => handleOpenFindPass('')}
        />
      </main>

      <SponsorsFooter onOpenAdmin={handleOpenAdmin} />

      <EventModal
        event={activeModalEvent}
        onClose={() => setActiveModalEvent(null)}
        onQuickRegister={handleQuickRegister}
      />
    </div>
  );
}
