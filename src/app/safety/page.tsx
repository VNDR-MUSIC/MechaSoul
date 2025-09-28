
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, MessageCircleWarning, UserX, AlertTriangle, Eye, ListChecks, HeartHandshake, Flag } from 'lucide-react';
import Link from 'next/link';

const communityRules = [
    "Be Respectful: Treat all players with respect. Harassment, bullying, hate speech, and discriminatory language will not be tolerated.",
    "Keep it Clean: Do not use sexually explicit, graphically violent, or obscene language or imagery.",
    "No Personal Information: Never share your real name, address, phone number, school, or other personal details. Do not ask others for their personal information.",
    "No Cheating: Play fair. Do not use exploits, cheats, or third-party software to gain an advantage.",
    "No Impersonation: Do not pretend to be someone you are not, including other players or platform staff.",
    "Report Suspicious Behavior: If you see something that makes you uncomfortable or violates these rules, report it immediately."
];

const warningSigns = [
    {
        title: "Asking for Personal Information",
        description: "Trying to get your real name, age, location, school, or photos/videos of you.",
        icon: <UserX className="text-destructive" />
    },
    {
        title: "Trying to Move the Conversation",
        description: "Asking you to switch to a different, more private chat app (like Discord, Snapchat, or text messages).",
        icon: <MessageCircleWarning className="text-destructive" />
    },
    {
        title: "Offering Gifts or Favors",
        description: "Promising free in-game items, currency, or real-world gifts in exchange for information or photos.",
        icon: <HeartHandshake className="text-destructive" />
    },
    {
        title: "Sharing Inappropriate Content",
        description: "Sending you links or images that are explicit, violent, or make you feel uncomfortable.",
        icon: <AlertTriangle className="text-destructive" />
    },
    {
        title: "Creating Secrets",
        description: "Telling you to keep your conversations a secret from your parents, friends, or other players.",
        icon: <Eye className="text-destructive" />
    }
];

export default function SafetyPage() {
  return (
    <div className="space-y-12">
      <PageTitle
        title="Community Safety & Rules"
        subtitle="Our commitment to creating a safe and positive environment for all players."
        icon={<Shield size={36} />}
      />

      <Card className="bg-card/80 backdrop-blur-md border border-border/50">
        <CardHeader>
            <CardTitle className="flex items-center gap-3"><ListChecks className="text-primary"/>Community Rules</CardTitle>
            <CardDescription>To ensure MechaSoul remains a fun and safe space, all players must adhere to these rules.</CardDescription>
        </CardHeader>
        <CardContent>
            <ul className="space-y-3 list-disc list-inside">
                {communityRules.map((rule, index) => (
                    <li key={index} className="text-foreground">{rule}</li>
                ))}
            </ul>
        </CardContent>
      </Card>

      <Card className="border-destructive/50 bg-destructive/10">
        <CardHeader>
          <CardTitle className="text-2xl text-destructive flex items-center gap-3"><AlertTriangle /> Protecting Our Younger Players</CardTitle>
          <CardDescription className="text-destructive/80">Online games can be a target for adults who want to harm children. It's crucial for everyone—kids and parents—to recognize the warning signs.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div>
                <h3 className="font-headline text-xl text-foreground mb-4">Warning Signs of a Predator</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {warningSigns.map(sign => (
                        <div key={sign.title} className="flex items-start gap-4 p-3 rounded-lg bg-card/50">
                            <div className="flex-shrink-0">{sign.icon}</div>
                            <div>
                                <h4 className="font-semibold text-foreground">{sign.title}</h4>
                                <p className="text-sm text-muted-foreground">{sign.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

             <div>
                <h3 className="font-headline text-xl text-foreground mb-3">Keywords & Phrases to Watch For</h3>
                <p className="text-sm text-muted-foreground mb-4">Predators often use specific language to test boundaries or manipulate. Be cautious if someone you don't know says things like:</p>
                <div className="flex flex-wrap gap-2">
                    {["Are your parents home?", "Don't tell anyone", "Send me a pic", "What's your real name?", "You're special", "I can help you", "Let's talk somewhere else"].map(phrase => (
                        <Badge key={phrase} variant="destructive" className="text-base py-1">{phrase}</Badge>
                    ))}
                </div>
            </div>
        </CardContent>
      </Card>
      
       <Card className="bg-card/80 backdrop-blur-md border-primary/50">
        <CardHeader>
          <CardTitle className="text-2xl text-primary flex items-center gap-3"><Flag /> How to Report a Player</CardTitle>
          <CardDescription>If you encounter anyone who violates the rules or makes you feel unsafe, please report them immediately. Your safety is our top priority.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
            <p className="text-muted-foreground">
                Click the button below to open a pre-filled email to our support team. Please include the Player's Name or ID (you can find this on their profile page) and a brief description of what happened. Taking a screenshot can also be very helpful.
            </p>
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <a href="mailto:support@mechasoul.io?subject=Report%20a%20Player%20in%20MechaSoul&body=I%20would%20like%20to%20report%20a%20player.%0A%0APlayer%20Name/ID:%20[PLEASE%20FILL%20IN]%0A%0AReason%20for%20Report:%20[PLEASE%20DESCRIBE%20THE%20SITUATION]">
                    <Flag className="mr-2"/> Report a Player
                </a>
            </Button>
             <p className="text-xs text-muted-foreground pt-4">
                For urgent help or to learn more about online safety, please visit a resource like{' '}
                <a href="https://www.missingkids.org/netsmartz/home" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">NetSmartz</a>.
            </p>
        </CardContent>
      </Card>

    </div>
  );
}
