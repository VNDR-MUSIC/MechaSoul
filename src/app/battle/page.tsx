

"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/game/PageTitle';
import { QrCode, Swords, ShieldAlert, Info, Bot, ShieldCheck, Fingerprint, UserCheck, LogIn, Send, Coins, Loader2, CheckCircle, AlertTriangle, Search, ChevronsUpDown, History, Trophy, Dices } from 'lucide-react';
import { QRScannerModal } from '@/components/game/QRScannerModal';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import type { Mecha, BattleRecord, Pilot, MechaStats, BattleReplay } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { mockSentinels as defaultSentinels } from '@/lib/mockData';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';
import { calculateBoostedStats } from '@/lib/utils';
import { db } from '@/lib/firebase';
import { collection, doc, getDoc, updateDoc, arrayUnion, serverTimestamp, getDocs, query, where, orderBy, addDoc, type Timestamp, getDocsFromCache } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { v4 as uuidv4 } from 'uuid';
import { logRevenueEvent } from '@/lib/revenue-actions';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { getRandomMechaForBattle } from '@/app/admin-dashboard/actions';


const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const BATTLE_REPLAYS_COLLECTION_NAME = 'mechasoulv1p_db_battle_replays';


interface OpponentInfo {
  name: string;
  type: 'qr_generic' | 'sentinel' | 'qr_mecha' | 'manual_mecha' | 'random_mecha';
  id?: string;
  mechaClass?: string;
  imageUrl?: string | null;
  serialNumber?: string;
  stats?: MechaStats;
}

const PICK_A_FIGHT_COST = 5; // VSD Lite
const BATTLE_LOSS_PENALTY = 5; // VSD Lite


const getInitialMarketValueByRarity = (rarity?: Mecha['rarity']): number => {
  if (!rarity) return 50;
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 250;
    default: return 50;
  }
};

const defaultStats: MechaStats = { power: 50, armor: 50, speed: 50, syncRate: 50, luck: 50 };

const ensurePilotDataIntegrity = (pilot: Pilot): Pilot => ({
  ...pilot,
  boostType: pilot.boostType || 'None',
  boostAmount: pilot.boostAmount || 0,
  assignedMechaId: pilot.assignedMechaId || null,
  lastPilotedTimestamp: pilot.lastPilotedTimestamp || null,
  lastPilotedMechaId: pilot.lastPilotedMechaId || null,
});

