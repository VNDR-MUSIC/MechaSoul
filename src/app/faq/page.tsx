
import { PageTitle } from '@/components/game/PageTitle';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle, Gift, Download } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const faqItems = [
  {
    question: "What is MechaSoul: HyperForge Protocol?",
    answer: "MechaSoul: HyperForge Protocol is an immersive game experience centered around creating, customizing, battling, and trading unique Mecha Soul Bots. It leverages AI for Mecha design and demonstrates the power of digital ownership through a fully-featured in-game economy, all set within a futuristic, GITS-inspired cyberpunk universe."
  },
  {
    question: "How do I get a Mecha or Pilot?",
    answer: "You can acquire both Mechas and Pilots through the Forge. There are two primary methods: 1) Random Generation/Recruitment, where you spend a small amount of VSD Lite to receive an asset with randomly generated traits based on weighted probabilities. 2) Custom Design, where you provide a detailed text prompt to an AI, which then designs a unique Mecha or Pilot based on your description for a higher cost."
  },
  {
    question: "What is the new multi-pilot system?",
    answer: (
      <span>
        Mechas can now be assigned multiple pilots to stack their stat boosts, adding a new layer of strategy.
        <ul className="list-disc list-inside space-y-2 mt-2 pl-2">
          <li><strong className="text-foreground">Standard Mechas</strong> (randomly generated) can be assigned up to <strong className="text-accent">2 pilots</strong>.</li>
          <li><strong className="text-foreground">Custom-Forged Mechas</strong> (created with a specific prompt) are elite units and can be assigned up to <strong className="text-primary">3 pilots</strong>, giving them a significant advantage.</li>
        </ul>
      </span>
    )
  },
  {
    question: "What's the difference between VSD and VSD Lite?",
    answer: (
        <span>
            This is a key part of the game's educational design!
            <ul className="list-disc list-inside space-y-2 mt-2 pl-2">
                <li><strong className="text-foreground">VSD Lite</strong> is the <strong className="text-accent">in-game, simulated currency</strong>. You earn it, spend it, and trade with it for all activities inside MechaSoul. It has no real-world value and exists safely within our game's ecosystem. Think of it as your training ground for digital economies.</li>
                <li><strong className="text-foreground">VSD (Virtual System Dollar)</strong> is the <strong className="text-primary">official, real-world ERC-20 token</strong> of the IMG/VSD Network. While VSD Lite helps you learn the concepts, VSD is a real cryptocurrency that can be traded on public exchanges. Our roadmap includes future integration with the real VSD token.</li>
            </ul>
        </span>
    )
  },
  {
    question: "What is 'Minting' and why would I do it?",
    answer: "Minting is the process of paying a small VSD Lite fee to upgrade your Mecha of 'Rare' or higher tier, simulating its creation as a unique digital asset (like an NFT). Both minted ('NFT') and standard ('unminted') Mechas can exist, but only minted Mechas can be sold on the marketplace. Minting also provides a permanent boost to the Mecha's Power and Armor stats and signals its premium value."
  },
  {
    question: "How does the Championship system work?",
    answer: "The Championship leaderboard ranks players based on the total 'Market Value' of all the Mechas they own. You increase a Mecha's market value by winning battles in the Battle Hub—victories give the biggest boost. However, be warned: losses will decrease its value, so every battle has stakes!"
  },
    {
    question: "How can I download an image of my Mecha or Pilot?",
    answer: (
      <span>
        You can download a high-resolution image of any Mecha or Pilot you own. On the asset's card in your Hangar or Roster, hover over it and click the small <Download size={16} className="inline-block" /> icon that appears in the corner. This will open a modal to confirm the download for a small fee of VSD Lite, which supports the platform.
      </span>
    )
  },
  {
    question: "How do I trade my Mechas?",
    answer: (
        <span>
            There are two primary ways to trade:
             <ul className="list-disc list-inside space-y-2 mt-2 pl-2">
                <li><strong className="text-foreground">Public Marketplace:</strong> You can list any of your MINTED Mechas for sale on the marketplace for a price you set. Go to the Mecha's detail page and select 'Sell on Marketplace'.</li>
                <li><strong className="text-foreground">Peer-to-Peer (P2P) Offers:</strong> For any Mecha that is NOT currently listed on the marketplace, you can make a direct offer to its owner. Navigate to the <Link href="/trades" className="hover:text-primary underline">'Trades'</Link> page to create a new, complex offer or simply click the 'Make an Offer' button on a Mecha's public details page for a simple VSD-for-Mecha trade.</li>
            </ul>
        </span>
    )
  },
   {
    question: "What is the Daily Bounty?",
    answer: (
      <span>
        The Daily Bounty is a feature that rewards regular play. Once every 24 hours, you can spend a small amount of VSD Lite to "Hunt for a Bounty." This gives you a chance to win a variety of prizes, including a large sum of VSD Lite or even a brand new, randomly generated Mecha if you're lucky! You can access it from the main menu button in the header.
      </span>
    )
  },
  {
    question: "What is the Experimental Arena?",
    answer: (
      <span>
        The <Link href="/arena" className="hover:text-primary underline">Experimental Arena</Link> is a special page where you can test out our cutting-edge AI video generation features. Select two of your Mechas and our AI will generate a unique, short battle animation of them fighting. It's a proof-of-concept for the future of dynamic content in MechaSoul.
      </span>
    )
  },
  {
    question: "What is the 'Ghost in the Shell' (GITS) style you mention?",
    answer: "The 'Ghost in the Shell' (GITS) style refers to a distinct visual and thematic aesthetic inspired by the popular and influential Japanese cyberpunk anime and manga series. This style is characterized by highly detailed and often complex mechanical designs, advanced technology, mature themes exploring consciousness and identity, and a gritty, futuristic urban atmosphere. Our Mecha designs, especially those generated via AI, aim to evoke this sophisticated and iconic look."
  },
  {
    question: "What is Mecha 'scrapping'?",
    answer: "Scrapping is a way to manage your hangar and recover some of your investment. If you have a Mecha you no longer want, you can choose to 'scrap' it from its details page. This permanently removes the Mecha from your collection and instantly credits your account with 30% of its current market value in VSD Lite. It's a useful way to get VSD Lite for a new forge attempt or a marketplace purchase."
  }
];

export default function FAQPage() {
  return (
    <div className="space-y-8">
      <PageTitle
        title="Frequently Asked Questions"
        subtitle="Find answers to common questions about MechaSoul: HyperForge Protocol."
        icon={<HelpCircle size={36} />}
      />
      <Accordion type="single" collapsible className="w-full space-y-4">
        {faqItems.map((item, index) => (
          <AccordionItem key={index} value={`item-${index}`} className="bg-card/70 backdrop-blur-md rounded-lg px-6 border border-border/50">
            <AccordionTrigger className="text-lg font-semibold text-left hover:no-underline text-foreground">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="text-base text-muted-foreground pt-2">
              {typeof item.answer === 'string' ? <p>{item.answer}</p> : item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
