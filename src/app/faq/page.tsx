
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
    answer: "MechaSoul: HyperForge Protocol is an immersive game experience centered around creating, customizing, battling, and trading unique Mecha Soul Bots. It leverages AI for Mecha design and offers optional NFT minting for true digital ownership, all set within a futuristic, GITS-inspired cyberpunk universe."
  },
  {
    question: "How do I get a Mecha?",
    answer: "You can acquire Mechas through the Mecha Forge. There are two primary methods: 1) Random Generation, where you spend a small amount of VSD tokens to receive a Mecha with randomly generated traits, stats, and appearance. 2) Custom Forge, where you provide a detailed text prompt to an AI, which then designs a unique Mecha based on your description for a higher VSD cost."
  },
  {
    question: "What are VSD Tokens?",
    answer: (
      <span>
        VSD (Virtual System Dollar) tokens are the primary in-game currency in MechaSoul. They are used for various actions such as forging new Mechas (both random and custom), minting Mechas as NFTs, and potentially for other future transactions within the game's economy. You can see the VSD token icon <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="inline-block h-4 w-4 relative -top-px mx-0.5" data-ai-hint="token currency" /> next to costs.
      </span>
    )
  },
  {
    question: "What is NFT Minting and why would I do it?",
    answer: "NFT Minting is the process of converting your in-game Mecha into a unique digital asset (Non-Fungible Token) on a blockchain. Doing so provides several benefits: 1) True Ownership: The NFT is verifiably yours. 2) Trading: Minted Mechas can potentially be traded on external NFT marketplaces. 3) Stat Boost: Minting your Mecha grants it a permanent slight increase in its Power and Armor stats, making it more formidable in battles."
  },
  {
    question: "How does the Championship system work?",
    answer: "The Championship system allows players to compete and climb a global leaderboard. By participating in ranked battles (a conceptual feature for now), players earn Championship Points. These points determine their rank across various tiers, from Bronze up to the prestigious Oni Class. The ultimate goal is to be crowned the Forge Champion, a title awarded periodically to the top player, along with exclusive rewards."
  },
  {
    question: "Can I trade my Mechas or other in-game assets?",
    answer: "Yes. Mechas that have been minted as NFTs can potentially be traded on compatible third-party NFT marketplaces, as they are blockchain assets. Additionally, our in-game Trading Terminal (Order Page) provides a simulated environment where you can practice trading in-game tokens like 'MECHA' and 'SOUL' (conceptual game resources) against the VSD stable currency. This lays the groundwork for a more extensive player-driven economy in the future."
  },
  {
    question: "What is the 'Ghost in the Shell' (GITS) style you mention?",
    answer: "The 'Ghost in the Shell' (GITS) style refers to a distinct visual and thematic aesthetic inspired by the popular and influential Japanese cyberpunk anime and manga series. This style is characterized by highly detailed and often complex mechanical designs, advanced technology, mature themes exploring consciousness and identity, and a gritty, futuristic urban atmosphere. Our Mecha designs, especially those generated via AI, aim to evoke this sophisticated and iconic look."
  },
  {
    question: "How are Mecha rarities determined for Random Generation?",
    answer: "When you use Random Generation in the Mecha Forge, the rarity of the summoned Mecha (Common, Rare, Epic, Legendary, Mythic, Oni) is determined by a weighted probability system. This means 'Common' Mechas are the most frequent, while 'Oni' class Mechas are exceptionally rare. This system is designed to create genuine scarcity and make obtaining higher-tier Mechas a more significant achievement."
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

