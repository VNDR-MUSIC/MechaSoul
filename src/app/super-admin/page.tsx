
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { ShieldCheck, Users, Bot, UserCircle, PlusCircle, Loader2, AlertTriangle, RefreshCw, DollarSign, LineChart, BadgePercent, Ban, CheckCircle, Trash, Play, Pause, ShoppingCart, Search, Mail, ChevronLeft, ChevronRight, BarChart, Package, PiggyBank, Video, XCircle, Swords } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { getAdminDashboardData, addVsdLiteToUser, toggleUserAccountStatus, type RevenueStats, toggleMarketplaceListingStatus, deleteMarketplaceListing, toggleMechaStatus, deleteMecha, forceFailVideoGeneration, forceFailAllLingeringVideos, initiateWarGames } from './actions';
import type { Mecha, Pilot, UserProfileData, RevenueEvent, UserAccountStatus, MarketplaceListing, MarketplaceListingStatus, Species, PilotSex, EconomyStats, BattleReplay } from '@/lib/types';
import Image from 'next/image';
import { MechaCard } from '@/components/game/MechaCard';
import { PilotCard } from '@/components/game/PilotCard';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogTrigger, DialogContent as DialogContentPrimitive } from '@/components/ui/dialog';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';
import { Label } from '@/components/ui/label';


const SUPER_ADMINS = ['prestoniphone@gmail.com', 'support@vndrmusic.com', 'dev@mechasoul.io']; 
const ITEMS_PER_PAGE = 10;