const ensureMechaDataIntegrity = (mechaData: any, allPilots: Pilot[]): Mecha => {
  const mecha = { ...mechaData } as Mecha;
  
  const toDate = (ts: any): string | null => {
    if (!ts) return null;
    if (ts.toDate) return ts.toDate().toISOString();
    if (ts._seconds) return new Date(ts._seconds * 1000).toISOString();
    return ts;
  };

  return {
    ...mecha,
    imageUrl: mecha.imageUrl || null,
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    qrCodeUrl: mecha.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mecha.id}`,
    description: mecha.description || "No description available.",
    stats: mecha.stats || defaultStats,
    backstory: mecha.backstory || "No detailed backstory available.",
    designPhilosophy: mecha.designPhilosophy || "Standard HyperForge construction.",
    pilots: mecha.pilotIds?.map(pid => allPilots.find(p => p.id === pid)).filter(Boolean) as Pilot[] || [],
    pilotIds: mecha.pilotIds || [],
    createdAt: toDate(mecha.createdAt),
    updatedAt: toDate(mecha.updatedAt),
  };
};

const getAllPilotsFromFirestore = async (userIds: string[]): Promise<Pilot[]> => {
  if (!db || userIds.length === 0) {
    console.warn("[BATTLE] Firestore not available or no users to fetch pilots for.");
    return [];
  }
  try {
    const pilots: Pilot[] = [];
    // Firestore 'in' query is limited to 30 items. We may need to batch this in the future if a battle involves many pilots.
    const pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), where("userId", "in", userIds));
    const pilotsSnapshot = await getDocs(pilotsQuery);
    pilotsSnapshot.forEach(doc => {
      pilots.push(ensurePilotDataIntegrity({id: doc.id, ...doc.data()} as Pilot));
    });
    console.log(`[BATTLE_PAGE_LOG] Fetched ${pilots.length} pilots from Firestore for ${userIds.length} users.`);
    return pilots;
  } catch (error) {
    console.error("[BATTLE_PAGE_LOG] Error fetching pilots from Firestore:", error);
    return [];
  }
};


const getMechaFromFirestore = async (idOrName: string, allPilots: Pilot[]): Promise<Mecha | null> => {
  if (!db) {
    console.warn(`[BATTLE_PAGE_LOG] Firestore not available for getMechaFromFirestore (idOrName: ${idOrName}).`);
    return null;
  }
  try {
    const docRefById = doc(db, MECHA_COLLECTION_NAME, idOrName);
    const docSnapById = await getDoc(docRefById);
    if (docSnapById.exists()) {
      console.log(`[BATTLE_PAGE_LOG] Mecha found by ID '${idOrName}' in Firestore.`);
      return ensureMechaDataIntegrity({ id: docSnapById.id, ...docSnapById.data() }, allPilots);
    }
    console.log(`[BATTLE_PAGE_LOG] Mecha not found by ID '${idOrName}', trying by name...`);

    const q = query(collection(db, MECHA_COLLECTION_NAME), where("name", "==", idOrName));
    const querySnapshotByName = await getDocs(q);
    if (!querySnapshotByName.empty) {
        const mechaDoc = querySnapshotByName.docs[0];
        console.log(`[BATTLE_PAGE_LOG] Mecha found by Name '${idOrName}' (ID: ${mechaDoc.id}) in Firestore.`);
        return ensureMechaDataIntegrity({ id: mechaDoc.id, ...mechaDoc.data() }, allPilots);
    }
    console.log(`[BATTLE_PAGE_LOG] Mecha with ID or Name '${idOrName}' not found in Firestore.`);
    return null;
  } catch (error) {
    console.error(`[BATTLE_PAGE_LOG] Error fetching Mecha '${idOrName}' from Firestore:`, error);
    return null;
  }
};


export default function BattlePage() {
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [opponentInfo, setOpponentInfo] = useState<OpponentInfo | null>(null);
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);
  const { user, loading: authLoading, vsdLiteBalance, spendVsdLite } = useAuth();
  const isOnline = useNetworkStatus();

  const [playerMecha, setPlayerMecha] = useState<Mecha | null>(null);
  const [opponentMechaIdOrName, setOpponentMechaIdOrName] = useState('');
  const [canStartBattle, setCanStartBattle] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ownedMechas, setOwnedMechas] = useState<Mecha[]>([]);
  const [isComboboxOpen, setIsComboboxOpen] = useState(false);
  const [lastBattleResult, setLastBattleResult] = useState<BattleRecord | null>(null);

  const availableSentinels = useMemo(() => defaultSentinels.map(s => ensureMechaDataIntegrity(s, [])), []);

  const fetchOwnedMechas = useCallback(async () => {
    if (!user || !db) {
        setOwnedMechas([]);
        return;
    }
    try {
        const userPilots = await getAllPilotsFromFirestore([user.uid]);
        const q = query(collection(db, MECHA_COLLECTION_NAME), where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        const mechas = querySnapshot.docs.map(doc => ensureMechaDataIntegrity({id: doc.id, ...doc.data()}, userPilots));
        setOwnedMechas(mechas);
    } catch (error) {
        console.error("Failed to fetch owned mechas:", error);
        toast({ variant: "destructive", title: "Load Failed", description: "Could not fetch your Mechas." });
    }
  }, [user, toast]);

  useEffect(() => {
    setIsClient(true);
    if (user) {
        fetchOwnedMechas();
    }
  }, [isClient, user, fetchOwnedMechas]);


  const loadOpponent = useCallback(async (mechaToLoad: Mecha, source: OpponentInfo['type']) => {
    if (!mechaToLoad) return;
    
    let opponentWithPilots = { ...mechaToLoad };
    if (mechaToLoad.userId) {
      const pilots = await getAllPilotsFromFirestore([mechaToLoad.userId]);
      opponentWithPilots = ensureMechaDataIntegrity(mechaToLoad, pilots);
    }
    
    setOpponentInfo({
        name: opponentWithPilots.name,
        type: source,
        id: opponentWithPilots.id,
        mechaClass: opponentWithPilots.coreClass,
        imageUrl: opponentWithPilots.imageUrl,
        serialNumber: opponentWithPilots.id,
        stats: opponentWithPilots.stats,
    });
    setBattleLog(prev => [...prev, `Opponent Mecha '${opponentWithPilots.name}' (Serial #: ${opponentWithPilots.id}) loaded. Identify your Mecha to battle.`]);
    toast({ title: "Opponent Loaded", description: `${opponentWithPilots.name} is ready to face you.` });
    if (playerMecha) setCanStartBattle(true);
    if (source === 'qr_mecha') router.replace('/battle', {scroll: false});
    setOpponentMechaIdOrName('');
  }, [playerMecha, router, toast]);


  const handleLoadOpponentFromId = useCallback(async (mechaIdToLoad: string, source: 'query' | 'manual_input' | 'qr_mecha') => {
    if (!isClient || !mechaIdToLoad) return;
    if (!db) {
      toast({ variant: "destructive", title: "Database Error", description: "Firestore connection not available." });
      return;
    }
    if (!isOnline && source !== 'query') {
        toast({ variant: "destructive", title: "You are offline", description: "Cannot load new opponent data." });
        return;
    }
    setIsProcessing(true);
    setLastBattleResult(null);
    setBattleLog(prev => [...prev, `Attempting to load opponent Mecha: '${mechaIdToLoad}'...`]);

    const allPilots = user?.uid ? await getAllPilotsFromFirestore([user.uid]) : [];
    let foundOpponentMecha = await getMechaFromFirestore(mechaIdToLoad, allPilots);

    if (!foundOpponentMecha) {
        console.log(`[BATTLE_PAGE_LOG] Mecha '${mechaIdToLoad}' not in Firestore, checking Sentinels...`);
        foundOpponentMecha = availableSentinels.find(m => m.id === mechaIdToLoad || m.name.toLowerCase() === mechaIdToLoad.toLowerCase()) || null;
        if (foundOpponentMecha) {
            loadOpponent(foundOpponentMecha, 'sentinel');
        } else {
            setBattleLog(prev => [...prev, `Error: Mecha with Serial # or Name '${mechaIdToLoad}' not found.`]);
            toast({ variant: "destructive", title: "Opponent Not Found", description: `Mecha with Serial # or Name "${mechaIdToLoad}" not found.` });
            setCanStartBattle(false);
        }
    } else {
        loadOpponent(foundOpponentMecha, source as OpponentInfo['type']);
    }
    setIsProcessing(false);
  }, [isClient, user, toast, availableSentinels, isOnline, loadOpponent]);

  useEffect(() => {
    if (isClient) {
        const challengeMechaId = searchParams.get('challengeMechaId');
        if (challengeMechaId) {
            console.log(`[BATTLE_PAGE_LOG] Found challengeMechaId in query params: ${challengeMechaId}`);
            handleLoadOpponentFromId(challengeMechaId, 'query');
        }
    }
  }, [isClient, searchParams, handleLoadOpponentFromId]);


  const handleSelectPlayerMecha = (mechaId: string) => {
    if (!user) return;
    setLastBattleResult(null);
    const selected = ownedMechas.find(m => m.id === mechaId);
    if (selected) {
        setPlayerMecha(selected);
        setBattleLog(prev => [...prev, `Player Mecha '${selected.name}' (Serial #: ${selected.id}) identified.`]);
        toast({ title: "Mecha Loaded", description: `${selected.name} is ready for deployment.` });
        if (opponentInfo) {
            setCanStartBattle(true);
        }
    }
    setIsComboboxOpen(false);
  };
  
  const handleLoadOpponentManual = () => {
    if (!opponentMechaIdOrName.trim()) {
        toast({ variant: "destructive", title: "Input Required", description: "Please enter opponent's Mecha Serial # or Name." });
        setBattleLog(prev => [...prev, "Error: Opponent Mecha Serial # or Name cannot be empty."]);
        return;
    }
    handleLoadOpponentFromId(opponentMechaIdOrName.trim(), 'manual_mecha');
  };

  const handleLoadRandomOpponent = async () => {
      if (!user) return;
      setIsProcessing(true);
      setLastBattleResult(null);
      resetOpponentState();
      try {
          const randomMecha = await getRandomMechaForBattle(user.uid);
          if (randomMecha) {
              loadOpponent(randomMecha as Mecha, 'random_mecha');
          } else {
              throw new Error("No other players' mechas found.");
          }
      } catch (error) {
          console.error("Failed to fetch random opponent:", error);
          toast({ variant: 'destructive', title: 'Random Battle Failed', description: (error as Error).message });
      } finally {
          setIsProcessing(false);
      }
  };


  const handleChangeMecha = () => {
    setPlayerMecha(null);
    setCanStartBattle(false);
    setLastBattleResult(null);
    setBattleLog(prev => [...prev, "Player Mecha changed. Please identify your new Mecha."]);
  };

  const resetOpponentState = () => {
    setOpponentInfo(null);
    setCanStartBattle(false);
    setLastBattleResult(null);
    setOpponentMechaIdOrName('');
  };

  const handleScanSuccess = (data: string) => {
    resetOpponentState();
    setIsScannerOpen(false);

    if (data.startsWith("MechaProfile::")) {
      const mechaId = data.split("::")[1];
      setBattleLog(prev => [...prev, `Scanned Mecha Profile Serial #: ${mechaId}. Attempting to load as opponent...`]);
      handleLoadOpponentFromId(mechaId, 'qr_mecha');
    } else {
      setOpponentInfo({ name: data, type: 'qr_generic', id: data, imageUrl: null, serialNumber: 'N/A', stats: defaultStats });
      setBattleLog(prev => [...prev, `Scanned generic QR: ${data}. You may need to "Pick a Fight" to engage if player mecha is identified.`]);
      if (playerMecha) setCanStartBattle(false);
    }
  };

  const handleChallengeSentinel = (sentinel: Mecha) => {
    resetOpponentState();
    loadOpponent(sentinel, 'sentinel');
    setBattleLog(prev => [...prev, `Challenging HyperForge Sentinel: ${sentinel.name} (Serial #: ${sentinel.id})`]);
  };

  const handlePickAFight = async () => {
    if (!user || !opponentInfo || opponentInfo.type !== 'qr_generic') {
        toast({ variant: "destructive", title: "Invalid Action", description: "Pick a Fight is for generic QR scanned opponents."});
        return;
    }
    if (!playerMecha) {
        toast({ variant: "destructive", title: "Identify Mecha", description: "Please load your Mecha first."});
        return;
    }
    if (vsdLiteBalance < PICK_A_FIGHT_COST) {
      toast({ variant: "destructive", title: "Insufficient VSD Lite", description: `You need ${PICK_A_FIGHT_COST} VSD Lite to pick a fight. Your balance: ${vsdLiteBalance}.` });
      return;
    }

    const spent = await spendVsdLite(PICK_A_FIGHT_COST);
    if (!spent) {
      toast({ variant: "destructive", title: "Transaction Failed", description: `Could not spend ${PICK_A_FIGHT_COST} VSD Lite.`});
      return;
    }
    
    await logRevenueEvent({
        userId: user.uid,
        eventType: 'pick_a_fight',
        amount: PICK_A_FIGHT_COST,
        details: `Challenged generic QR target: ${opponentInfo.name}`,
    });

    setCanStartBattle(true);
    setBattleLog(prev => [...prev, `You chose to pick a fight with ${opponentInfo.name} for ${PICK_A_FIGHT_COST} VSD Lite.`]);
    toast({ title: "Fight Initiated!", description: `You are forcing a battle with ${opponentInfo.name}. Cost: ${PICK_A_FIGHT_COST} VSD Lite.` });
  };

  const saveBattleRecord = async (record: BattleRecord, replayId: string) => {
    if (!playerMecha || !isClient || !db || !user) {
        console.warn("[BATTLE_PAGE_LOG] saveBattleRecord called with missing data.");
        return;
    }
    if (!isOnline) {
        toast({ title: "Offline Mode", description: "Battle record will be saved when you reconnect." });
        return;
    }
    setIsProcessing(true);

    const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, playerMecha.id);
    const isPractice = opponentInfo?.type === 'sentinel' || record.details?.includes('Practice');
    let newMarketValue = playerMecha.marketValue;

    if (!isPractice) {
        switch (record.result) {
            case 'Victory': newMarketValue += 10; break;
            case 'Draw': newMarketValue += 2; break;
            case 'Defeat': newMarketValue = Math.max(10, newMarketValue - 5); break;
        }
    }
    
    // Apply VSD penalty on loss
    if (record.result === 'Defeat' && !isPractice) {
        const spent = await spendVsdLite(BATTLE_LOSS_PENALTY);
        if (spent) {
            await logRevenueEvent({
                userId: user.uid,
                eventType: 'battle_loss_deduction',
                amount: BATTLE_LOSS_PENALTY,
                details: `Penalty for losing battle against ${record.opponentName}`,
            });
            setBattleLog(prev => [...prev, `Penalty: ${BATTLE_LOSS_PENALTY} VSD Lite deducted for the loss.`]);
        }
    }


    try {
      await updateDoc(mechaDocRef, {
        battleHistory: arrayUnion(record),
        marketValue: newMarketValue,
        updatedAt: serverTimestamp()
      });
      console.log(`[BATTLE_PAGE_LOG] Battle record saved to Firestore for Mecha ID: ${playerMecha.id}.`);
      setPlayerMecha(prev => prev ? ({
         ...prev,
         battleHistory: [...(prev.battleHistory || []), record],
         marketValue: newMarketValue
        }) : null
      );
      toast({ title: "Battle Record Saved to Cloud", description: `History & Market Value updated. Replay ID: ${replayId}.` });
    } catch (error) {
      console.error("[BATTLE_PAGE_LOG] Error saving battle record to Firestore:", error);
      toast({ variant: "destructive", title: "Save Error", description: "Failed to save battle record to cloud." });
    } finally {
      setIsProcessing(false);
    }
  };

  const simulateBattle = async () => {
    if (!playerMecha) {
      setBattleLog(prev => [...prev, "Error: Player Mecha not identified."]);
      toast({ variant: "destructive", title: "Battle Error", description: "Please load your Mecha first." });
      return;
    }
    if (!opponentInfo) {
      setBattleLog(prev => [...prev, "Error: No opponent selected for battle."]);
      toast({ variant: "destructive", title: "Battle Error", description: "Please select an opponent." });
      return;
    }
    if (!canStartBattle) {
      setBattleLog(prev => [...prev, "Error: Battle not authorized. Ensure opponent is loaded (Sentinel, scanned/manual Mecha) or Pick a Fight for generic QR."]);
      toast({ variant: "destructive", title: "Battle Error", description: "Battle conditions not met." });
      return;
    }

    setLastBattleResult(null); // Clear previous result
    setBattleLog(prev => [...prev, `--- Battle Start: ${playerMecha.name} (Serial #: ${playerMecha.id}) vs ${opponentInfo.name} (Serial #: ${opponentInfo.serialNumber || 'N/A'}) ---`]);

    const playerEffectiveStats = calculateBoostedStats(playerMecha.stats, playerMecha.pilots);
    const opponentEffectiveStats = opponentInfo.stats || defaultStats;

    let playerPower = playerEffectiveStats.power;
    let opponentPower = opponentEffectiveStats.power;

    if (playerEffectiveStats.luck > opponentEffectiveStats.luck) playerPower *= 1.1;
    if (opponentEffectiveStats.luck > playerEffectiveStats.luck) opponentPower *= 1.1;

    const results: BattleRecord['result'][] = ['Victory', 'Defeat', 'Draw'];
    let battleResult: BattleRecord['result'];

    if (playerPower > opponentPower * 1.2) battleResult = 'Victory';
    else if (opponentPower > playerPower * 1.2) battleResult = 'Defeat';
    else battleResult = results[Math.floor(Math.random() * results.length)];

    let currentLog: string[] = [];
    currentLog.push(`${playerMecha.name} (P:${playerEffectiveStats.power}, A:${playerEffectiveStats.armor}) engages ${opponentInfo.name} (P:${opponentEffectiveStats.power}, A:${opponentEffectiveStats.armor})!`);
    currentLog.push(`${playerMecha.name} attacks!`);
    currentLog.push(`${opponentInfo.name} retaliates!`);
    
    const isPractice = opponentInfo.type === 'sentinel';

    if (battleResult === 'Victory') {
      currentLog.push(`${playerMecha.name} emerges VICTORIOUS! ${!isPractice ? 'Market Value Increased.' : '(Practice)'}`);
    } else if (battleResult === 'Defeat') {
      currentLog.push(`${opponentInfo.name} has DEFEATED ${playerMecha.name}! ${!isPractice ? `Market Value decreased. VSD Penalty applied.` : '(Practice)'}`);
    } else {
      currentLog.push(`The battle ends in a DRAW! ${!isPractice ? 'Market Value increased.' : '(Practice)'}`);
    }
    currentLog.push(`--- Battle End ---`);
    setBattleLog(prev => [...prev, ...currentLog]);

    const isRandom = opponentInfo.type === 'random_mecha';
    const battleDetails =
        isPractice ? `Practice Battle vs Sentinel: ${opponentInfo.name}` :
        isRandom ? `Random Battle vs: ${opponentInfo.name} (Serial #: ${opponentInfo.serialNumber})` :
        opponentInfo.type === 'qr_mecha' ? `Battled scanned Mecha: ${opponentInfo.name} (Serial #: ${opponentInfo.serialNumber})` :
        opponentInfo.type === 'manual_mecha' ? `Battled Mecha (manual load): ${opponentInfo.name} (Serial #: ${opponentInfo.serialNumber})` :
        `Picked fight with generic QR target: ${opponentInfo.name}`;

    const record: BattleRecord = {
      id: uuidv4(),
      opponentId: opponentInfo.id,
      opponentName: opponentInfo.name,
      opponentImageUrl: opponentInfo.imageUrl || undefined,
      opponentMechaClass: opponentInfo.mechaClass || 'Unknown Class',
      result: battleResult,
      date: new Date().toISOString(),
      mechaId: playerMecha.id,
      mechaName: playerMecha.name,
      details: battleDetails
    };
    
    setLastBattleResult(record); // Set the result for UI display

    // Save replay data for async video generation
    if (db && user) {
        const replayData: BattleReplay = {
            replayId: record.id,
            playerMechaId: playerMecha.id,
            playerMechaName: playerMecha.name,
            playerMechaImageUrl: playerMecha.imageUrl,
            opponentMechaId: opponentInfo.id || 'unknown',
            opponentMechaName: opponentInfo.name,
            opponentMechaImageUrl: opponentInfo.imageUrl,
            result: battleResult,
            battleTimestamp: serverTimestamp(),
            videoGenerationStatus: 'pending',
            userId: user.uid,
        };
        try {
            await addDoc(collection(db, BATTLE_REPLAYS_COLLECTION_NAME), replayData);
            setBattleLog(prev => [...prev, `Battle replay data saved (ID: ${record.id}). Video generation queued.`]);
        } catch(e) {
             console.error("Failed to save battle replay data:", e);
             setBattleLog(prev => [...prev, `Error: Failed to queue battle for video generation.`]);
        }
    }


    await saveBattleRecord(record, record.id);
    setCanStartBattle(false);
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
        <PageTitle
            title="Battle Hub"
            subtitle="Identify your Mecha, then load an opponent to fight."
            icon={<Swords size={36} />}
        />
        <Alert variant="default" className="border-accent/30 bg-accent/10">
            <LogIn className="h-5 w-5 text-accent" />
            <AlertTitle className="text-accent">Authentication Required</AlertTitle>
            <AlertDescription>
            You must be signed in to access the Battle Hub. Please <Link href="/login" className="font-semibold underline hover:text-accent-foreground">sign in</Link> to continue.
            </AlertDescription>
        </Alert>
      </div>
    );
  }

  const playerDisplayMecha = playerMecha || { name: "Identify Your Mecha", imageUrl: null, coreClass: "Unknown", marketValue: 0, id: '', rarity: 'Common', description: '', stats: defaultStats, qrCodeUrl: '' };
  const playerEffectiveDisplayStats = playerMecha ? calculateBoostedStats(playerMecha.stats, playerMecha.pilots) : playerDisplayMecha.stats;
  const playerShouldUsePlaceholder = !playerDisplayMecha.imageUrl || playerDisplayMecha.imageUrl.includes('placehold.co');
  const opponentShouldUsePlaceholder = !opponentInfo?.imageUrl || opponentInfo.imageUrl.includes('placehold.co');


  return (
    <div className="space-y-8">
      <PageTitle
        title="Battle Hub"
        subtitle="Identify your Mecha, then load an opponent to fight by Serial #/Name, scanning a QR, or by challenging a Sentinel."
        icon={<Swords size={36} />}
      />

      {!isOnline && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>You are currently offline</AlertTitle>
          <AlertDescription>
            Functionality is limited. You cannot load new player or opponent data.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid md:grid-cols-3 gap-8 items-start">
        <div className="md:col-span-1 space-y-6">
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline text-xl flex items-center">
                <Fingerprint className="mr-2 h-6 w-6 text-primary" /> 1. Identify Your Mecha
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!playerMecha ? (
                <>
                  <div>
                    <Label htmlFor="playerMechaIdOrName" className="text-sm">Select Your Mecha</Label>
                     <Popover open={isComboboxOpen} onOpenChange={setIsComboboxOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={isComboboxOpen}
                                className="w-full justify-between mt-1"
                                disabled={isProcessing || !user || !isOnline || ownedMechas.length === 0}
                            >
                                {playerMecha ? playerMecha.name : "Select your Mecha..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0">
                            <Command>
                                <CommandInput placeholder="Search Mechas..." />
                                <CommandList>
                                    <CommandEmpty>No Mechas found.</CommandEmpty>
                                    <CommandGroup>
                                        {ownedMechas.map((mecha) => (
                                            <CommandItem
                                                key={mecha.id}
                                                value={mecha.id}
                                                onSelect={() => handleSelectPlayerMecha(mecha.id)}
                                                className="flex items-center gap-2"
                                            >
                                                <Image 
                                                    src={mecha.imageUrl || "https://placehold.co/32x32.png"} 
                                                    alt={mecha.name} 
                                                    width={24} height={24} 
                                                    className="rounded-sm"
                                                    data-ai-hint="mecha icon"
                                                />
                                                <span className="truncate">{mecha.name}</span>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                    {ownedMechas.length === 0 && user && (
                         <p className="text-xs text-muted-foreground mt-1">You don't own any Mechas. Go to the Forge!</p>
                    )}
                  </div>
                </>
              ) : (
                <Alert variant="default" className="border-green-500/30 bg-green-500/10">
                  <UserCheck className="h-5 w-5 text-green-400" />
                  <AlertTitle className="text-green-300">Mecha Loaded: {playerMecha?.name}</AlertTitle>
                  <AlertDescription>
                    Serial #: <span className="font-mono text-xs text-red-300">{playerMecha?.id}</span><br/>
                    Class: {playerMecha?.coreClass}. Value: {playerMecha?.marketValue} VSD Lite.
                    {playerMecha?.pilots && playerMecha.pilots.length > 0 && ` Pilot: ${playerMecha.pilots[0].name}`}
                  </AlertDescription>
                  <Button variant="outline" size="sm" onClick={handleChangeMecha} className="mt-3 w-full text-xs border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive-foreground" disabled={isProcessing}>
                    Change Mecha
                  </Button>
                </Alert>
              )}
            </CardContent>
          </Card>

          {playerMecha && (
            <Card className="bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="font-headline text-xl">2. Engage Opponent</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                 <div>
                    <Label htmlFor="opponentMechaIdOrName" className="text-sm">Opponent Mecha Serial # or Name</Label>
                    <Input
                      id="opponentMechaIdOrName"
                      type="text"
                      placeholder="e.g., SENTINEL-ALPHA-001 or 'Warden'"
                      value={opponentMechaIdOrName}
                      onChange={(e) => setOpponentMechaIdOrName(e.target.value)}
                      className="mt-1"
                      disabled={isProcessing || !playerMecha || !isOnline}
                    />
                     <Button onClick={handleLoadOpponentManual} className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-xs" size="sm" disabled={isProcessing || !playerMecha || !opponentMechaIdOrName.trim() || !isOnline}>
                        {isProcessing && opponentMechaIdOrName ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />} Load Opponent Manually
                    </Button>
                  </div>
                  <Separator className="my-3"/>
                
                <div className="space-y-2">
                    <Button onClick={() => { resetOpponentState(); setIsScannerOpen(true); }} className="w-full bg-accent hover:bg-accent/90" disabled={isProcessing || !playerMecha}>
                        <QrCode className="mr-2 h-5 w-5" /> Scan Opponent QR
                    </Button>
                    <Button onClick={handleLoadRandomOpponent} className="w-full" disabled={isProcessing || !playerMecha || !isOnline}>
                        {isProcessing && !opponentMechaIdOrName ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Dices className="mr-2 h-4 w-4" />}
                        Find Random Battle
                    </Button>
                </div>

                {opponentInfo && playerMecha && opponentInfo.type === 'qr_generic' && !canStartBattle && (
                  <div className="pt-3 border-t border-border/50 mt-3 space-y-2">
                     <p className="text-sm text-center text-muted-foreground">Opponent: <span className="font-semibold text-foreground">{opponentInfo.name}</span> (Generic QR)</p>
                    <Button onClick={handlePickAFight} className="w-full bg-orange-500 hover:bg-orange-600" disabled={isProcessing}>
                      <Coins className="mr-2 h-5 w-5" /> Pick a Fight ({PICK_A_FIGHT_COST} <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={48} height={48} className="inline-block h-4 w-4 relative -top-px ml-1 mr-0.5" data-ai-hint="token currency"/> VSD Lite)
                    </Button>
                  </div>
                )}

                {opponentInfo && playerMecha && (opponentInfo.type !== 'qr_generic') && (
                     <Alert variant="default" className="border-green-500/30 bg-green-500/10 mt-2">
                        <CheckCircle className="h-5 w-5 text-green-400" />
                        <AlertTitle className="text-green-300">
                           Opponent Ready!
                        </AlertTitle>
                        <AlertDescription>
                            Ready to fight {opponentInfo.name} (Serial #: <span className="font-mono text-xs text-red-300">{opponentInfo.serialNumber}</span>).
                        </AlertDescription>
                    </Alert>
                )}

                {canStartBattle && playerMecha && opponentInfo && (
                   <Button onClick={simulateBattle} size="lg" className="w-full bg-primary hover:bg-primary/80 mt-4" disabled={isProcessing}>
                      {isProcessing ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Swords className="mr-2 h-5 w-5" /> } Start Simulated Battle
                  </Button>
                )}

                {!opponentInfo && playerMecha && (
                    <Alert variant="default" className="border-accent/30 bg-accent/10 mt-4">
                        <Info className="h-5 w-5 text-accent" />
                        <AlertTitle className="text-accent">Awaiting Opponent</AlertTitle>
                        <AlertDescription>
                            Load an opponent by their Serial #/Name, scan their QR, find a random battle, or challenge a Sentinel.
                        </AlertDescription>
                    </Alert>
                )}
              </CardContent>
            </Card>
          )}

          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline text-xl">Battle Log</CardTitle>
            </CardHeader>
            <CardContent>
              {battleLog.length === 0 ? (
                <p className="text-muted-foreground text-sm">No battle actions yet.</p>
              ) : (
                <ScrollArea className="h-60">
                  <div className="space-y-1">
                  {battleLog.map((log, index) => (
                    <p key={index} className="text-xs font-mono text-muted-foreground animate-fadeIn">
                      <span className="text-primary/70">&gt; </span>{log}
                    </p>
                  ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>
        
        <Card className="md:col-span-2 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-center">Battle Arena</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start justify-around gap-4 p-4">
              <div className="flex flex-col items-center text-center w-full sm:w-2/5 relative">
                <div className={cn(
                    "h-48 w-full sm:h-64 relative rounded-lg overflow-hidden border-2 shadow-lg transition-all",
                    playerMecha ? 'border-blue-500/50' : 'border-muted',
                    lastBattleResult && lastBattleResult.result === 'Defeat' && 'opacity-40 grayscale'
                )}>
                  {lastBattleResult && lastBattleResult.result === 'Victory' && (
                      <div className="absolute inset-0 bg-yellow-500/80 z-10 flex items-center justify-center">
                          <Trophy className="h-20 w-20 text-yellow-200 animate-pulse" />
                      </div>
                  )}
                  {playerShouldUsePlaceholder ? (
                    <ImagePlaceholder iconType="mecha" dataAiHint="player mecha" className="w-full h-full" />
                  ) : (
                    <Image
                      src={playerDisplayMecha.imageUrl!}
                      alt={playerDisplayMecha.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      style={{objectFit: 'cover'}}
                      data-ai-hint="player mecha"
                    />
                  )}
                </div>
                <h3 className="mt-2 font-semibold text-lg text-blue-400">{playerDisplayMecha.name}</h3>
                {playerMecha && playerDisplayMecha.id && (
                     <p className="text-[0.65rem] font-mono text-red-400 flex items-center gap-1" title="Serial Number">
                        <Fingerprint size={11} />{playerDisplayMecha.id}
                    </p>
                )}
                <p className="text-xs text-muted-foreground mt-0.5">
                  {playerDisplayMecha.coreClass} (Value: {playerDisplayMecha.marketValue} VSD Lite)
                  <br />
                  {playerMecha?.pilots && playerMecha.pilots.length > 0 && `Pilot: ${playerMecha.pilots[0].name}`}
                </p>
                {playerMecha && playerEffectiveDisplayStats && (
                  <p className="text-[0.6rem] text-blue-300/70 mt-0.5">
                    P:{playerEffectiveDisplayStats.power} A:{playerEffectiveDisplayStats.armor} S:{playerEffectiveDisplayStats.speed}
                  </p>
                )}
              </div>

              {lastBattleResult ? (
                  <div className="flex flex-col items-center justify-center pt-16 sm:pt-24 text-center">
                    <Trophy className={cn("h-10 w-10 mb-2", lastBattleResult.result === 'Draw' ? 'text-gray-400' : 'text-yellow-400')} />
                     <p className="text-xl font-bold text-primary animate-pulse">
                        {lastBattleResult.result === 'Victory' ? `${lastBattleResult.mechaName} Wins!` : lastBattleResult.result === 'Defeat' ? `${lastBattleResult.opponentName} Wins!` : 'Battle is a Draw!'}
                    </p>
                    <Button asChild variant="link" size="sm" className="mt-2">
                        <Link href="/replays"><History className="mr-1 h-3 w-3" /> View Replay Log</Link>
                    </Button>
                  </div>
              ) : (
                  <p className="text-4xl font-bold text-primary animate-pulse pt-16 sm:pt-24">VS</p>
              )}
              
              <div className="flex flex-col items-center text-center w-full sm:w-2/5 relative">
                 <div className={cn(
                    "h-48 w-full sm:h-64 relative rounded-lg overflow-hidden border-2 shadow-lg transition-all",
                    opponentInfo ? 'border-red-500/50' : 'border-muted',
                    lastBattleResult && lastBattleResult.result !== 'Defeat' && lastBattleResult.result !== 'Draw' && 'opacity-40 grayscale'
                 )}>
                  {lastBattleResult && lastBattleResult.result === 'Defeat' && (
                      <div className="absolute inset-0 bg-yellow-500/80 z-10 flex items-center justify-center">
                          <Trophy className="h-20 w-20 text-yellow-200 animate-pulse" />
                      </div>
                  )}
                  {opponentShouldUsePlaceholder ? (
                     <ImagePlaceholder iconType="mecha" dataAiHint="opponent mecha" className="w-full h-full" />
                  ) : (
                    <Image
                      src={opponentInfo!.imageUrl!}
                      alt={opponentInfo?.name || "Opponent"}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      style={{objectFit: 'cover'}}
                      data-ai-hint="opponent mecha"
                    />
                  )}
                </div>
                <h3 className="mt-2 font-semibold text-lg text-red-400">{opponentInfo?.name || "Awaiting Opponent"}</h3>
                {opponentInfo && opponentInfo.serialNumber && opponentInfo.serialNumber !== 'N/A' && (
                     <p className="text-[0.65rem] font-mono text-red-400 flex items-center gap-1" title="Serial Number">
                        <Fingerprint size={11} />{opponentInfo.serialNumber}
                    </p>
                )}
                 <p className="text-xs text-muted-foreground mt-0.5">{opponentInfo?.mechaClass || (opponentInfo ? 'Unknown Class' : (playerMecha ? 'Select Opponent' : 'Identify Mecha First'))}</p>
                  {opponentInfo?.stats && (
                  <p className="text-[0.6rem] text-red-300/70 mt-0.5">
                    P:{opponentInfo.stats.power} A:{opponentInfo.stats.armor} S:{opponentInfo.stats.speed}
                  </p>
                )}
              </div>
            </div>
             {!playerMecha && user && (
                <Alert variant="default" className="border-primary/30 bg-primary/10 mt-4">
                  <Info className="h-5 w-5 text-primary" />
                  <AlertTitle className="text-primary">Load Your Mecha</AlertTitle>
                  <AlertDescription>
                    Please identify your Mecha using the form on the left to enable battle options.
                  </AlertDescription>
                </Alert>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-to-br from-primary/20 to-accent/20 backdrop-blur-sm mt-8 p-0.5">
        <Card className="bg-card/90">
            <CardHeader>
              <CardTitle className="font-headline text-xl flex items-center">
                <ShieldCheck className="mr-2 h-6 w-6 text-green-400" /> Challenge a HyperForge Sentinel (AI)
              </CardTitle>
              <CardDescription>Hone your skills against AI-controlled Mechas. These are practice battles and will not affect your Mecha's Market Value.</CardDescription>
            </CardHeader>
            <CardContent>
              {availableSentinels.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {availableSentinels.map(sentinel => {
                    const sentinelShouldUsePlaceholder = !sentinel.imageUrl || sentinel.imageUrl.includes('placehold.co');
                    return (
                        <Card key={sentinel.id} className="bg-muted/30 hover:shadow-lg flex flex-col">
                        <CardHeader className="p-3">
                            <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-2">
                            {sentinelShouldUsePlaceholder ? (
                                <ImagePlaceholder iconType="mecha" dataAiHint="sentinel mecha" className="w-full h-full" />
                            ) : (
                                <Image src={sentinel.imageUrl!} alt={sentinel.name} fill style={{objectFit: 'cover'}} sizes="200px" data-ai-hint="sentinel mecha"/>
                            )}
                            </div>
                            <CardTitle className="text-base font-semibold truncate">{sentinel.name}</CardTitle>
                            <p className="text-[0.65rem] font-mono text-red-400/70 flex items-center gap-0.5" title="Serial Number">
                                <Fingerprint size={10} />{sentinel.id}
                            </p>
                            <CardDescription className="text-xs mt-0.5">{sentinel.coreClass} - {sentinel.rarity}</CardDescription>
                        </CardHeader>
                        <CardContent className="p-3 pt-0 mt-auto">
                            <Button size="sm" variant="outline" className="w-full text-xs" onClick={() => handleChallengeSentinel(sentinel)} disabled={isProcessing || !playerMecha}>
                            <Bot className="mr-1.5 h-3 w-3" /> Challenge
                            </Button>
                        </CardContent>
                        </Card>
                    );
                    })}
                </div>
              ) : (
                <Alert variant="default" className="border-yellow-500/30 bg-yellow-500/10">
                    <AlertTriangle className="h-5 w-5 text-yellow-400" />
                    <AlertTitle className="text-yellow-300">Sentinels Offline</AlertTitle>
                    <AlertDescription>
                        No HyperForge Sentinels available for challenge currently. Check back later.
                    </AlertDescription>
                </Alert>
              )}
            </CardContent>
        </Card>
      </Card>

      <QRScannerModal
        isOpen={isScannerOpen}
        onOpenChange={setIsScannerOpen}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
}

    