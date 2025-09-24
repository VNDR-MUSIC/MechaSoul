
import { PageTitle } from '@/components/game/PageTitle';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from 'lucide-react';
import Image from 'next/image';

const faqItems = [
  {
    question: "What is MechaSoul: HyperForge Protocol?",
    answer: "MechaSoul: HyperForge Protocol is an immersive game experience centered around creating, customizing, battling, and trading unique Mecha Soul Bots. It leverages AI for Mecha design and demonstrates the power of digital ownership through a fully-featured in-game economy, all set within a futuristic, GITS-inspired cyberpunk universe."
  },
  {
    question: "How do I get a Mecha or Pilot?",
    answer: "You can acquire both Mechas and Pilots through the Forge. There are two primary methods: 1) Random Generation/Recruitment, where you spend a small amount of VSD Lite to receive an asset with randomly generated traits. 2) Custom Design, where you provide a detailed text prompt to an AI, which then designs a unique Mecha or Pilot based on your description for a higher cost."
  },
  {
    question: "What are VSD Tokens?",
    answer: (
      <span>
        VSD (Virtual System Dollar) Lite tokens are the primary in-game currency in MechaSoul. They are used for all economic actions such as forging Mechas, recruiting Pilots, minting Mechas, and buying/selling on the marketplace. You can see the VSD token icon <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={48} height={48} className="inline-block h-6 w-6 relative -top-px mx-0.5" data-ai-hint="token currency" /> next to costs. You start with a balance and can earn more through the game or via the 'Get VSD Lite' option in the main menu.
      </span>
    )
  },
  {
    question: "What is 'Minting' and why would I do it?",
    answer: "Minting is the process of paying a small VSD Lite fee to upgrade your Mecha, simulating its creation as a unique digital asset (like an NFT). While any Mecha can be traded on the in-game Marketplace, minting provides several key benefits: 1) Stat Boost: Minting your Mecha grants it a permanent increase in its Power and Armor stats, making it more formidable in battle. 2) Premium Status: Minted Mechas are visually marked as premium 'NFT' assets on the marketplace, signaling their enhanced value and rarity. 3) Scarcity: Common-tier mechas cannot be minted, making minted mechas inherently more valuable."
  },
  {
    question: "How does the Championship system work?",
    answer: "The Championship leaderboard ranks players based on the total 'Market Value' of all the Mechas they own. You increase a Mecha's market value by participating in battles in the Battle Hub—victories give the biggest boost, but even losses grant some value. The goal is to build a valuable collection to climb the ranks and become the Forge Champion."
  },
  {
    question: "How do I trade my Mechas?",
    answer: "You can list any Mecha you own for sale. Go to that Mecha's detail page (from 'My Mechas') and choose to 'Sell on Marketplace'. Set your price in VSD Lite, and other players will be able to purchase it. You can also browse the Marketplace to buy powerful Mechas from other users to add to your own collection."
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
