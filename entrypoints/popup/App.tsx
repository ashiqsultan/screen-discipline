import { useEffect } from 'react';
import { blockedSitesStorage, disciplineMessageStorage } from '@/utils/storage';
import { useBlockedSitesStore } from './store/useBlockedSitesStore';
import { BlockedSiteForm } from './components/BlockedSiteForm';
import { BlockedSitesList } from './components/BlockedSitesList';
import { DisciplineMessageForm } from './components/DisciplineMessageForm';
import './App.css';

function App() {
  const { setBlockedSites, setDisciplineMessage } = useBlockedSitesStore();

  useEffect(() => {
    // Load blocked sites from storage on mount
    blockedSitesStorage.getValue().then((sites) => {
      setBlockedSites(sites);
    });

    // Load discipline message from storage
    disciplineMessageStorage.getValue().then((message) => {
      setDisciplineMessage(message);
    });

    // Watch for storage changes
    const unwatchSites = blockedSitesStorage.watch((newSites) => {
      setBlockedSites(newSites);
    });

    const unwatchMessage = disciplineMessageStorage.watch((newMessage) => {
      setDisciplineMessage(newMessage);
    });

    return () => {
      unwatchSites();
      unwatchMessage();
    };
  }, [setBlockedSites, setDisciplineMessage]);

  return (
    <div className="container">
      <p className='brand-name'>Screen Time Discipline</p>
      <BlockedSiteForm />
      <DisciplineMessageForm />
      <BlockedSitesList />
    </div>
  );
}

export default App;
