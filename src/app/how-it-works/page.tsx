
import { PageTitle } from '@/components/game/PageTitle';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Info, Sparkles, CandlestickChart, Trophy, ShieldCheck, UserPlus, Gamepad2, QrCode, Trash2 } from 'lucide-react';
import Image from 'next/image';

const howItWorksItems = [
  {
    value: "item-1",
    icon: <Sparkles className="text-accent" />,
    title: "The Mecha Forge: Creation Hub",
    content: "The Mecha Forge is where your journey begins. Here, you can bring powerful Mecha Soul Bots to life through two distinct methods, both utilizing VSD Lite, our primary in-game currency. Choose Random Generation to let fate decide, or use the Custom Forge to guide the AI with a detailed text prompt."
  },
  {
    value: "item-2",
    icon: <UserPlus className="text-accent" />,
    title: "The Pilot Hangar: Commanders of Steel",
    content: "A Mecha is a formidable weapon, but a Pilot is its heart and soul. In the Pilot Hangar, you can recruit skilled individuals who will command your Mecha roster. Like Mechas, Pilots can be acquired through Random Recruitment or Custom Design in the Forge."
  },
  {
    value: "item-3",
    icon: <Gamepad2 className="text-accent" />,
    title: "Battle Hub & QR System: Engage & Explore",
    content: "Every Mecha you forge comes with a unique QR code. The Battle Hub is your gateway to interacting with other Mechas. Challenge them by clicking their QR code, scanning it in real life, or manually entering their Serial #. You can also test your skills against AI-controlled HyperForge Sentinels."
  },
  {
    value: "item-4",
    icon: <CandlestickChart className="text-accent" />,
    title: "The Marketplace: Master the Economy",
    content: "The Marketplace is a live exchange where you can engage with the MechaSoul economy by buying and selling minted Mechas with other players. Set your price in VSD Lite and put your creation on the market for others to acquire, or browse listings to find your next champion."
  },
  {
    value: "item-5",
    icon: <Trophy className="text-accent" />,
    title: "Championship & Rankings: Rise to Glory",
    content: "The Championship system is where legends are made. The leaderboard ranks players based on the total 'Market Value' of their Mecha collection. Increase a Mecha's value with each battle—victories provide the largest boost, but even defeats grant experience and value."
  },
   {
    value: "item-6",
    icon: <Trash2 className="text-accent" />,
    title: "Asset Management: Scrapping",
    content: "The Scrapping feature allows you to recycle unwanted Mechas. This permanently removes the Mecha from your collection and instantly credits your account with 30% of its current market value in VSD Lite, giving you funds for new forging attempts or marketplace purchases."
  },
  {
    value: "item-7",
    icon: <ShieldCheck className="text-accent" />,
    title: "Conceptual NFTs: Ownership & Power",
    content: "To demonstrate the principles of true digital ownership, you can 'mint' your Mechas of Rare or higher tier. This process simulates creating a unique, verifiable digital asset (an NFT), which enables trading on the marketplace and grants a permanent boost to the Mecha's Power and Armor stats."
  },
];


export default function HowItWorksPage() {
  return (
    <div className="space-y-12">
      <PageTitle
        title="How MechaSoul Works"
        subtitle="Your guide to forging, battling, and ascending in the HyperForge Protocol."
        icon={<Info size={36} />}
      />

       <Accordion type="single" collapsible defaultValue="item-1" className="w-full max-w-4xl mx-auto space-y-4">
        {howItWorksItems.map((item) => (
          <AccordionItem 
            key={item.value} 
            value={item.value} 
            className="bg-gradient-to-br from-primary/10 to-accent/10 border border-border/30 rounded-lg shadow-lg"
          >
            <AccordionTrigger className="p-6 text-xl font-headline text-foreground hover:no-underline">
              <div className="flex items-center gap-3">
                {item.icon}
                <span>{item.title}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              <p className="text-base text-muted-foreground">{item.content}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <section className="text-center py-8">
        <h2 className="font-headline text-3xl font-semibold mb-4 text-primary">Ready to Forge Your Legend?</h2>
        <p className="text-lg text-muted-foreground mb-6">
          The HyperForge Protocol awaits. Dive in, create your ultimate Mecha, and etch your name in the annals of MechaSoul history.
        </p>
      </section>
    </div>
  );
}
