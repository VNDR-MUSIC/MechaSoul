

"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, MessageCircleWarning, UserX, AlertTriangle, Eye, ListChecks, HeartHandshake, Flag, ThumbsDown, Scale, Ban } from 'lucide-react';
import Link from 'next/link';

const communityRules = [
    { 
        icon: <HeartHandshake className="text-primary h-6 w-6" />,
        rule: "Be Respectful: Treat all players with respect. Harassment, bullying, hate speech, and discriminatory language are strictly forbidden."
    },
    {
        icon: <Ban className="text-primary h-6 w-6" />,
        rule: "Keep it Clean: Do not use sexually explicit, graphically violent, or obscene language or imagery in any user-generated content, including Mecha names, descriptions, or trade notes."
    },
    {
        icon: <UserX className="text-primary h-6 w-6" />,
        rule: "Protect Your Privacy: Never share personal information like your real name, address, phone number, or passwords. Do not ask others for their personal details."
    },
    {
        icon: <Scale className="text-primary h-6 w-6" />,
        rule: "Play Fair: Do not use exploits, cheats, or third-party software to gain an unfair advantage. Don't impersonate other players or platform staff."
    },
    {
        icon: <ThumbsDown className="text-primary h-6 w-6" />,
        rule: "No Scamming: Do not attempt to trick other players into unfair trades or into giving you their assets or account information."
    }
];

const warningSigns = [
    {
        title: "Asking for Personal Information",
        description: "Trying to get your real name, age, location, school, or photos/videos of you.",
        icon: <UserX className="text-destructive" />
    },
    {
        title: "Moving the Conversation Elsewhere",
        description: "Asking you to switch to a different, more private chat app (like Discord, Snapchat, or text messages).",
        icon: <MessageCircleWarning className="text-destructive" />
    },
    {
        title: "Offering Gifts for Favors",
        description: "Promising free in-game items, currency, or real-world gifts in exchange for information or photos.",
        icon: <HeartHandshake className="text-destructive" />
    },
    {
        title: "Making You Feel Uncomfortable",
        description: "Pressuring you, making inappropriate jokes, or saying things that make you feel weird, sad, or scared.",
        icon: <ThumbsDown className="text-destructive" />
    },
    {
        title: "Sharing Inappropriate Content",
        description: "Sending you links or images that are explicit, violent, or hateful.",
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
            <CardTitle className="flex items-center gap-3"><HeartHandshake className="text-primary"/>Our Commitment</CardTitle>
            <CardDescription>We are dedicated to building a community where everyone feels safe, respected, and welcome. Safety is a shared responsibility. By following these guidelines and looking out for one another, we can keep the HyperForge a great place for everyone.</CardDescription>
        </CardHeader>
      </Card>
      
      <Card className="bg-card/80 backdrop-blur-md border border-border/50">
        <CardHeader>
            <CardTitle className="flex items-center gap-3"><ListChecks className="text-primary"/>Community Rules</CardTitle>
            <CardDescription>To ensure MechaSoul remains a fun and safe space, all players must adhere to these rules. Violations may result in account suspension.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                {communityRules.map((item, index) => (
                    <div key={index} className="flex items-start gap-4">
                        <div className="flex-shrink-0 mt-1">{item.icon}</div>
                        <p className="text-foreground">{item.rule}</p>
                    </div>
                ))}
            </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/50 bg-destructive/10">
        <CardHeader>
          <CardTitle className="text-2xl text-destructive flex items-center gap-3"><AlertTriangle /> Recognizing & Reporting Inappropriate Behavior</CardTitle>
          <CardDescription className="text-destructive/80">It's crucial for everyone—kids and parents—to recognize the warning signs of bad actors online. Trust your instincts. If someone's behavior makes you feel uncomfortable, report it.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div>
                <h3 className="font-headline text-xl text-foreground mb-4">Warning Signs to Watch For</h3>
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
        </CardContent>
      </Card>
      
       <Card className="bg-card/80 backdrop-blur-md border-primary/50">
        <CardHeader>
          <CardTitle className="text-2xl text-primary flex items-center gap-3"><Flag /> Your Safety Tools: Report Content & Users</CardTitle>
          <CardDescription>If you encounter anyone who violates the rules or makes you feel unsafe, please report them immediately. Your report is confidential and helps protect the entire community.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
            <p className="text-muted-foreground">
                Look for the <Flag size={14} className="inline-block mx-1"/> report button on user-generated content (like Mecha profiles and trade notes). Clicking it will open a pre-filled email to our support team. Please include the Player's Name or ID and a brief description of what happened. Taking a screenshot can also be very helpful.
            </p>
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <a href="mailto:support@mechasoul.io?subject=Report%20a%20Player%20or%20Content%20in%20MechaSoul&body=I%20would%20like%20to%20report%20a%20player%20or%20inappropriate%20content.%0A%0APlayer/Asset%20ID:%20[PLEASE%20FILL%20IN]%0A%0AReason%20for%20Report:%20[PLEASE%20DESCRIBE%20THE%20SITUATION]">
                    <Flag className="mr-2"/> Open Report Email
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
