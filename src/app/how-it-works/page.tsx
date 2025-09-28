
import { PageTitle } from '@/components/game/PageTitle';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Info, Sparkles, CandlestickChart, Trophy, ShieldCheck, UserPlus, Gamepad2, QrCode, Trash2, Coins, Handshake, Gift, Swords } from 'lucide-react';
import Image from 'next/image';

const howItWorksItems = [
  {
    value: "item-1",
    icon: <Sparkles className="text-accent" />,
    title: "The Mecha Forge: Creation Hub",
    content: "The Mecha Forge is where your journey begins. Here, you can bring powerful Mecha Soul Bots and their Pilots to life. Use your VSD Lite to choose between Random Generation for a surprise or Custom Design to guide the AI with a detailed text prompt."
  },
  {
    value: "item-8",
    icon: <Coins className="text-accent" />,
    title: "VSD Lite: The In-Game Economy",
    content: "The entire game economy runs on VSD Lite. This is a simulated, in-game currency that you earn and spend. It allows you to safely learn the principles of a token economy without any real-world risk. It's your training ground for understanding how a real on-chain token, like the official VSD, will function in the broader ecosystem."
  },
  {
    value: "item-2",
    icon: <UserPlus className="text-accent" />,
    title: "The Pilot Hangar: Commanders of Steel",
    content: "A Mecha is only as good as its pilot. Recruit skilled individuals who will command your Mecha roster. Pilots provide crucial stat boosts and can be assigned to any of your Mechas via the Mecha's detail page, enhancing their performance in battle."
  },
  {
    value: "item-3",
    icon: <Gamepad2 className="text-accent" />,
    title: "Battle Hub & Market Value",
    content: "The Battle Hub is where you prove your Mecha's worth. Engage in simulated combat against AI-controlled Sentinels or other players' Mechas. Every battle, win or lose, increases your Mecha's Market Value, a key metric for your rank and for trading."
  },
  {
    value: "item-11",
    icon: <Swords className="text-accent" />,
    title: "Experimental Arena: AI Cinematics",
    content: "Visit the Experimental Arena to witness the power of generative AI. Select two of your Mechas and watch as the AI creates a unique, short cinematic video of them in combat."
  },
  {
    value: "item-4",
    icon: <CandlestickChart className="text-accent" />,
    title: "The Marketplace: Master the Economy",
    content: "The Marketplace is a live exchange where you can buy and sell minted Mechas. Any minted Mecha you own can be listed for sale. Set your price in VSD Lite and put your creation on the market, or browse listings to find your next champion."
  },
  {
      value: "item-9",
      icon: <Handshake className="text-accent" />,
      title: "Peer-to-Peer (P2P) Trading",
      content: "Want to acquire a Mecha that isn't listed for sale? You can make a direct P2P offer to the owner. Navigate to the 'Trades' page to create a new offer, selecting assets from both your hangar and theirs. The owner will be notified and can accept, reject, or ignore your offer."
  },
  {
    value: "item-7",
    icon: <ShieldCheck className="text-accent" />,
    title: "Minting for Premium Status (NFTs)",
    content: "To gain an edge and enable trading, you can 'mint' your Mechas of Rare or higher tier. This process simulates creating a unique, verifiable digital asset (an NFT). Minting grants a permanent boost to the Mecha's Power and Armor stats and is required to sell a Mecha on the marketplace. Only minted Mechas will be eligible for future trading on real-world marketplaces."
  },
  {
    value: "item-5",
    icon: <Trophy className="text-accent" />,
    title: "Championship & Rankings: Rise to Glory",
    content: "The Championship leaderboard ranks players based on the total 'Market Value' of their entire Mecha collection. Increase your Mechas' value through battle to climb the ranks and become a legend of the HyperForge Protocol."
  },
   {
    value: "item-10",
    icon: <Gift className="text-accent" />,
    title: "Daily Bounty: Your Chance for a Jackpot",
    content: "Once per day, you can spend a small amount of VSD Lite to 'Hunt for a Bounty'. Test your luck for a chance to win a significant VSD Lite prize or even a brand new, randomly generated Mecha for your hangar. It's a daily dose of excitement!"
  },
   {
    value: "item-6",
    icon: <Trash2 className="text-accent" />,
    title: "Asset Management: Scrapping",
    content: "The Scrapping feature allows you to recycle unwanted Mechas. This permanently removes the Mecha from your collection and instantly credits your account with 30% of its current market value in VSD Lite, giving you funds for new forging attempts or marketplace purchases."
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
