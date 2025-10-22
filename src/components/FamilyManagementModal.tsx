import React, { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDrawStore } from '@/hooks/use-draw-store';
import { api } from '@/lib/api-client';
import { toast } from 'sonner';
import type { DrawState, Couple } from '@shared/types';
import { Trash2, Users, Heart } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
interface FamilyManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}
export function FamilyManagementModal({ isOpen, onClose }: FamilyManagementModalProps) {
  // CORRECT ZUSTAND USAGE: Select primitives individually to prevent infinite loops.
  const beneficiaires = useDrawStore(s => s.beneficiaires);
  const acheteurs = useDrawStore(s => s.acheteurs);
  const couples = useDrawStore(s => s.couples);
  const updateFromState = useDrawStore(s => s.updateFromState);
  const [newName, setNewName] = useState('');
  const [isNewPersonBuyer, setIsNewPersonBuyer] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [partner1, setPartner1] = useState('');
  const [partner2, setPartner2] = useState('');
  const [editingCouple, setEditingCouple] = useState<Couple | null>(null);
  const [editingChildren, setEditingChildren] = useState<string[]>([]);
  const availableForCoupling = useMemo(() => {
    const coupledPeople = new Set(couples.flatMap(c => [c.partner1, c.partner2]));
    return acheteurs.filter(a => !coupledPeople.has(a));
  }, [acheteurs, couples]);
  const availableChildren = useMemo(() => {
    return beneficiaires.filter(b => !acheteurs.includes(b));
  }, [beneficiaires, acheteurs]);
  const handleAddPerson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return toast.error("Le nom ne peut pas être vide.");
    setIsSubmitting(true);
    try {
      const newState = await api<DrawState>('/api/family', {
        method: 'POST',
        body: JSON.stringify({ name: newName.trim(), isBuyer: isNewPersonBuyer }),
      });
      updateFromState(newState);
      toast.success(`${newName.trim()} a été ajouté(e) ! Le tirage est réinitialisé.`);
      setNewName('');
    } catch (error) {
      toast.error(`Erreur: ${error instanceof Error ? error.message : "Une erreur est survenue."}`);
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleDeletePerson = async (name: string) => {
    setIsSubmitting(true);
    try {
      const newState = await api<DrawState>(`/api/family/${name}`, { method: 'DELETE' });
      updateFromState(newState);
      toast.success(`${name} a été supprimé(e) ! Le tirage est réinitialisé.`);
    } catch (error) {
      toast.error(`Erreur: ${error instanceof Error ? error.message : "Une erreur est survenue."}`);
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleAddCouple = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner1 || !partner2 || partner1 === partner2) return toast.error("Veuillez sélectionner deux partenaires différents.");
    setIsSubmitting(true);
    try {
      const newState = await api<DrawState>('/api/couples', {
        method: 'POST',
        body: JSON.stringify({ partner1, partner2 }),
      });
      updateFromState(newState);
      toast.success(`Le couple ${partner1} & ${partner2} a été créé !`);
      setPartner1('');
      setPartner2('');
    } catch (error) {
      toast.error(`Erreur: ${error instanceof Error ? error.message : "Une erreur est survenue."}`);
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleUpdateCouple = async () => {
    if (!editingCouple) return;
    setIsSubmitting(true);
    try {
      const newState = await api<DrawState>(`/api/couples/${editingCouple.id}`, {
        method: 'PUT',
        body: JSON.stringify({ children: editingChildren }),
      });
      updateFromState(newState);
      toast.success(`Les enfants du couple ont été mis à jour !`);
      setEditingCouple(null);
      setEditingChildren([]);
    } catch (error) {
      toast.error(`Erreur: ${error instanceof Error ? error.message : "Une erreur est survenue."}`);
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleDeleteCouple = async (coupleId: string) => {
    setIsSubmitting(true);
    try {
      const newState = await api<DrawState>(`/api/couples/${coupleId}`, { method: 'DELETE' });
      updateFromState(newState);
      toast.success(`Le couple a été supprimé !`);
    } catch (error) {
      toast.error(`Erreur: ${error instanceof Error ? error.message : "Une erreur est survenue."}`);
    } finally {
      setIsSubmitting(false);
    }
  };
  const startEditing = (couple: Couple) => {
    setEditingCouple(couple);
    setEditingChildren(couple.children);
  };
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Gérer la Famille et les Relations</DialogTitle>
          <DialogDescription>Ajoutez/supprimez des membres et définissez les couples pour les règles d'exclusion.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 max-h-[70vh] overflow-y-auto pr-4">
          {/* Members Management */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2"><Users className="w-5 h-5" /> Membres</h3>
            <div className="p-3 border rounded-lg">
              <form onSubmit={handleAddPerson} className="space-y-2">
                <Input placeholder="Nom du nouveau membre" value={newName} onChange={(e) => setNewName(e.target.value)} disabled={isSubmitting} />
                <div className="flex items-center space-x-2 pt-1">
                  <Checkbox id="isBuyer" checked={isNewPersonBuyer} onCheckedChange={(checked) => setIsNewPersonBuyer(!!checked)} />
                  <Label htmlFor="isBuyer">Est un acheteur (adulte)</Label>
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting || !newName.trim()}>Ajouter Membre</Button>
              </form>
            </div>
            <Separator />
            <div className="space-y-2">
              {beneficiaires.map(name => (
                <div key={name} className="flex items-center justify-between p-2 bg-secondary rounded-md">
                  <span className="text-secondary-foreground">{name} {!acheteurs.includes(name) && "(Enfant)"}</span>
                  <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive h-8 w-8" disabled={isSubmitting}><Trash2 className="w-4 h-4" /></Button></AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader><AlertDialogTitle>Supprimer {name} ?</AlertDialogTitle><AlertDialogDescription>Cette action est irréversible et réinitialisera le tirage.</AlertDialogDescription></AlertDialogHeader>
                      <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => handleDeletePerson(name)} className="bg-destructive hover:bg-destructive/90">Confirmer</AlertDialogAction></AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ))}
            </div>
          </div>
          {/* Couples Management */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2"><Heart className="w-5 h-5" /> Couples</h3>
            <form onSubmit={handleAddCouple} className="p-3 border rounded-lg space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <Select value={partner1} onValueChange={setPartner1}><SelectTrigger><SelectValue placeholder="Partenaire 1" /></SelectTrigger><SelectContent>{availableForCoupling.filter(p => p !== partner2).map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select>
                <Select value={partner2} onValueChange={setPartner2}><SelectTrigger><SelectValue placeholder="Partenaire 2" /></SelectTrigger><SelectContent>{availableForCoupling.filter(p => p !== partner1).map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select>
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting || !partner1 || !partner2}>Créer le Couple</Button>
            </form>
            <Separator />
            <div className="space-y-2">
              {couples.map(couple => (
                <div key={couple.id} className="p-3 bg-secondary rounded-md space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{couple.partner1} & {couple.partner2}</span>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive h-8 w-8" disabled={isSubmitting}><Trash2 className="w-4 h-4" /></Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader><AlertDialogTitle>Supprimer ce couple ?</AlertDialogTitle><AlertDialogDescription>Les règles d'exclusion pour eux seront levées.</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteCouple(couple.id)} className="bg-destructive hover:bg-destructive/90">Confirmer</AlertDialogAction></AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Enfants: {couple.children.join(', ') || 'Aucun'}
                    <Button variant="link" size="sm" className="ml-2" onClick={() => startEditing(couple)}>Gérer</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter><Button variant="outline" onClick={onClose}>Fermer</Button></DialogFooter>
      </DialogContent>
      {editingCouple && (
        <Dialog open onOpenChange={() => setEditingCouple(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Gérer les enfants de {editingCouple.partner1} & {editingCouple.partner2}</DialogTitle>
            </DialogHeader>
            <div className="py-4 space-y-3">
              {availableChildren.map(child => (
                <div key={child} className="flex items-center space-x-2">
                  <Checkbox
                    id={`child-${child}`}
                    checked={editingChildren.includes(child)}
                    onCheckedChange={(checked) => {
                      setEditingChildren(prev => checked ? [...prev, child] : prev.filter(c => c !== child));
                    }}
                  />
                  <Label htmlFor={`child-${child}`}>{child}</Label>
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingCouple(null)}>Annuler</Button>
              <Button onClick={handleUpdateCouple} disabled={isSubmitting}>Enregistrer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </Dialog>
  );
}