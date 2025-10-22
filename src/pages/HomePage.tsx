// Trigger redeploy
import React, { useEffect, useState, useMemo } from 'react';
import { Gift, PartyPopper, RotateCcw, UserCog } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Toaster, toast } from '@/components/ui/sonner';
import { api } from '@/lib/api-client';
import { useDrawStore } from '@/hooks/use-draw-store';
import { GiftWheel } from '@/components/GiftWheel';
import { ResultsChart } from '@/components/ResultsChart';
import { FamilyManagementModal } from '@/components/FamilyManagementModal';
import { LoginScreen } from '@/components/LoginScreen';
import type { DrawState } from '@shared/types';
const ADMIN_NAME = "Dorian";
const AppFooter = ({
  onLogout,
  onReset,
  onShowAllResultsModal,
  isAdmin,
}: {
  onLogout: () => void;
  onReset: () => void;
  onShowAllResultsModal: () => void;
  isAdmin: boolean;
}) => (
  <footer className="flex justify-center items-center flex-wrap gap-4 pt-12 mt-8 border-t border-festive-red/20">
    {isAdmin && (
      <>
        <Button variant="outline" onClick={onShowAllResultsModal}>Voir le résumé</Button>
      </>
    )}
    <Button variant="outline" onClick={onLogout}>Changer de joueur</Button>
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">
          <RotateCcw className="w-4 h-4 mr-2" />
          Réinitialiser le tirage
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
          <AlertDialogDescription>
            Cette action effacera tous les tirages effectués. Cette opération est irréversible.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction onClick={onReset}>Confirmer</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </footer>
);
export function HomePage() {
  const [showAllResultsModal, setShowAllResultsModal] = useState(false);
  const [showFamilyModal, setShowFamilyModal] = useState(false);
  // Zustand store selectors
  const init = useDrawStore(s => s.init);
  const loggedInUser = useDrawStore(s => s.loggedInUser);
  const acheteurs = useDrawStore(s => s.acheteurs);
  const beneficiaires = useDrawStore(s => s.beneficiaires);
  const isSpinning = useDrawStore(s => s.isSpinning);
  const startSpin = useDrawStore(s => s.startSpin);
  const setResult = useDrawStore(s => s.setResult);
  const isModalOpen = useDrawStore(s => s.isModalOpen);
  const openModal = useDrawStore(s => s.openModal);
  const closeModal = useDrawStore(s => s.closeModal);
  const lastResult = useDrawStore(s => s.lastResult);
  const results = useDrawStore(s => s.results);
  const recipientCounts = useDrawStore(s => s.recipientCounts);
  const resetStore = useDrawStore(s => s.reset);
  const logout = useDrawStore(s => s.logout);
  useEffect(() => {
    api<DrawState>('/api/draws')
      .then(data => init(data))
      .catch(() => toast.error("Impossible de charger l'état du tirage."));
  }, [init]);
  const chartData = useMemo(() => {
    if (!beneficiaires || beneficiaires.length === 0) return [];
    return beneficiaires.map(name => ({
      name,
      gifts: recipientCounts[name] || 0,
    })).sort((a, b) => b.gifts - a.gifts);
  }, [beneficiaires, recipientCounts]);
  const handleSpin = async () => {
    if (!loggedInUser) return;
    startSpin();
    try {
      const recipients = await api<string[]>('/api/draws', {
        method: 'POST',
        body: JSON.stringify({ buyer: loggedInUser }),
      });
      setTimeout(() => {
        setResult(loggedInUser, recipients);
        openModal();
      }, 4000); // Corresponds to wheel animation duration
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Une erreur est survenue.";
      toast.error(`Erreur lors du tirage : ${errorMessage}`);
      setResult(loggedInUser, []); // Reset spinning state
      logout(); // Log out on error to allow retry
    }
  };
  const handleReset = async () => {
    try {
      await api('/api/draws', { method: 'DELETE' });
      const data = await api<DrawState>('/api/draws');
      resetStore(data);
      toast.success("Le tirage a été réinitialisé !");
    } catch (error) {
      toast.error("Erreur lors de la réinitialisation.");
    }
  };
  const MainContent = () => {
    const hasDrawn = useMemo(() => {
      return loggedInUser ? !!results[loggedInUser] && results[loggedInUser].length > 0 : false;
    }, [loggedInUser, results]);
    return (
      <div className="flex flex-col items-center justify-center">
        <main className="space-y-8 flex flex-col items-center justify-center w-full">
          <h2 className="text-3xl font-bold text-festive-green text-center">
            C'est ton tour, <span className="text-festive-red">{loggedInUser}</span> !
          </h2>
          <div className="flex flex-col items-center space-y-8 py-8">
            <GiftWheel isSpinning={isSpinning} names={beneficiaires} />
            <Button
              size="lg"
              onClick={handleSpin}
              disabled={isSpinning || hasDrawn}
              className="bg-festive-red hover:bg-festive-red/90 text-white font-bold text-xl px-10 py-6 rounded-full shadow-lg hover:shadow-xl transition-transform hover:scale-105 active:scale-95 disabled:bg-gray-400 disabled:shadow-none disabled:scale-100"
            >
              {isSpinning ? 'La roue tourne...' : hasDrawn ? 'Tirage effectué !' : 'Lancer la Roue !'}
            </Button>
          </div>
          <div className="w-full max-w-3xl">
            <ResultsChart data={chartData} />
          </div>
        </main>
      </div>
    );
  };
  return (
    <div className="min-h-screen bg-festive-light text-festive-green font-sans">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2080%2040%22%3E%3Cpath%20fill=%22%23d92525%22%20fill-opacity=%220.1%22%20d=%22M0%2040%20L40%200%20H0%20V40%20Z%20M80%200%20L40%2040%20H80%20V0%20Z%22%3E%3C/path%3E%3C/svg%3E')]"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="absolute top-8 right-4 sm:right-6 lg:right-8 z-10">
          <Button variant="outline" onClick={() => setShowFamilyModal(true)}>
            <UserCog className="w-4 h-4 mr-2" />
            Gérer la Famille
          </Button>
        </div>
        <header className="text-center space-y-4 mb-10">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-festive-red drop-shadow-sm">
            🎁 La Roue SPUGNA 🎄
          </h1>
          <p className="text-lg text-festive-green/80">
            Qui offrira un cadeau à qui cette année ?
          </p>
        </header>
        <AnimatePresence mode="wait">
          <motion.div
            key={loggedInUser ? 'wheel' : 'login'}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {loggedInUser ? <MainContent /> : <LoginScreen />}
          </motion.div>
        </AnimatePresence>
        {loggedInUser && (
          <AppFooter
            onLogout={logout}
            onReset={handleReset}
            onShowAllResultsModal={() => setShowAllResultsModal(true)}
            isAdmin={loggedInUser === ADMIN_NAME}
          />
        )}
      </div>
      <AnimatePresence>
        {isModalOpen && lastResult.recipients.length > 0 && (
          <Dialog open onOpenChange={closeModal}>
            <DialogContent className="max-w-md">
              <Confetti recycle={false} numberOfPieces={400} />
              <DialogHeader>
                <DialogTitle className="text-center text-2xl text-festive-red flex items-center justify-center gap-2">
                  <PartyPopper className="w-8 h-8" />
                  Résultats pour {lastResult.buyer} !
                </DialogTitle>
                <DialogDescription className="sr-only">Voici les personnes à qui {lastResult.buyer} offrira des cadeaux.</DialogDescription>
              </DialogHeader>
              <div className="py-6 text-center space-y-4">
                <p className="text-muted-foreground">Offrira des cadeaux à :</p>
                <ul className="text-xl font-bold text-festive-green space-y-2">
                  {lastResult.recipients.map(name => (
                    <li key={name} className="flex items-center justify-center gap-2">
                      <Gift className="w-5 h-5 text-festive-gold" />
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
              <DialogFooter>
                <Button onClick={closeModal} className="w-full">Fermer</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
      <Dialog open={showAllResultsModal} onOpenChange={setShowAllResultsModal}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Résumé des résultats (Admin)</DialogTitle>
            <DialogDescription className="sr-only">Liste complète des attributions de cadeaux et répartition.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[70vh] overflow-y-auto p-1">
            <div>
              <h3 className="font-semibold mb-2 text-festive-green">Attributions</h3>
              <ul className="space-y-3">
                {acheteurs.map(buyer => (
                  <li key={buyer} className="p-3 rounded-md bg-secondary">
                    <p className="font-bold text-secondary-foreground">{buyer} offre à :</p>
                    {results[buyer] && results[buyer].length > 0 ? (
                      <p className="text-muted-foreground pl-4">{results[buyer].join(', ')}</p>
                    ) : (
                      <p className="text-muted-foreground/50 pl-4 italic">Tirage non effectué</p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <ResultsChart data={chartData} />
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <FamilyManagementModal isOpen={showFamilyModal} onClose={() => setShowFamilyModal(false)} />
      <Toaster richColors />
    </div>
  );
}