export default function SuperAdminPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [dashboardData, setDashboardData] = useState<{
    users: UserProfileData[];
    allMechas: Mecha[];
    allPilots: Pilot[];
    admins: string[];
    revenueStats: RevenueStats;
    allRevenueEvents: RevenueEvent[];
    marketplaceListings: MarketplaceListing[];
    economyStats: EconomyStats | null;
    videoGenerations: BattleReplay[];
  } | null>(null);

  const [vsdAmount, setVsdAmount] = useState<number>(100);
  const [targetUserId, setTargetUserId] = useState<string | null>(null);
  const [targetListingId, setTargetListingId] = useState<string | null>(null);
  const [targetMechaId, setTargetMechaId] = useState<string | null>(null);
  const [targetReplayId, setTargetReplayId] = useState<string | null>(null);
  const [isSubmittingVsd, setIsSubmittingVsd] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [isTogglingListing, setIsTogglingListing] = useState(false);
  const [isDeletingListing, setIsDeletingListing] = useState(false);
  const [isTogglingMecha, setIsTogglingMecha] = useState(false);
  const [isDeletingMecha, setIsDeletingMecha] = useState(false);
  const [isForcingFail, setIsForcingFail] = useState(false);
  const [isKillingAll, setIsKillingAll] = useState(false);
  
  const [isInitiatingWar, setIsInitiatingWar] = useState(false);
  const [warBattleCount, setWarBattleCount] = useState(30);


  // State for Mecha filters and pagination
  const [mechaSearch, setMechaSearch] = useState('');
  const [rarityFilter, setRarityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [mintedFilter, setMintedFilter] = useState('All');
  const [mechaCurrentPage, setMechaCurrentPage] = useState(1);

  // State for Pilot filters and pagination
  const [pilotSearch, setPilotSearch] = useState('');
  const [pilotSpeciesFilter, setPilotSpeciesFilter] = useState('All');
  const [pilotSexFilter, setPilotSexFilter] = useState('All');
  const [pilotCurrentPage, setPilotCurrentPage] = useState(1);

  const filteredMechas = useMemo(() => {
    if (!dashboardData) return [];
    let mechas = dashboardData.allMechas;
    if (rarityFilter !== 'All') mechas = mechas.filter(m => m.rarity === rarityFilter);
    if (statusFilter !== 'All') mechas = mechas.filter(m => (m.status || 'active') === statusFilter.toLowerCase());
    if (mintedFilter !== 'All') mechas = mechas.filter(m => !!m.minted === (mintedFilter === 'Minted'));
    if (mechaSearch) {
        mechas = mechas.filter(m => 
            m.name.toLowerCase().includes(mechaSearch.toLowerCase()) ||
            m.id.toLowerCase().includes(mechaSearch.toLowerCase()) ||
            m.userId?.toLowerCase().includes(mechaSearch.toLowerCase())
        );
    }
    return mechas;
  }, [dashboardData, mechaSearch, rarityFilter, statusFilter, mintedFilter]);

  const mechaTotalPages = Math.ceil(filteredMechas.length / ITEMS_PER_PAGE);
  const paginatedMechas = useMemo(() => {
    const startIndex = (mechaCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredMechas.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredMechas, mechaCurrentPage]);

  const filteredPilots = useMemo(() => {
    if (!dashboardData) return [];
    let pilots = dashboardData.allPilots;
    if (pilotSpeciesFilter !== 'All') pilots = pilots.filter(p => p.species === pilotSpeciesFilter);
    if (pilotSexFilter !== 'All') pilots = pilots.filter(p => p.sex === pilotSexFilter);
    if (pilotSearch) {
        pilots = pilots.filter(p =>
            p.name.toLowerCase().includes(pilotSearch.toLowerCase()) ||
            p.id.toLowerCase().includes(pilotSearch.toLowerCase()) ||
            p.userId?.toLowerCase().includes(pilotSearch.toLowerCase())
        );
    }
    return pilots;
  }, [dashboardData, pilotSearch, pilotSpeciesFilter, pilotSexFilter]);
  
  const pilotTotalPages = Math.ceil(filteredPilots.length / ITEMS_PER_PAGE);
  const paginatedPilots = useMemo(() => {
      const startIndex = (pilotCurrentPage - 1) * ITEMS_PER_PAGE;
      return filteredPilots.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredPilots, pilotCurrentPage]);

  
  useEffect(() => {
    setMechaCurrentPage(1);
  }, [mechaSearch, rarityFilter, statusFilter, mintedFilter]);
  
  useEffect(() => {
    setPilotCurrentPage(1);
  }, [pilotSearch, pilotSpeciesFilter, pilotSexFilter]);

  const fetchDashboardData = useCallback(async (idToken: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAdminDashboardData(idToken);
      setDashboardData(data);
    } catch (err: any) {
      console.error("Failed to fetch admin data:", err);
      setError(err.message || 'An error occurred while fetching dashboard data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) {
      return;
    }
    
    if (user) {
      if (user.email && SUPER_ADMINS.includes(user.email)) {
        user.getIdToken(true).then(token => {
          fetchDashboardData(token);
        }).catch(err => {
          setError('Could not verify admin identity. Please try refreshing.');
          setIsLoading(false);
        });
      } else {
        setError('You do not have permission to view this page.');
        setIsLoading(false);
      }
    } else {
      setError('Please sign in to access the admin dashboard.');
      setIsLoading(false);
    }
  }, [user, authLoading, fetchDashboardData]);

  const handleAddVsdLite = async (userId: string) => {
    setTargetUserId(userId);
    setIsSubmittingVsd(true);
    try {
      if (!user) throw new Error("Not authenticated");
      const idToken = await user.getIdToken(true);
      const result = await addVsdLiteToUser(idToken, userId, vsdAmount);
      if (result.success) {
        toast({
          title: 'VSD Lite Added',
          description: `Successfully added ${vsdAmount} VSD Lite. New balance: ${result.newBalance}`,
        });
        if (user) fetchDashboardData(await user.getIdToken(true));
      } else {
        throw new Error(result.message || 'Failed to add VSD Lite.');
      }
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: err.message,
      });
    } finally {
      setIsSubmittingVsd(false);
      setTargetUserId(null);
    }
  };
  
  const handleToggleStatus = async (userId: string, currentStatus: UserAccountStatus | undefined) => {
    const newStatus: UserAccountStatus = (currentStatus === 'active' || currentStatus === undefined) ? 'suspended' : 'active';
    setTargetUserId(userId);
    setIsTogglingStatus(true);
    try {
        if (!user) throw new Error("Not authenticated");
        const idToken = await user.getIdToken(true);
        const result = await toggleUserAccountStatus(idToken, userId, newStatus);
        if (result.success) {
            toast({
                title: 'User Status Updated',
                description: `User account has been ${newStatus}.`,
            });
            if (user) fetchDashboardData(await user.getIdToken(true));
        } else {
            throw new Error(result.message || `Failed to update status.`);
        }
    } catch (err: any) {
        toast({ variant: 'destructive', title: 'Error', description: err.message });
    } finally {
        setIsTogglingStatus(false);
        setTargetUserId(null);
    }
  };
  
  const handleToggleListing = async (listing: MarketplaceListing) => {
      setTargetListingId(listing.listingId);
      setIsTogglingListing(true);
      try {
        if (!user) throw new Error("Not authenticated");
        const idToken = await user.getIdToken(true);
        const result = await toggleMarketplaceListingStatus(idToken, listing.listingId, listing.status as MarketplaceListingStatus);
        if (result.success) {
            toast({ title: 'Listing Status Updated', description: `Listing for ${listing.mechaName} has been updated.` });
            if (user) fetchDashboardData(await user.getIdToken(true));
        } else {
            throw new Error(result.message || 'Failed to update listing status.');
        }
      } catch (err: any) {
         toast({ variant: 'destructive', title: 'Error', description: err.message });
      } finally {
          setIsTogglingListing(false);
          setTargetListingId(null);
      }
  };
  
  const handleDeleteListing = async (listing: MarketplaceListing) => {
      setTargetListingId(listing.listingId);
      setIsDeletingListing(true);
       try {
        if (!user) throw new Error("Not authenticated");
        const idToken = await user.getIdToken(true);
        const result = await deleteMarketplaceListing(idToken, listing.listingId);
        if (result.success) {
            toast({ title: 'Listing Deleted', description: `Listing for ${listing.mechaName} has been permanently removed.` });
            if (user) fetchDashboardData(await user.getIdToken(true));
        } else {
            throw new Error(result.message || 'Failed to delete listing.');
        }
      } catch (err: any) {
         toast({ variant: 'destructive', title: 'Error', description: err.message });
      } finally {
          setIsDeletingListing(false);
          setTargetListingId(null);
      }
  };

  const handleToggleMecha = async (mecha: Mecha) => {
    setTargetMechaId(mecha.id);
    setIsTogglingMecha(true);
    try {
        if (!user) throw new Error("Not authenticated");
        const idToken = await user.getIdToken(true);
        const result = await toggleMechaStatus(idToken, mecha.id, mecha.status);
        if (result.success) {
            toast({ title: 'Mecha Status Updated', description: `Status for ${mecha.name} has been updated.` });
            if (user) fetchDashboardData(await user.getIdToken(true));
        } else {
            throw new Error(result.message || 'Failed to update Mecha status.');
        }
    } catch(err: any) {
        toast({ variant: 'destructive', title: 'Error', description: err.message });
    } finally {
        setIsTogglingMecha(false);
        setTargetMechaId(null);
    }
  };

  const handleDeleteMecha = async (mecha: Mecha) => {
    setTargetMechaId(mecha.id);
    setIsDeletingMecha(true);
    try {
        if (!user) throw new Error("Not authenticated");
        const idToken = await user.getIdToken(true);
        const result = await deleteMecha(idToken, mecha.id);
        if (result.success) {
            toast({ title: 'Mecha Deleted', description: `${mecha.name} has been permanently deleted.` });
            if (user) fetchDashboardData(await user.getIdToken(true));
        } else {
            throw new Error(result.message || 'Failed to delete Mecha.');
        }
    } catch(err: any) {
        toast({ variant: 'destructive', title: 'Error', description: err.message });
    } finally {
        setIsDeletingMecha(false);
        setTargetMechaId(null);
    }
  };
  
  const handleCopyEmails = () => {
    if (!dashboardData || dashboardData.users.length === 0) {
      toast({ variant: 'destructive', title: 'No Emails to Copy', description: 'There are no users to export.' });
      return;
    }
    const emails = dashboardData.users.map(u => u.email).filter(Boolean).join(', ');
    navigator.clipboard.writeText(emails).then(() => {
      toast({ title: 'Emails Copied!', description: `${dashboardData.users.length} user emails copied to clipboard.` });
    }).catch(err => {
      toast({ variant: 'destructive', title: 'Copy Failed', description: 'Could not copy emails to clipboard.' });
    });
  };

  const handleForceFail = async (replayId: string) => {
    setTargetReplayId(replayId);
    setIsForcingFail(true);
    try {
        if (!user) throw new Error("Not authenticated");
        const idToken = await user.getIdToken(true);
        const result = await forceFailVideoGeneration(idToken, replayId);
        if (result.success) {
            toast({ title: 'Generation Marked as Failed', description: `Successfully updated replay ${replayId}.` });
            if (user) fetchDashboardData(await user.getIdToken(true));
        } else {
            throw new Error(result.message || 'Failed to mark as failed.');
        }
    } catch (err: any) {
        toast({ variant: 'destructive', title: 'Error', description: err.message });
    } finally {
        setIsForcingFail(false);
        setTargetReplayId(null);
    }
  };
  
  const handleKillAll = async () => {
    setIsKillingAll(true);
    try {
        if (!user) throw new Error("Not authenticated");
        const idToken = await user.getIdToken(true);
        const result = await forceFailAllLingeringVideos(idToken);
        if (result.success) {
            toast({ title: 'Action Complete', description: `Successfully failed ${result.count} processing jobs.` });
            if (user) fetchDashboardData(await user.getIdToken(true));
        } else {
            throw new Error(result.message || 'Failed to perform kill all action.');
        }
    } catch (err: any) {
        toast({ variant: 'destructive', title: 'Error', description: err.message });
    } finally {
        setIsKillingAll(false);
    }
  };

  const handleWarGames = async () => {
      setIsInitiatingWar(true);
      try {
        if (!user) throw new Error("Not authenticated");
        const idToken = await user.getIdToken(true);
        const result = await initiateWarGames(idToken, warBattleCount);
        if (result.success) {
            toast({ title: 'War Games Complete!', description: `${result.battlesFought} automated battles were simulated. Check user profiles and the ledger for updates.` });
            if (user) fetchDashboardData(await user.getIdToken(true));
        } else {
            throw new Error(result.error || 'Failed to initiate war games.');
        }
      } catch (err: any) {
        toast({ variant: 'destructive', title: 'War Games Failed', description: err.message });
      } finally {
          setIsInitiatingWar(false);
      }
  };

  const getVideoStatusBadgeVariant = (status: BattleReplay['videoGenerationStatus']) => {
      switch (status) {
          case 'complete': return 'bg-green-500/20 text-green-300 border-green-500/30';
          case 'processing': return 'bg-blue-500/20 text-blue-300 border-blue-500/30 animate-pulse';
          case 'failed': return 'bg-destructive/20 text-destructive-foreground border-destructive/30';
          case 'pending':
          default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
      }
  };



  if (authLoading || isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <PageTitle title="Super Admin Dashboard" icon={<ShieldCheck size={36} />} />
        <Card className="bg-destructive/10 border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><AlertTriangle /> Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="space-y-8">
        <PageTitle
          title="Super Admin Dashboard"
          subtitle="Manage users, platform activity, and administrative access."
          icon={<ShieldCheck size={36} />}
          actions={<Button onClick={async () => { if(user) fetchDashboardData(await user.getIdToken(true)) }} variant="outline" disabled={isLoading}><RefreshCw className="mr-2 h-4 w-4"/> Refresh Data</Button>}
        />
        
        <Accordion type="single" collapsible className="w-full" defaultValue="economy">
          <AccordionItem value="economy">
              <AccordionTrigger className="text-xl font-headline text-primary hover:no-underline"><div className="flex items-center gap-2"><PiggyBank />VSD Lite Economic Dashboard</div></AccordionTrigger>
              <AccordionContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 pt-2">
                      <Card>
                          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <Tooltip>
                                  <TooltipTrigger asChild>
                                      <CardTitle className="text-sm font-medium cursor-help">VSD in Circulation</CardTitle>
                                  </TooltipTrigger>
                                  <TooltipContent><p>Total liquid VSD Lite held across all player accounts.</p></TooltipContent>
                              </Tooltip>
                              <DollarSign className="h-4 w-4 text-muted-foreground" />
                          </CardHeader>
                          <CardContent>
                              <div className="text-2xl font-bold flex items-center">
                                  {(dashboardData?.economyStats?.totalVsdInCirculation || 0).toLocaleString()}
                                  <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={24} height={24} className="ml-2" data-ai-hint="token currency"/>
                              </div>
                          </CardContent>
                      </Card>
                      <Card>
                          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <Tooltip>
                                  <TooltipTrigger asChild>
                                      <CardTitle className="text-sm font-medium cursor-help">Total VSD Created</CardTitle>
                                  </TooltipTrigger>
                                  <TooltipContent><p>All-time VSD Lite generated from purchases and admin grants.</p></TooltipContent>
                              </Tooltip>
                              <PlusCircle className="h-4 w-4 text-muted-foreground" />
                          </CardHeader>
                          <CardContent>
                              <div className="text-2xl font-bold flex items-center">
                                  {(dashboardData?.economyStats?.totalVsdCreated || 0).toLocaleString()}
                                  <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={24} height={24} className="ml-2" data-ai-hint="token currency"/>
                              </div>
                          </CardContent>
                      </Card>
                      <Card>
                          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <Tooltip>
                                  <TooltipTrigger asChild>
                                      <CardTitle className="text-sm font-medium cursor-help">Total VSD Burned</CardTitle>
                                  </TooltipTrigger>
                                  <TooltipContent><p>All-time VSD Lite removed from the economy through fees (e.g., forging, minting, trades).</p></TooltipContent>
                              </Tooltip>
                              <Trash className="h-4 w-4 text-muted-foreground" />
                          </CardHeader>
                          <CardContent>
                              <div className="text-2xl font-bold flex items-center">
                                  {(dashboardData?.economyStats?.totalVsdBurned || 0).toLocaleString()}
                                  <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={24} height={24} className="ml-2" data-ai-hint="token currency"/>
                              </div>
                          </CardContent>
                      </Card>
                  </div>
              </AccordionContent>
          </AccordionItem>
          <AccordionItem value="war-games">
              <AccordionTrigger className="text-xl font-headline text-primary hover:no-underline"><div className="flex items-center gap-2"><Swords />War Games Simulation</div></AccordionTrigger>
              <AccordionContent>
                  <Card>
                      <CardHeader>
                          <CardTitle>Initiate Random Battles</CardTitle>
                          <CardDescription>Trigger a series of automated battles between random users to simulate an active ecosystem, generate notifications, and drive engagement.</CardDescription>
                      </CardHeader>
                      <CardContent className="flex items-center gap-4">
                          <div>
                              <Label htmlFor="battle-count">Number of Battles</Label>
                              <Input id="battle-count" type="number" value={warBattleCount} onChange={(e) => setWarBattleCount(Number(e.target.value))} className="w-32" />
                          </div>
                          <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="lg" disabled={isInitiatingWar}>
                                    {isInitiatingWar ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Swords className="mr-2 h-5 w-5" />}
                                    Declare War
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                  <AlertDialogHeader>
                                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                          This will trigger {warBattleCount} random battles between users. It will alter user VSD balances and Mecha market values. This action cannot be undone.
                                      </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={handleWarGames} className="bg-destructive hover:bg-destructive/90">Yes, Declare War</AlertDialogAction>
                                  </AlertDialogFooter>
                              </AlertDialogContent>
                          </AlertDialog>
                      </CardContent>
                  </Card>
              </AccordionContent>
          </AccordionItem>
        </Accordion>


        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <Tooltip>
                      <TooltipTrigger asChild>
                        <CardTitle className="text-sm font-medium cursor-help">Gross Revenue</CardTitle>
                      </TooltipTrigger>
                      <TooltipContent><p>Total VSD Lite spent by all players on platform activities (forging, fees, etc.).</p></TooltipContent>
                  </Tooltip>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold flex items-center">
                  {dashboardData?.revenueStats.totalRevenue.toLocaleString()}
                  <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={24} height={24} className="ml-2" data-ai-hint="token currency"/>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Registered Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData?.users.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Mechas</CardTitle>
                <Bot className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData?.allMechas.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Pilots</CardTitle>
                <UserCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData?.allPilots.length}</div>
              </CardContent>
            </Card>
          </div>


        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-8">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2"><Users /> User Management</CardTitle>
                    <CardDescription>View all registered users and manage their accounts. Click a user to see their transaction history.</CardDescription>
                  </div>
                  <Button onClick={handleCopyEmails} variant="outline" size="sm">
                    <Mail className="mr-2 h-4 w-4"/> Copy All Emails
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {dashboardData?.users.map(u => (
                    <AccordionItem key={u.uid} value={u.uid} className="border-b">
                       <div className="flex items-center w-full py-2 hover:bg-muted/10">
                        <AccordionTrigger className="hover:no-underline flex-grow [&[data-state=open]>svg]:rotate-90">
                          <div className="grid grid-cols-4 gap-4 w-full text-left items-center">
                            <div className="font-medium flex items-center gap-2 col-span-2">
                                <div className="w-8 h-8 rounded-full flex-shrink-0 pointer-events-none">
                                {u.photoURL ?
                                    <Image src={u.photoURL} alt={u.displayName || 'User'} width={32} height={32} className="rounded-full" data-ai-hint="user avatar" />
                                    :
                                    <ImagePlaceholder iconType="pilot" className="rounded-full" aspectRatio="aspect-square" dataAiHint="user avatar placeholder" />
                                }
                                </div>
                                <div>
                                    <p className="truncate font-semibold">{u.displayName}</p>
                                    <p className="text-xs text-muted-foreground font-mono truncate">{u.email}</p>
                                </div>
                            </div>
                            <div className="text-center">
                                <Badge variant="outline" className={cn("text-xs", u.status === 'suspended' ? 'text-destructive border-destructive/50' : 'text-green-400 border-green-500/50')}>
                                    {u.status || 'active'}
                                </Badge>
                            </div>
                            <div className="text-right font-semibold flex items-center justify-end">
                                {u.vsdLiteBalance.toLocaleString()}
                                <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={16} height={16} className="ml-1" data-ai-hint="token currency"/>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <div className="flex items-center gap-2 px-4 flex-shrink-0">
                          <Input
                          type="number"
                          defaultValue={vsdAmount}
                          onChange={(e) => setVsdAmount(Number(e.target.value))}
                          className="h-9 w-20"
                          disabled={isSubmittingVsd || isTogglingStatus}
                          onClick={(e) => e.stopPropagation()}
                          />
                          <Button size="sm" variant="outline" onClick={() => handleAddVsdLite(u.uid)} disabled={isSubmittingVsd || isTogglingStatus}>
                              {isSubmittingVsd && targetUserId === u.uid ? <Loader2 className="h-4 w-4 animate-spin"/> : <PlusCircle className="h-4 w-4" />}
                              <span className="sr-only">Add VSD</span>
                          </Button>
                           <AlertDialog>
                              <AlertDialogTrigger asChild>
                                  <Button size="sm" variant="outline" className={cn('h-9 w-9 p-0', u.status === 'suspended' ? 'text-green-400 hover:bg-green-500/10 border-green-500/50 hover:border-green-500' : 'text-destructive hover:bg-destructive/10 border-destructive/50 hover:border-destructive')} disabled={isTogglingStatus && targetUserId === u.uid}>
                                      {isTogglingStatus && targetUserId === u.uid ? <Loader2 className="h-4 w-4 animate-spin" /> : (u.status === 'suspended' ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />)}
                                      <span className="sr-only">{u.status === 'suspended' ? 'Reactivate' : 'Suspend'} Account</span>
                                  </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                  <AlertDialogHeader>
                                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                          You are about to {u.status === 'suspended' ? 'reactivate' : 'suspend'} the account for {u.email}. Suspending an account will revoke their access tokens and prevent them from logging in.
                                      </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleToggleStatus(u.uid, u.status)} className={cn(u.status === 'suspended' ? 'bg-green-600 hover:bg-green-700' : 'bg-destructive hover:bg-destructive/90')}>
                                          Confirm {u.status === 'suspended' ? 'Reactivation' : 'Suspension'}
                                      </AlertDialogAction>
                                  </AlertDialogFooter>
                              </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                      <AccordionContent className="bg-muted/30">
                          <div className="p-4">
                              <h4 className="font-semibold text-sm mb-2">Transaction History</h4>
                              {u.revenueEvents && u.revenueEvents.length > 0 ? (
                                  <Table>
                                      <TableHeader>
                                          <TableRow>
                                              <TableHead className="h-8">Type</TableHead>
                                              <TableHead className="h-8">Amount</TableHead>
                                              <TableHead className="h-8">Date</TableHead>
                                          </TableRow>
                                      </TableHeader>
                                      <TableBody>
                                          {u.revenueEvents.map(event => (
                                              <TableRow key={event.id} className="text-xs">
                                                  <TableCell className="py-1 capitalize">{event.eventType.replace(/_/g, ' ')}</TableCell>
                                                  <TableCell className="py-1 flex items-center">{event.amount} <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={12} height={12} className="ml-1" data-ai-hint="token currency"/></TableCell>
                                                  <TableCell className="py-1 text-muted-foreground">
                                                      {event.createdAt ? formatDistanceToNow(parseISO(event.createdAt as string), { addSuffix: true }) : 'N/A'}
                                                  </TableCell>
                                              </TableRow>
                                          ))}
                                      </TableBody>
                                  </Table>
                              ) : (
                                  <p className="text-sm text-muted-foreground">No revenue events found for this user.</p>
                              )}
                          </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><ShoppingCart /> Marketplace Management</CardTitle>
                <CardDescription>View and manage all active or suspended marketplace listings.</CardDescription>
              </CardHeader>
              <CardContent>
                  <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead>Mecha</TableHead>
                              <TableHead>Price</TableHead>
                              <TableHead>Seller</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {dashboardData?.marketplaceListings.map(listing => (
                              <TableRow key={listing.listingId}>
                                  <TableCell className="font-medium">{listing.mechaName}</TableCell>
                                  <TableCell className="flex items-center">{listing.price} <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={16} height={16} className="ml-1" data-ai-hint="token currency"/></TableCell>
                                  <TableCell className="text-xs font-mono text-muted-foreground">{listing.sellerUid}</TableCell>
                                  <TableCell>
                                      <Badge variant={listing.status === 'active' ? 'default' : listing.status === 'suspended' ? 'outline' : 'secondary'} className={cn(listing.status === 'suspended' && 'text-yellow-400 border-yellow-500/50')}>
                                          {listing.status}
                                      </Badge>
                                  </TableCell>
                                  <TableCell className="text-right">
                                      <Tooltip>
                                          <TooltipTrigger asChild>
                                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleToggleListing(listing)} disabled={isTogglingListing && targetListingId === listing.listingId}>
                                                  {isTogglingListing && targetListingId === listing.listingId ? <Loader2 className="h-4 w-4 animate-spin"/> : listing.status === 'active' ? <Pause className="h-4 w-4 text-yellow-400" /> : <Play className="h-4 w-4 text-green-400" />}
                                              </Button>
                                          </TooltipTrigger>
                                          <TooltipContent><p>{listing.status === 'active' ? 'Suspend Listing' : 'Reactivate Listing'}</p></TooltipContent>
                                      </Tooltip>
                                      <AlertDialog>
                                          <Tooltip>
                                              <TooltipTrigger asChild>
                                                  <AlertDialogTrigger asChild>
                                                      <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isDeletingListing && targetListingId === listing.listingId}>
                                                          {isDeletingListing && targetListingId === listing.listingId ? <Loader2 className="h-4 w-4 animate-spin"/> : <Trash className="h-4 w-4 text-destructive" />}
                                                      </Button>
                                                  </AlertDialogTrigger>
                                              </TooltipTrigger>
                                              <TooltipContent><p>Delete Listing</p></TooltipContent>
                                          </Tooltip>
                                          <AlertDialogContent>
                                              <AlertDialogHeader>
                                                  <AlertDialogTitle>Delete this listing?</AlertDialogTitle>
                                                  <AlertDialogDescription>
                                                      This will permanently remove the listing for "{listing.mechaName}" from the marketplace. The Mecha will be returned to its owner's hangar and marked as not for sale. This action cannot be undone.
                                                  </AlertDialogDescription>
                                              </AlertDialogHeader>
                                              <AlertDialogFooter>
                                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                  <AlertDialogAction onClick={() => handleDeleteListing(listing)} className="bg-destructive hover:bg-destructive/90">Confirm Deletion</AlertDialogAction>
                                              </AlertDialogFooter>
                                          </AlertDialogContent>
                                      </AlertDialog>
                                  </TableCell>
                              </TableRow>
                          ))}
                      </TableBody>
                  </Table>
              </CardContent>
            </Card>

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="video-log">
                  <AccordionTrigger className="text-xl font-headline text-primary hover:no-underline">
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2"><Video />Video Generation Log</div>
                      <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm" disabled={isKillingAll}>
                                <XCircle className="h-4 w-4 mr-2"/> Kill All Processing Jobs
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                              <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                      This will mark ALL currently "processing" video generation jobs as "failed". This action is useful for clearing a stuck queue but cannot be undone.
                                  </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={handleKillAll} className="bg-destructive hover:bg-destructive/90">Confirm Kill All</AlertDialogAction>
                              </AlertDialogFooter>
                          </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Participants</TableHead>
                                  <TableHead>User</TableHead>
                                  <TableHead>Status</TableHead>
                                  <TableHead>Timestamp</TableHead>
                                  <TableHead className="text-right">Action</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {dashboardData?.videoGenerations.map(replay => (
                                  <TableRow key={replay.replayId} className="text-xs">
                                      <TableCell className="font-medium truncate max-w-xs">{replay.playerMechaName} vs {replay.opponentMechaName}</TableCell>
                                      <TableCell className="text-muted-foreground">{replay.userId.substring(0, 10)}...</TableCell>
                                      <TableCell>
                                          <Badge variant="outline" className={cn("text-xs", getVideoStatusBadgeVariant(replay.videoGenerationStatus))}>
                                              {replay.videoGenerationStatus}
                                          </Badge>
                                      </TableCell>
                                      <TableCell className="text-muted-foreground">{replay.battleTimestamp ? formatDistanceToNow(parseISO(replay.battleTimestamp as string), { addSuffix: true }) : 'N/A'}</TableCell>
                                      <TableCell className="text-right">
                                          {replay.videoUrl ? (
                                              <Button variant="outline" size="sm" asChild>
                                                  <a href={replay.videoUrl} target="_blank" rel="noopener noreferrer"><Play className="h-3 w-3 mr-1" /> Watch</a>
                                              </Button>
                                          ) : replay.videoGenerationStatus === 'processing' ? (
                                              <AlertDialog>
                                                  <AlertDialogTrigger asChild>
                                                      <Button variant="destructive" size="sm" disabled={isForcingFail && targetReplayId === replay.replayId}>
                                                          <XCircle className="h-3 w-3 mr-1" /> Force Fail
                                                      </Button>
                                                  </AlertDialogTrigger>
                                                  <AlertDialogContent>
                                                      <AlertDialogHeader>
                                                          <AlertDialogTitle>Force Fail Generation?</AlertDialogTitle>
                                                          <AlertDialogDescription>
                                                              Are you sure you want to mark this "processing" job as "failed"? This is useful if a generation is stuck. The user will then be able to retry.
                                                          </AlertDialogDescription>
                                                      </AlertDialogHeader>
                                                      <AlertDialogFooter>
                                                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                          <AlertDialogAction onClick={() => handleForceFail(replay.replayId)} className="bg-destructive hover:bg-destructive/90">Confirm</AlertDialogAction>
                                                      </AlertDialogFooter>
                                                  </AlertDialogContent>
                                              </AlertDialog>
                                          ) : (
                                              <span className="text-muted-foreground italic">No Video</span>
                                          )}
                                      </TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  </AccordionContent>
              </AccordionItem>
            </Accordion>

            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2"><Bot /> Mecha Management</CardTitle>
                    <CardDescription>View and manage all Mechas in the game ({filteredMechas.length} of {dashboardData?.allMechas.length} showing).</CardDescription>
                  </div>
                  <div className="w-full md:w-auto flex flex-col sm:flex-row gap-2">
                      <div className="relative w-full md:w-48">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                          <Input placeholder="Search name/ID/owner..." value={mechaSearch} onChange={e => setMechaSearch(e.target.value)} className="w-full pl-10" />
                      </div>
                      <div className="grid grid-cols-3 gap-2 w-full">
                          <Select value={rarityFilter} onValueChange={setRarityFilter}>
                              <SelectTrigger><SelectValue/></SelectTrigger>
                              <SelectContent>
                                  <SelectItem value="All">All Rarities</SelectItem>
                                  <SelectItem value="Common">Common</SelectItem>
                                  <SelectItem value="Rare">Rare</SelectItem>
                                  <SelectItem value="Epic">Epic</SelectItem>
                                  <SelectItem value="Legendary">Legendary</SelectItem>
                                  <SelectItem value="Mythic">Mythic</SelectItem>
                                  <SelectItem value="Oni">Oni</SelectItem>
                                  <SelectItem value="Founder's Legacy">Founder's Legacy</SelectItem>
                              </SelectContent>
                          </Select>
                          <Select value={statusFilter} onValueChange={setStatusFilter}>
                              <SelectTrigger><SelectValue/></SelectTrigger>
                              <SelectContent>
                                  <SelectItem value="All">All Statuses</SelectItem>
                                  <SelectItem value="Active">Active</SelectItem>
                                  <SelectItem value="Suspended">Suspended</SelectItem>
                                  <SelectItem value="Archived">Archived</SelectItem>
                              </SelectContent>
                          </Select>
                          <Select value={mintedFilter} onValueChange={setMintedFilter}>
                              <SelectTrigger><SelectValue/></SelectTrigger>
                              <SelectContent>
                                  <SelectItem value="All">All Mint Status</SelectItem>
                                  <SelectItem value="Minted">Minted</SelectItem>
                                  <SelectItem value="Not Minted">Not Minted</SelectItem>
                              </SelectContent>
                          </Select>
                      </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                  <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead>Image</TableHead>
                              <TableHead>Name</TableHead>
                              <TableHead>Owner UID</TableHead>
                              <TableHead>Rarity</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {paginatedMechas.map(mecha => (
                              <TableRow key={mecha.id}>
                                  <TableCell>
                                      <Dialog>
                                          <DialogTrigger asChild>
                                              <div className="w-10 h-10 rounded-md overflow-hidden flex-shrink-0 relative cursor-pointer">
                                                  {mecha.imageUrl ? 
                                                  <Image src={mecha.imageUrl} alt={mecha.name} layout="fill" objectFit="cover" data-ai-hint="mecha" /> :
                                                  <ImagePlaceholder iconType="mecha" className="w-full h-full" data-ai-hint="mecha" />
                                                  }
                                              </div>
                                          </DialogTrigger>
                                          <DialogContentPrimitive className="p-0 border-0 max-w-lg bg-transparent">
                                              <div className="relative aspect-[3/4] w-full">
                                                  {mecha.imageUrl ? 
                                                  <Image src={mecha.imageUrl} alt={mecha.name} layout="fill" objectFit="cover" className="rounded-lg pointer-events-none" data-ai-hint="mecha" /> :
                                                  <ImagePlaceholder iconType="mecha" className="w-full h-full rounded-lg" data-ai-hint="mecha" />
                                                  }
                                              </div>
                                          </DialogContentPrimitive>
                                      </Dialog>
                                  </TableCell>
                                  <TableCell className="font-medium">{mecha.name}</TableCell>
                                  <TableCell className="text-xs font-mono text-muted-foreground">{mecha.userId || 'N/A'}</TableCell>
                                  <TableCell><Badge variant="outline">{mecha.rarity}</Badge></TableCell>
                                  <TableCell>
                                      <Badge variant={mecha.status === 'active' || !mecha.status ? 'default' : 'outline'} className={cn(mecha.status === 'suspended' && 'text-yellow-400 border-yellow-500/50', mecha.status === 'archived' && 'text-gray-400 border-gray-500/50')}>
                                          {mecha.status || 'active'}
                                      </Badge>
                                  </TableCell>
                                  <TableCell className="text-right">
                                      <Tooltip>
                                          <TooltipTrigger asChild>
                                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleToggleMecha(mecha)} disabled={isTogglingMecha && targetMechaId === mecha.id}>
                                                  {isTogglingMecha && targetMechaId === mecha.id ? <Loader2 className="h-4 w-4 animate-spin"/> : (mecha.status === 'active' || !mecha.status) ? <Pause className="h-4 w-4 text-yellow-400" /> : <Play className="h-4 w-4 text-green-400" />}
                                              </Button>
                                          </TooltipTrigger>
                                          <TooltipContent><p>{(mecha.status === 'active' || !mecha.status) ? 'Suspend Mecha' : 'Reactivate Mecha'}</p></TooltipContent>
                                      </Tooltip>
                                      <AlertDialog>
                                          <Tooltip>
                                              <TooltipTrigger asChild>
                                                  <AlertDialogTrigger asChild>
                                                      <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isDeletingMecha && targetMechaId === mecha.id}>
                                                          {isDeletingMecha && targetMechaId === mecha.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <Trash className="h-4 w-4 text-destructive" />}
                                                      </Button>
                                                  </AlertDialogTrigger>
                                              </TooltipTrigger>
                                              <TooltipContent><p>Delete Mecha</p></TooltipContent>
                                          </Tooltip>
                                          <AlertDialogContent>
                                              <AlertDialogHeader>
                                                  <AlertDialogTitle>Are you sure you want to delete this Mecha?</AlertDialogTitle>
                                                  <AlertDialogDescription>
                                                      This will permanently delete "{mecha.name}" (ID: {mecha.id}) from the database, including any marketplace listings. This action cannot be undone.
                                                  </AlertDialogDescription>
                                              </AlertDialogHeader>
                                              <AlertDialogFooter>
                                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                  <AlertDialogAction onClick={() => handleDeleteMecha(mecha)} className="bg-destructive hover:bg-destructive/90">Confirm Deletion</AlertDialogAction>
                                              </AlertDialogFooter>
                                          </AlertDialogContent>
                                      </AlertDialog>
                                  </TableCell>
                              </TableRow>
                          ))}
                      </TableBody>
                  </Table>
                  <div className="flex items-center justify-end space-x-2 py-4">
                      <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setMechaCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={mechaCurrentPage === 1}
                      >
                          <ChevronLeft className="h-4 w-4 mr-1"/>
                          Previous
                      </Button>
                      <span className="text-sm text-muted-foreground">
                          Page {mechaCurrentPage} of {mechaTotalPages}
                      </span>
                      <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setMechaCurrentPage(prev => Math.min(mechaTotalPages, prev + 1))}
                          disabled={mechaCurrentPage === mechaTotalPages}
                      >
                          Next
                          <ChevronRight className="h-4 w-4 ml-1"/>
                      </Button>
                  </div>
              </CardContent>
            </Card>

              <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2"><UserCircle /> Pilot Management</CardTitle>
                    <CardDescription>View and manage all Pilots in the game ({filteredPilots.length} of {dashboardData?.allPilots.length} showing).</CardDescription>
                  </div>
                  <div className="w-full md:w-auto flex flex-col sm:flex-row gap-2">
                      <div className="relative w-full md:w-48">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                          <Input placeholder="Search name/ID/owner..." value={pilotSearch} onChange={e => setPilotSearch(e.target.value)} className="w-full pl-10" />
                      </div>
                      <div className="grid grid-cols-2 gap-2 w-full">
                          <Select value={pilotSpeciesFilter} onValueChange={setPilotSpeciesFilter}>
                              <SelectTrigger><SelectValue/></SelectTrigger>
                              <SelectContent>
                                  <SelectItem value="All">All Species</SelectItem>
                                  <SelectItem value="Human">Human</SelectItem>
                                  <SelectItem value="Alien Humanoid">Alien Humanoid</SelectItem>
                                  <SelectItem value="AI Construct">AI Construct</SelectItem>
                              </SelectContent>
                          </Select>
                          <Select value={pilotSexFilter} onValueChange={setPilotSexFilter}>
                              <SelectTrigger><SelectValue/></SelectTrigger>
                              <SelectContent>
                                  <SelectItem value="All">All Genders</SelectItem>
                                  <SelectItem value="Male">Male</SelectItem>
                                  <SelectItem value="Female">Female</SelectItem>
                                  <SelectItem value="Non-binary">Non-binary</SelectItem>
                                  <SelectItem value="Unspecified">Unspecified</SelectItem>
                              </SelectContent>
                          </Select>
                      </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                  <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead>Image</TableHead>
                              <TableHead>Name</TableHead>
                              <TableHead>Owner UID</TableHead>
                              <TableHead>Species</TableHead>
                              <TableHead>Sex</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {paginatedPilots.map(pilot => (
                              <TableRow key={pilot.id}>
                                <TableCell>
                                      <Dialog>
                                          <DialogTrigger asChild>
                                              <div className="w-10 h-12 rounded-md overflow-hidden flex-shrink-0 relative cursor-pointer">
                                                  {pilot.avatarUrl ? 
                                                  <Image src={pilot.avatarUrl} alt={pilot.name} layout="fill" objectFit="cover" data-ai-hint="pilot" /> :
                                                  <ImagePlaceholder iconType="pilot" className="w-full h-full" data-ai-hint="pilot" />
                                                  }
                                              </div>
                                          </DialogTrigger>
                                          <DialogContentPrimitive className="p-0 border-0 max-w-md bg-transparent">
                                              <div className="relative aspect-[3/4] w-full">
                                                  {pilot.avatarUrl ? 
                                                  <Image src={pilot.avatarUrl} alt={pilot.name} layout="fill" objectFit="cover" className="rounded-lg pointer-events-none" data-ai-hint="pilot" /> :
                                                  <ImagePlaceholder iconType="pilot" className="w-full h-full rounded-lg" data-ai-hint="pilot" />
                                                  }
                                              </div>
                                          </DialogContentPrimitive>
                                      </Dialog>
                                  </TableCell>
                                  <TableCell className="font-medium">{pilot.name}</TableCell>
                                  <TableCell className="text-xs font-mono text-muted-foreground">{pilot.userId || 'N/A'}</TableCell>
                                  <TableCell><Badge variant="outline">{pilot.species}</Badge></TableCell>
                                  <TableCell><Badge variant="secondary">{pilot.sex}</Badge></TableCell>
                              </TableRow>
                          ))}
                      </TableBody>
                  </Table>
                  <div className="flex items-center justify-end space-x-2 py-4">
                      <Button variant="outline" size="sm" onClick={() => setPilotCurrentPage(prev => Math.max(1, prev - 1))} disabled={pilotCurrentPage === 1}>
                          <ChevronLeft className="h-4 w-4 mr-1"/> Previous
                      </Button>
                      <span className="text-sm text-muted-foreground">Page {pilotCurrentPage} of {pilotTotalPages}</span>
                      <Button variant="outline" size="sm" onClick={() => setPilotCurrentPage(prev => Math.min(pilotTotalPages, prev + 1))} disabled={pilotCurrentPage === pilotTotalPages}>
                          Next <ChevronRight className="h-4 w-4 ml-1"/>
                      </Button>
                  </div>
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-1 space-y-8">
              <Card>
                  <CardHeader>
                      <CardTitle className="flex items-center gap-2"><BadgePercent /> Token Activity</CardTitle>
                      <CardDescription>VSD Lite spent by event type.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <Table>
                          <TableBody>
                              {dashboardData && Object.entries(dashboardData.revenueStats.revenueByType).map(([type, total]) => (
                                  <TableRow key={type}>
                                      <TableCell className="font-medium capitalize">{type.replace(/_/g, ' ')}</TableCell>
                                      <TableCell className="text-right flex items-center justify-end">
                                          {total.toLocaleString()} 
                                          <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={16} height={16} className="ml-1" data-ai-hint="token currency"/>
                                      </TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  </CardContent>
              </Card>

              <Card>
                  <CardHeader>
                      <CardTitle className="flex items-center gap-2"><UserCircle /> Recent Pilots</CardTitle>
                      <CardDescription>Last 5 pilots recruited.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                      {dashboardData?.allPilots.slice(0,5).map(pilot => (
                          <div key={pilot.id} className="flex items-center gap-2 text-sm p-1 rounded-md hover:bg-muted/30">
                              <div className="w-8 h-10 rounded-sm flex-shrink-0 pointer-events-none">
                                {pilot.avatarUrl ?
                                    <Image src={pilot.avatarUrl} alt={pilot.name} width={32} height={40} className="rounded-sm object-cover w-full h-full" data-ai-hint="pilot avatar" />
                                    :
                                    <ImagePlaceholder iconType="pilot" className="w-full h-full rounded-sm" aspectRatio="aspect-[4/5]" data-ai-hint="pilot avatar placeholder" />
                                }
                              </div>
                              <div>
                                  <p className="font-medium truncate">{pilot.name}</p>
                                  <p className="text-xs text-muted-foreground">{pilot.species}</p>
                              </div>
                          </div>
                      ))}
                  </CardContent>
              </Card>

              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="revenue-events">
                  <AccordionTrigger className="text-base font-semibold hover:no-underline">Global Revenue Log</AccordionTrigger>
                  <AccordionContent>
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>User</TableHead>
                                  <TableHead>Type</TableHead>
                                  <TableHead>Amount</TableHead>
                                  <TableHead>Date</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {dashboardData?.allRevenueEvents.map(event => (
                                  <TableRow key={event.id} className="text-xs">
                                      <TableCell>
                                          <div className="font-medium truncate" title={event.userDisplayName}>{event.userDisplayName}</div>
                                          <div className="text-muted-foreground truncate" title={event.userEmail}>{event.userEmail}</div>
                                      </TableCell>
                                      <TableCell className="font-mono">{event.eventType}</TableCell>
                                      <TableCell className="flex items-center">{event.amount} <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={12} height={12} className="ml-1" data-ai-hint="token currency"/></TableCell>
                                      <TableCell className="text-muted-foreground">
                                          {event.createdAt ? formatDistanceToNow(parseISO(event.createdAt as string), { addSuffix: true }) : 'N/A'}
                                      </TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
