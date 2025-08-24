

'use client';

import { useState, useEffect } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { ShieldCheck, Users, Bot, UserCircle, PlusCircle, Loader2, AlertTriangle, RefreshCw, DollarSign, LineChart, BadgePercent, Ban, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { getAdminDashboardData, addVsdLiteToUser, toggleUserAccountStatus, type RevenueStats } from './actions';
import type { Mecha, Pilot, UserProfileData, RevenueEvent, UserAccountStatus } from '@/lib/types';
import Image from 'next/image';
import { MechaCard } from '@/components/game/MechaCard';
import { PilotCard } from '@/components/game/PilotCard';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { getAuth } from 'firebase/auth';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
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

const SUPER_ADMINS = ['support@vndrmusic.com']; 

export default function SuperAdminPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [dashboardData, setDashboardData] = useState<{
    users: UserProfileData[];
    recentMechas: Mecha[];
    recentPilots: Pilot[];
    admins: string[];
    revenueStats: RevenueStats;
    recentRevenueEvents: RevenueEvent[];
  } | null>(null);

  const [vsdAmount, setVsdAmount] = useState<number>(100);
  const [targetUserId, setTargetUserId] = useState<string | null>(null);
  const [isSubmittingVsd, setIsSubmittingVsd] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);

  const getIdToken = async (): Promise<string> => {
    const firebaseAuth = getAuth();
    if (!firebaseAuth.currentUser) {
        throw new Error('Not authenticated.');
    }
    return firebaseAuth.currentUser.getIdToken();
  }

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const idToken = await getIdToken();
      const data = await getAdminDashboardData(idToken);
      setDashboardData(data);
    } catch (err: any) {
      console.error("Failed to fetch admin data:", err);
      setError(err.message || 'You do not have permission to view this page.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      if (user.email && SUPER_ADMINS.includes(user.email)) {
        fetchDashboardData();
      } else {
        setError('You do not have permission to view this page.');
        setIsLoading(false);
      }
    } else if (!authLoading && !user) {
      setError('Please sign in to access this page.');
      setIsLoading(false);
    }
  }, [user, authLoading]);

  const handleAddVsdLite = async (userId: string) => {
    setTargetUserId(userId);
    setIsSubmittingVsd(true);
    try {
      const idToken = await getIdToken();
      const result = await addVsdLiteToUser(idToken, userId, vsdAmount);
      if (result.success) {
        toast({
          title: 'VSD Lite Added',
          description: `Successfully added ${vsdAmount} VSD Lite. New balance: ${result.newBalance}`,
        });
        fetchDashboardData(); // Refresh data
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
        const idToken = await getIdToken();
        const result = await toggleUserAccountStatus(idToken, userId, newStatus);
        if (result.success) {
            toast({
                title: 'User Status Updated',
                description: `User account has been ${newStatus}.`,
            });
            fetchDashboardData();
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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <PageTitle title="Super Admin Area" icon={<ShieldCheck size={36} />} />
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
    <div className="space-y-8">
      <PageTitle
        title="Super Admin Dashboard"
        subtitle="Manage users, platform activity, and administrative access."
        icon={<ShieldCheck size={36} />}
        actions={<Button onClick={fetchDashboardData} variant="outline" disabled={isLoading}><RefreshCw className="mr-2 h-4 w-4"/> Refresh Data</Button>}
      />

       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData?.revenueStats.totalRevenue.toLocaleString()} VSD</div>
              <p className="text-xs text-muted-foreground">All-time VSD spent by players.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Registered Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData?.users.length}</div>
              <p className="text-xs text-muted-foreground">Total number of created profiles.</p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue (24h)</CardTitle>
              <LineChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData?.revenueStats.revenueLast24h.toLocaleString()} VSD</div>
               <p className="text-xs text-muted-foreground">VSD spent in the last 24 hours.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue (7d)</CardTitle>
              <LineChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData?.revenueStats.revenueLast7d.toLocaleString()} VSD</div>
              <p className="text-xs text-muted-foreground">VSD spent in the last 7 days.</p>
            </CardContent>
          </Card>
        </div>


      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Users /> User Management</CardTitle>
              <CardDescription>View all registered users and manage their accounts.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>VSD Balance</TableHead>
                    <TableHead className="w-[300px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboardData?.users.map(u => (
                    <TableRow key={u.uid}>
                      <TableCell>
                        <div className="font-medium flex items-center gap-2">
                           <Image src={u.photoURL || '/default-avatar.png'} alt={u.displayName || 'User'} width={24} height={24} className="rounded-full" data-ai-hint="user avatar" />
                           <div>
                                {u.displayName}
                                <div className="text-xs text-muted-foreground font-mono">{u.email}</div>
                           </div>
                        </div>
                      </TableCell>
                      <TableCell>
                         <Badge variant="outline" className={cn("text-xs", u.status === 'suspended' ? 'text-destructive border-destructive/50' : 'text-green-400 border-green-500/50')}>
                            {u.status || 'active'}
                        </Badge>
                      </TableCell>
                      <TableCell>{u.vsdLiteBalance.toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            defaultValue={vsdAmount}
                            onChange={(e) => setVsdAmount(Number(e.target.value))}
                            className="h-9 w-20"
                            disabled={isSubmittingVsd || isTogglingStatus}
                          />
                          <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => handleAddVsdLite(u.uid)}
                            disabled={isSubmittingVsd || isTogglingStatus}
                          >
                            {isSubmittingVsd && targetUserId === u.uid ? <Loader2 className="h-4 w-4 animate-spin"/> : <PlusCircle className="h-4 w-4" />}
                          </Button>
                           <AlertDialog>
                              <AlertDialogTrigger asChild>
                                  <Button 
                                    size="sm"
                                    variant="outline"
                                    className={cn(u.status === 'suspended' ? 'text-green-400 hover:bg-green-500/10 border-green-500/50 hover:border-green-500' : 'text-destructive hover:bg-destructive/10 border-destructive/50 hover:border-destructive')}
                                    disabled={isTogglingStatus && targetUserId === u.uid}
                                  >
                                    {isTogglingStatus && targetUserId === u.uid ? <Loader2 className="h-4 w-4 animate-spin" /> : (u.status === 'suspended' ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />)}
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
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
                                    <TableCell className="text-right">{total.toLocaleString()} VSD</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Revenue Events</CardTitle>
                    <CardDescription>Last 10 VSD spend events.</CardDescription>
                </CardHeader>
                 <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Type</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Date</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {dashboardData?.recentRevenueEvents.map(event => (
                                <TableRow key={event.id}>
                                    <TableCell className="text-xs font-mono">{event.eventType}</TableCell>
                                    <TableCell className="text-xs">{event.amount}</TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        {event.createdAt ? formatDistanceToNow(parseISO(event.createdAt as string), { addSuffix: true }) : 'N/A'}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
      </div>
    </div>
  );
}
