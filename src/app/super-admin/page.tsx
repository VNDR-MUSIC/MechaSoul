
'use client';

import { useState, useEffect } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { ShieldCheck, Users, Bot, UserCircle, PlusCircle, Loader2, AlertTriangle, RefreshCw, DollarSign, LineChart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { getAdminDashboardData, addVsdLiteToUser, type RevenueStats } from './actions';
import type { Mecha, Pilot, UserProfileData, RevenueEvent } from '@/lib/types';
import Image from 'next/image';
import { MechaCard } from '@/components/game/MechaCard';
import { PilotCard } from '@/components/game/PilotCard';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { getAuth } from 'firebase/auth';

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
                    <TableHead>Joined</TableHead>
                    <TableHead>VSD Lite Balance</TableHead>
                    <TableHead className="w-[250px]">Add VSD Lite</TableHead>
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
                       <TableCell className="text-xs text-muted-foreground">
                        {u.createdAt && typeof u.createdAt === 'string' 
                            ? formatDistanceToNow(parseISO(u.createdAt), { addSuffix: true }) 
                            : 'N/A'
                        }
                       </TableCell>
                      <TableCell>{u.vsdLiteBalance.toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            defaultValue={vsdAmount}
                            onChange={(e) => setVsdAmount(Number(e.target.value))}
                            className="h-9 w-24"
                            disabled={isSubmittingVsd}
                          />
                          <Button 
                            size="sm"
                            onClick={() => handleAddVsdLite(u.uid)}
                            disabled={isSubmittingVsd && targetUserId === u.uid}
                          >
                            {isSubmittingVsd && targetUserId === u.uid ? <Loader2 className="h-4 w-4 animate-spin"/> : <PlusCircle className="h-4 w-4" />}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Bot /> Recent Mecha Forges</CardTitle>
              <CardDescription>A live look at the latest Mechas being created on the platform.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dashboardData?.recentMechas.map(mecha => (
                    <MechaCard key={mecha.id} mecha={mecha} />
                ))}
            </CardContent>
          </Card>
          
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><UserCircle /> Recent Pilot Recruits</CardTitle>
               <CardDescription>The latest Pilots joining the ranks across the platform.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
               {dashboardData?.recentPilots.map(pilot => (
                    <PilotCard key={pilot.id} pilot={pilot} />
                ))}
            </CardContent>
          </Card>

        </div>
        <div className="lg:col-span-1 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Admin Management</CardTitle>
                    <CardDescription>Current super administrators.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-2">
                        {dashboardData?.admins.map(adminEmail => (
                            <li key={adminEmail} className="text-sm font-medium p-2 bg-muted/50 rounded-md">{adminEmail}</li>
                        ))}
                    </ul>
                    <div className="mt-4">
                        <Input placeholder="Enter email to add new admin" disabled className="text-sm" />
                        <Button disabled className="w-full mt-2" variant="outline">Add Admin (Coming Soon)</Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Revenue Events</CardTitle>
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
