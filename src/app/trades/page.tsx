
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Handshake, Loader2, AlertTriangle, ArrowRightLeft, Check, X, Hourglass, Trash2, LogIn, UserPlus, Info, Send, Bot, FileQuestion, MessageSquare, Coins, Flag } from 'lucide-react';
import type { P2PTrade, UserProfileData, Pilot, Mecha, P2PAsset } from '@/lib/types';
import { getTradesForUser, acceptP2PTrade, rejectP2PTrade, cancelP2PTrade, createP2PTradeOffer, sendVsd } from '@/lib/p2p-trade-actions';
import Image from 'next/image';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { Textarea } from '@/components/ui/textarea';
import { P2PTradeConfirmationModal } from '@/components/game/P2PTradeConfirmationModal';


const VSD_ICON_URL = "https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png";
const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const NOTE_MAX_LENGTH = 150;

type AssetWithSelection = (P2PAsset & { selected?: boolean });

export default function TradesPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('create');
  const [createSubTab, setCreateSubTab] = useState('send');
  const [trades, setTrades] = useState<P2PTrade[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  // State for creating a trade/transfer
  const [usersList, setUsersList] = useState<UserProfileData[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserProfileData | null>(null);
  const [isUsersComboboxOpen, setIsUsersComboboxOpen] = useState(false);
  
  const [myMechas, setMyMechas] = useState<AssetWithSelection[]>([]);
  const [theirMechas, setTheirMechas] = useState<AssetWithSelection[]>([]);
  const [myOfferedVsd, setMyOfferedVsd] = useState(0);
  const [theirOfferedVsd, setTheirOfferedVsd] = useState(0);
  const [vsdTransferAmount, setVsdTransferAmount] = useState(0);
  const [tradeNote, setTradeNote] = useState('');
  const [isCreatingOffer, setIsCreatingOffer] = useState(false);

  // State for confirmation modal
  const [tradeToConfirm, setTradeToConfirm] = useState<P2PTrade | null>(null);

  // Fetch users for combo box
  useEffect(() => {
    if (!user || !db) return;
    const fetchUsers = async () => {
      try {
        const usersQuery = query(collection(db, USER_PROFILES_COLLECTION), where('uid', '!=', user.uid));
        const usersSnapshot = await getDocs(usersQuery);
        setUsersList(usersSnapshot.docs.map(doc => doc.data() as UserProfileData));
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch users.' });
      }
    };
    fetchUsers();
  }, [user, toast]);
  
  // Fetch Mechas when a user is selected for a complex trade
  const fetchMechasForTrade = useCallback(async () => {
    if (!user || !selectedUser || !db) {
      setMyMechas([]);
      setTheirMechas([]);
      return;
    }
    try {
      const myMechasQuery = query(collection(db, MECHA_COLLECTION_NAME), where('userId', '==', user.uid), where('isListed', '==', false));
      const myMechasSnapshot = await getDocs(myMechasQuery);
      setMyMechas(myMechasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mecha)).map(({id, name, imageUrl, rarity, coreClass, marketValue}) => ({id, name, imageUrl, rarity, coreClass, marketValue})));

      const theirMechasQuery = query(collection(db, MECHA_COLLECTION_NAME), where('userId', '==', selectedUser.uid), where('isListed', '==', false));
      const theirMechasSnapshot = await getDocs(theirMechasQuery);
      setTheirMechas(theirMechasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mecha)).map(({id, name, imageUrl, rarity, coreClass, marketValue}) => ({id, name, imageUrl, rarity, coreClass, marketValue})));
    } catch(e) {
      console.error("Error fetching mechas for trade:", e);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch mechas for the selected players.'});
    }
  }, [user, selectedUser, toast]);

  useEffect(() => {
    if (createSubTab === 'complex' && selectedUser) {
        fetchMechasForTrade();
    }
  }, [createSubTab, selectedUser, fetchMechasForTrade]);


  const fetchTrades = useCallback(async () => {
    if (!user) {
      setTrades([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const userTrades = await getTradesForUser(user.uid);
      setTrades(userTrades);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch your trades.' });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    if (!authLoading) {
      fetchTrades();
    }
  }, [fetchTrades, authLoading]);

  const handleAction = async (action: 'accept' | 'reject' | 'cancel', tradeId: string, toastMessages: { success: string, failure: string }) => {
    if (!user) return;
    setIsProcessing(tradeId);
    try {
      let result;
      if (action === 'accept') result = await acceptP2PTrade(tradeId, user.uid);
      else if (action === 'reject') result = await rejectP2PTrade(tradeId, user.uid);
      else result = await cancelP2PTrade(tradeId, user.uid);

      if (result.success) {
        toast({ title: 'Success', description: toastMessages.success });
        fetchTrades();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Action Failed', description: (error as Error).message || toastMessages.failure });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleAcceptClick = (trade: P2PTrade) => {
    setTradeToConfirm(trade);
  };

  const handleConfirmAccept = async () => {
    if (!tradeToConfirm) return;
    await handleAction('accept', tradeToConfirm.id, { success: 'Trade Accepted!', failure: 'Could not accept trade.' });
    setTradeToConfirm(null); // Close the modal on completion
  };
  
  const resetCreateForm = () => {
    setSelectedUser(null);
    setMyMechas([]);
    setTheirMechas([]);
    setMyOfferedVsd(0);
    setTheirOfferedVsd(0);
    setTradeNote('');
    setVsdTransferAmount(0);
  };

  const handleCreateOffer = async () => {
    if (!user || !selectedUser) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must select a user to trade with.'});
        return;
    }

    setIsCreatingOffer(true);
    const offeredMechas = myMechas.filter(m => m.selected).map(m => m.id);
    const requestedMechas = theirMechas.filter(m => m.selected).map(m => m.id);

    try {
        const result = await createP2PTradeOffer(user.uid, selectedUser.uid, myOfferedVsd, offeredMechas, theirOfferedVsd, requestedMechas, tradeNote || undefined);
        if (result.success) {
            toast({ title: "Offer Sent!", description: `Your trade offer has been sent to ${selectedUser.displayName}.` });
            resetCreateForm();
            fetchTrades();
            setActiveTab('outgoing');
        } else {
            throw new Error(result.error || "An unknown error occurred while sending the offer.");
        }
    } catch(error) {
        toast({ variant: 'destructive', title: 'Offer Failed', description: (error as Error).message });
    } finally {
        setIsCreatingOffer(false);
    }
  }

  const handleVsdTransfer = async (type: 'send' | 'request') => {
    if (!user || !selectedUser || vsdTransferAmount <= 0) {
        toast({ variant: 'destructive', title: 'Invalid Input', description: 'Please select a user and enter a valid VSD amount.' });
        return;
    }
    setIsCreatingOffer(true);
    try {
        const result = type === 'send' 
            ? await sendVsd(user.uid, selectedUser.uid, vsdTransferAmount) 
            : await createP2PTradeOffer(user.uid, selectedUser.uid, 0, [], vsdTransferAmount, []);
        
        if (result.success) {
             toast({ title: 'Success!', description: `Your VSD ${type === 'send' ? 'transfer' : 'request'} has been processed.` });
             resetCreateForm();
             fetchTrades();
             setActiveTab(type === 'send' ? 'history' : 'outgoing');
        } else {
            throw new Error(result.error || `Failed to ${type} VSD.`);
        }
    } catch (error) {
         toast({ variant: 'destructive', title: `${type === 'send' ? 'Send' : 'Request'} Failed`, description: (error as Error).message });
    } finally {
        setIsCreatingOffer(false);
    }
  };


  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-8">
        <PageTitle title="Peer-to-Peer Trades" subtitle="Directly make offers on Mechas owned by other players." icon={<Handshake size={36} />} />
        <Alert variant="default" className="border-accent/30 bg-accent/10">
            <LogIn className="h-5 w-5 text-accent" />
            <AlertTitle className="text-accent">Authentication Required</AlertTitle>
            <AlertDescription>
                You must be signed in to manage your trades. Please <Link href="/login" className="font-semibold underline hover:text-accent-foreground">sign in</Link> to continue.
            </AlertDescription>
        </Alert>
      </div>
    );
  }

  const incomingTrades = trades.filter(t => t.receiverId === user?.uid && t.status === 'pending');
  const outgoingTrades = trades.filter(t => t.initiatorId === user?.uid && t.status === 'pending');
  const completedTrades = trades.filter(t => t.status !== 'pending' && (t.initiatorId === user.uid || t.receiverId === user.uid));


  const AssetGrid = ({ mechas, onToggle, title }: { mechas: AssetWithSelection[], onToggle: (id: string) => void, title: string }) => (
    <div className="space-y-2">
        <p className="font-semibold text-sm">{title}</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {mechas.map(mecha => (
                <div key={mecha.id} onClick={() => onToggle(mecha.id)} className={cn("border-2 rounded-lg p-1.5 cursor-pointer relative", mecha.selected ? 'border-primary' : 'border-transparent hover:border-primary/50')}>
                    {mecha.selected && <div className="absolute top-1 right-1 bg-primary text-primary-foreground rounded-full p-0.5"><Check size={12}/></div>}
                    <div className="aspect-square relative w-full rounded-md overflow-hidden bg-muted/30">
                        {mecha.imageUrl ? <Image src={mecha.imageUrl} alt={mecha.name} layout="fill" objectFit="cover" /> : <ImagePlaceholder iconType="mecha" />}
                    </div>
                    <p className="text-xs font-medium truncate mt-1">{mecha.name}</p>
                    <p className="text-xs text-muted-foreground">{mecha.marketValue.toLocaleString()} VSD</p>
                </div>
            ))}
            {mechas.length === 0 && <p className="text-xs text-muted-foreground col-span-full text-center py-4">No available mechas.</p>}
        </div>
    </div>
  );

  const CreateTradeContent = () => (
     <Card className="bg-card/70 backdrop-blur-sm">
        <CardHeader>
            <CardTitle>Create a New Trade</CardTitle>
            <CardDescription>Select an action and a player to trade with.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
             <Tabs value={createSubTab} onValueChange={(value) => { resetCreateForm(); setCreateSubTab(value); }} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="send">Send VSD</TabsTrigger>
                    <TabsTrigger value="request">Request VSD</TabsTrigger>
                    <TabsTrigger value="complex">Complex Trade</TabsTrigger>
                </TabsList>
                <div className="pt-4">
                    <Label>Select Player</Label>
                    <Popover open={isUsersComboboxOpen} onOpenChange={setIsUsersComboboxOpen}>
                        <PopoverTrigger asChild>
                            <Button variant="outline" role="combobox" className="w-full justify-between mt-1">
                                {selectedUser ? selectedUser.displayName : "Select player..."}
                                <UserPlus className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0">
                            <Command>
                                <CommandInput placeholder="Search users..." />
                                <CommandList>
                                    <CommandEmpty>No users found.</CommandEmpty>
                                    <CommandGroup>
                                        {usersList.map(u => (
                                            <CommandItem key={u.uid} value={u.displayName || u.uid} onSelect={() => { setSelectedUser(u); setIsUsersComboboxOpen(false); }}>
                                                {u.displayName}
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>

                 <TabsContent value="send" className="pt-4 space-y-4">
                    <Label>Amount to Send</Label>
                    <Input type="number" value={vsdTransferAmount} onChange={(e) => setVsdTransferAmount(Number(e.target.value))} placeholder="0" />
                    <Button className="w-full" onClick={() => handleVsdTransfer('send')} disabled={isCreatingOffer || !selectedUser || vsdTransferAmount <= 0}>
                        {isCreatingOffer ? <Loader2 className="animate-spin mr-2"/> : <Send className="mr-2"/>} Send VSD
                    </Button>
                 </TabsContent>
                 <TabsContent value="request" className="pt-4 space-y-4">
                     <Label>Amount to Request</Label>
                    <Input type="number" value={vsdTransferAmount} onChange={(e) => setVsdTransferAmount(Number(e.target.value))} placeholder="0" />
                     <Button className="w-full" onClick={() => handleVsdTransfer('request')} disabled={isCreatingOffer || !selectedUser || vsdTransferAmount <= 0}>
                        {isCreatingOffer ? <Loader2 className="animate-spin mr-2"/> : <Coins className="mr-2"/>} Request VSD
                    </Button>
                 </TabsContent>
                 <TabsContent value="complex" className="pt-4 space-y-4">
                    {selectedUser ? (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4 p-4 rounded-lg bg-muted/30">
                                    <h3 className="font-bold text-lg text-primary">You Offer</h3>
                                    <AssetGrid mechas={myMechas} onToggle={(id) => setMyMechas(myMechas.map(m => m.id === id ? {...m, selected: !m.selected} : m))} title="Your Mechas"/>
                                    <div>
                                        <Label>Offer VSD Lite</Label>
                                        <Input type="number" value={myOfferedVsd} onChange={e => setMyOfferedVsd(Number(e.target.value))} placeholder="0" />
                                    </div>
                                </div>
                                <div className="space-y-4 p-4 rounded-lg bg-muted/30">
                                    <h3 className="font-bold text-lg text-accent">You Request</h3>
                                    <AssetGrid mechas={theirMechas} onToggle={(id) => setTheirMechas(theirMechas.map(m => m.id === id ? {...m, selected: !m.selected} : m))} title={`${selectedUser.displayName}'s Mechas`}/>
                                    <div>
                                        <Label>Request VSD Lite</Label>
                                        <Input type="number" value={theirOfferedVsd} onChange={e => setTheirOfferedVsd(Number(e.target.value))} placeholder="0" />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between items-center mb-1">
                                  <Label htmlFor="tradeNote">Add a Note (Optional)</Label>
                                  <a href="mailto:support@mechasoul.io?subject=Report%20Inappropriate%20Note&body=I%20would%20like%20to%20report%20a%20player%20for%20an%20inappropriate%20note.%0A%0APlayer%20To%20Report:%20[PLEASE%20FILL%20IN%20NAME/ID]%0A%0ADetails%20of%20Note:%20[PLEASE%20DESCRIBE]">
                                    <Button variant="ghost" size="sm" className="h-auto px-2 py-1 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                                      <Flag size={12} className="mr-1"/> Report
                                    </Button>
                                  </a>
                                </div>
                                <Textarea id="tradeNote" value={tradeNote} onChange={(e) => setTradeNote(e.target.value)} placeholder="e.g., 'Willing to negotiate...'" maxLength={NOTE_MAX_LENGTH} className="mt-1"/>
                                <p className="text-xs text-muted-foreground text-right mt-1">{tradeNote.length}/{NOTE_MAX_LENGTH}</p>
                            </div>
                            <Button className="w-full" onClick={handleCreateOffer} disabled={isCreatingOffer}>
                                {isCreatingOffer ? <Loader2 className="animate-spin mr-2"/> : <Send className="mr-2"/>} Send Trade Offer
                            </Button>
                        </>
                    ) : <p className="text-center text-muted-foreground pt-4">Select a player to begin building a complex trade.</p>}
                 </TabsContent>
            </Tabs>
        </CardContent>
     </Card>
  );

  const TradeList = ({ trades, type }: { trades: P2PTrade[], type: 'incoming' | 'outgoing' | 'completed' }) => {
    const emptyMessages = {
        incoming: "You have no incoming trade offers at this time. When another player makes you an offer, it will appear here.",
        outgoing: "You haven't sent any trade offers yet. Create a new offer to start trading with other players.",
        completed: "You have no completed, rejected, or cancelled trades. Your trade history will appear here once you've traded."
    };

    if (isLoading) return <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin h-8 w-8 text-primary"/></div>;
    if (trades.length === 0) return (
        <Card className="text-center bg-card/70 backdrop-blur-md">
            <CardContent className="p-8">
                 <FileQuestion className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                 <p className="text-muted-foreground max-w-md mx-auto">{emptyMessages[type]}</p>
            </CardContent>
        </Card>
    );

    return (
      <div className="space-y-4">
        {trades.map(trade => (
          <Card key={trade.id} className="bg-card/70 backdrop-blur-sm">
            <CardHeader className="p-4 border-b">
                 <p className="text-xs text-muted-foreground">
                    {type === 'incoming' ? `From: ${trade.initiatorId.substring(0,8)}...` : `To: ${trade.receiverId.substring(0,8)}...`}
                    <span className="float-right">{trade.createdAt ? formatDistanceToNow(parseISO(trade.createdAt as string), { addSuffix: true }) : ''}</span>
                </p>
                 {trade.note && (
                    <div className="text-xs text-foreground italic flex items-start gap-2 pt-2">
                        <MessageSquare size={14} className="flex-shrink-0 mt-0.5 text-accent"/>
                        "{trade.note}"
                    </div>
                )}
            </CardHeader>
            <CardContent className="p-4 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center justify-between gap-4">
               <div className="space-y-2 text-center md:text-left">
                  <p className="font-semibold text-green-400">YOU GET</p>
                   {type === 'incoming' ? renderTradeAssets(trade.offeredVsd, trade.offeredMechas) : renderTradeAssets(trade.requestedVsd, trade.requestedMechas)}
               </div>
               <ArrowRightLeft className="mx-auto my-4 md:my-0 text-muted-foreground"/>
               <div className="space-y-2 text-center md:text-right">
                  <p className="font-semibold text-red-400">YOU GIVE</p>
                  {type === 'incoming' ? renderTradeAssets(trade.requestedVsd, trade.requestedMechas) : renderTradeAssets(trade.offeredVsd, trade.offeredMechas)}
               </div>
            </CardContent>
            {type !== 'completed' &&
            <CardFooter className="p-4 border-t flex justify-end gap-2">
                 {type === 'incoming' && (
                  <>
                    <Button size="sm" onClick={() => handleAcceptClick(trade)} disabled={isProcessing === trade.id}>
                        {isProcessing === trade.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <Check className="h-4 w-4"/>} Accept
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleAction('reject', trade.id, { success: 'Trade Rejected.', failure: 'Could not reject trade.'})} disabled={isProcessing === trade.id}>
                        {isProcessing === trade.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <X className="h-4 w-4"/>} Reject
                    </Button>
                  </>
                )}
                {type === 'outgoing' && (
                  <Button size="sm" variant="outline" onClick={() => handleAction('cancel', trade.id, { success: 'Offer Cancelled.', failure: 'Could not cancel offer.'})} disabled={isProcessing === trade.id}>{isProcessing === trade.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <Trash2 className="h-4 w-4"/>} Cancel Offer</Button>
                )}
            </CardFooter>
            }
             {type === 'completed' &&
                <CardFooter className="p-3 border-t flex justify-center">
                    <p className={`text-sm font-semibold capitalize ${trade.status === 'completed' ? 'text-green-400' : 'text-red-400'}`}>{trade.status}</p>
                </CardFooter>
             }
          </Card>
        ))}
      </div>
    )
  }
  
  const renderTradeAssets = (vsd: number, mechas: P2PAsset[]) => (
    <div className="space-y-2">
        {vsd > 0 && <p className="font-bold text-lg text-primary flex items-center justify-center md:justify-start">{vsd.toLocaleString()} <Image src={VSD_ICON_URL} alt="VSD" width={20} height={20} className="ml-1" /></p>}
        {mechas.map(mecha => (
             <div key={mecha.id} className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="w-8 h-8 relative rounded-sm overflow-hidden border">
                    {mecha.imageUrl ? <Image src={mecha.imageUrl} alt={mecha.name} layout="fill" objectFit="cover" /> : <ImagePlaceholder iconType="mecha" />}
                </div>
                 <div>
                    <p className="truncate font-medium text-foreground">{mecha.name}</p>
                    <p className="text-xs text-muted-foreground">{mecha.marketValue.toLocaleString()} VSD</p>
                </div>
             </div>
        ))}
        {(vsd === 0 || vsd === undefined) && (mechas === undefined || mechas.length === 0) && <p className="text-sm text-muted-foreground">Nothing</p>}
    </div>
  );

  return (
    <>
    <div className="space-y-8">
      <PageTitle title="Peer-to-Peer Trades" subtitle="Create, manage, and review your direct trades with other players." icon={<Handshake size={36} />} />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="create" data-tab-color="purple">Create Offer</TabsTrigger>
              <TabsTrigger value="incoming" data-tab-color="blue">Incoming</TabsTrigger>
              <TabsTrigger value="outgoing" data-tab-color="green">Outgoing</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          <TabsContent value="create" data-content-for="purple">
              <CreateTradeContent />
          </TabsContent>
          <TabsContent value="incoming" data-content-for="blue">
             <TradeList trades={incomingTrades} type="incoming" />
          </TabsContent>
          <TabsContent value="outgoing" data-content-for="green">
            <TradeList trades={outgoingTrades} type="outgoing" />
          </TabsContent>
          <TabsContent value="history">
            <TradeList trades={completedTrades} type="completed" />
          </TabsContent>
      </Tabs>
    </div>
     {tradeToConfirm && (
        <P2PTradeConfirmationModal
            isOpen={!!tradeToConfirm}
            onOpenChange={() => setTradeToConfirm(null)}
            trade={tradeToConfirm}
            onConfirm={handleConfirmAccept}
            isProcessing={isProcessing === tradeToConfirm.id}
        />
    )}
    </>
  );
}
