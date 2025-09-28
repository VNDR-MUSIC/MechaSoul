
"use client";

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Dices, AlertTriangle, Sparkles } from 'lucide-react';
import { generateMechaDesign } from '@/lib/actions';
import { logRevenueEvent } from '@/lib/revenue-actions';
import type { GenerateMechaBotInput, GenerateMechaBotOutput as FlowOutput, Mecha } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const RANDOM_FORGE_COST = 3; // VSD Lite

interface RandomForgeSectionProps {
  onMechaGenerated: (mecha: Mecha) => void;
}

const randomPromptThemes = [
  // --- Standard & GITS Inspired ---
  "A nimble scout Mecha, built for speed and reconnaissance, GITS anime style.",
  "A heavily armored siege Mecha, designed to break enemy lines, GITS anime style.",
  "An elegant sniper Mecha, with advanced optics and energy camouflage, GITS anime style.",
  "A versatile all-rounder Mecha, balanced for various combat scenarios, GITS anime style.",
  "A mysterious, alien-tech inspired Mecha with bio-luminescent parts, GITS anime style.",
  "A bulky, industrial Mecha repurposed for combat, with exposed wiring and hydraulic parts.",
  "A heavily battle-worn veteran Mecha, covered in dents and scorch marks, with mismatched replacement parts.",
  "A Mecha with a polished chrome finish and 'Trident Corp' sponsor decals, looking like a showroom model.",
  "A stealth-focused Mecha with a matte black carbon fiber finish and active camouflage panels.",
  "A close-quarters brawler with integrated plasma knives on its forearms and reinforced knuckles.",
  "A tactical command unit with an advanced sensor suite and communication arrays.",
  "A sleek, corporate security Mecha with non-lethal suppression weapons.",
  "A GITS-style Mecha with spider-like legs, capable of climbing vertical surfaces.",
  "A police-issue Mecha, with riot shield and shock baton, in blue and white livery.",
  "A Mecha designed for zero-gravity combat, with numerous thrusters and grappling hooks.",
  
  // --- Animalistic & Mythical Forms ---
  "A quadrupedal, wolf-like Mecha designed for pack hunting and rapid assaults.",
  "An insectoid Mecha with multiple limbs and a chitinous exoskeleton, specializing in ambush tactics.",
  "An avian Mecha with sleek wings and energy talons, excelling in aerial dogfights.",
  "A serpentine Mecha that moves with unnerving grace, armed with a paralytic energy whip.",
  "A massive, gorilla-like brawler with powerful arms for crushing and throwing.",
  "A crustacean-inspired Mecha with a hardened shell and powerful pincer claws.",
  "A rhino-like Mecha, built for charging and breaking through fortifications.",
  "A graceful, equine (horse-like) Mecha with powerful legs for incredible bursts of speed.",
  "A bull-themed Mecha with massive horns that can be superheated for ramming attacks.",
  "A scorpion-like Mecha with a railgun mounted on its tail.",
  "A bat-like Mecha that uses sonic screeches to disorient opponents before striking from above.",
  "A mythical griffin-inspired Mecha with the body of a lion and the head and wings of an eagle.",
  "A dragon-themed Mecha with metallic scales and a plasma breath weapon.",
  "A kraken-inspired aquatic Mecha with multiple grappling tentacles.",
  "A centaur-like Mecha, combining a humanoid torso with a four-legged, powerful base.",
  
  // --- Vehicular & Abstract Forms ---
  "A vehicular Mecha with tank treads for all-terrain dominance and a powerful main cannon.",
  "A floating Mecha composed of crystalline structures held together by an energy field, firing focused light beams.",
  "A Mecha that looks like a deep-sea submersible, with heavy-pressure armor and torpedo launchers.",
  "A Mecha that shifts and morphs, made of a semi-liquid smart metal.",
  "A hover-tank Mecha, floating just above the ground, armed with 360-degree turrets.",
  "A single-wheeled 'monowheel' Mecha, incredibly fast and agile but unstable.",
  "A tripod walker Mecha, tall and imposing, with an underslung energy cannon.",
  "A Mecha that is a swarm of nanite drones, forming different shapes to attack and defend.",
  "A stationary turret Mecha that deploys from a compact form, bristling with weapons.",
  "A Mecha that looks like a futuristic F1 race car that can transform into a humanoid combat mode.",
  "A Mecha designed like a mobile artillery platform on powerful hydraulic legs.",
  "A spherical Mecha that rolls at high speeds and opens panels to reveal weapons.",
  
  // --- Unique & Creative Weapon Systems ---
  "A Mecha armed with a seismic hammer that sends shockwaves through the ground.",
  "A support-class Mecha that deploys a swarm of repair and offensive drones.",
  "A Mecha that wields a massive hard-light energy shield which can be thrown like a discus.",
  "A Mecha with shoulder-mounted pods that launch gravity grenades, creating miniature black holes.",
  "A melee Mecha with super-heated whips that can melt through armor.",
  "A sonic-weapon Mecha that uses focused sound waves to shatter and disorient.",
  "A cryo-Mecha that fires beams of absolute-zero energy, freezing and shattering targets.",
  "A Mecha that uses an offensive tractor beam to grab and throw opponents or environmental objects.",
  "A minelayer Mecha that deploys a variety of sticky, proximity, and EMP mines.",
  "A Mecha that generates hard-light clones of itself to confuse the enemy.",
  "A pyromaniac Mecha with dual flamethrowers and heat-resistant armor.",
  "A hacker Mecha that doesn't attack directly, but disables enemy systems with viral code.",
  
  // --- Unconventional Aesthetics & Themes ---
  "An ornate, royal-looking Mecha with gold filigree and a regal bearing.",
  "A salvaged 'junk-punk' Mecha, cobbled together from scrap parts but surprisingly effective.",
  "A skeletal, ghost-like Mecha that flickers in and out of visibility.",
  "A nature-themed Mecha overgrown with cybernetic vines and moss.",
  "A Mecha designed to look like a piece of abstract sculpture, with confusing and unpredictable movements.",
  "A Kabuki-themed Mecha with a stylized mask-like face and dramatic, flowing armor plates.",
  "A 'magical girl' themed Mecha, brightly colored with hearts and stars, but armed with devastatingly powerful weapons.",
  "A cyberpunk samurai Mecha with a high-frequency katana and a stealth cloak.",
  "A bio-mechanical Mecha, with exposed muscle fibers woven with wires and steel.",
  "A Mecha constructed from salvaged Oni-tech, glowing with a dangerous, unstable red energy.",
  "A Mecha with a 'Digital Camo' pattern that shifts and glitches across its surface.",
  "A Mecha designed for a pop-star pilot, covered in holographic projectors and speakers.",
  "An ancient, stone-golem like Mecha, seemingly awakened after centuries of slumber.",
];

const RECENTLY_FORGED_MECHAS_KEY = 'recentlyForgedMechas';
const LAST_FORGED_MECHA_KEY = 'lastForgedMecha';
const MAX_RECENT_FORGED_LOG = 7;

const getInitialMarketValueByRarity = (rarity: Mecha['rarity']): number => {
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 250;
    default: return 50;
  }
};

const determineRarityFromAI = (description: string, designPhilosophy: string): Mecha['rarity'] => {
    const descLower = description.toLowerCase();
    const philosophyLower = designPhilosophy.toLowerCase();
    if (descLower.includes("oni") || philosophyLower.includes("oni")) return 'Oni';
    if (descLower.includes("prototype") || descLower.includes("experimental") || philosophyLower.includes("unstable power") || descLower.includes("mythic")) return 'Mythic';
    if (descLower.includes("legendary") || descLower.includes("ancient tech") || philosophyLower.includes("unparalleled")) return 'Legendary';
    if (descLower.includes("advanced alloy") || descLower.includes("elite unit") || philosophyLower.includes("superior design") || descLower.includes("epic")) return 'Epic';
    if (descLower.includes("reinforced plating") || descLower.includes("veteran") || philosophyLower.includes("reliable") || descLower.includes("rare")) return 'Rare';
    return 'Common';
};

const assignCoreClassFromAI = (description: string): string => {
    const descLower = description.toLowerCase();
    if (descLower.includes("heavy armor") || descLower.includes("tank") || descLower.includes("fortress")) return 'Juggernaut';
    if (descLower.includes("fast") || descLower.includes("agile") || descLower.includes("scout")) return 'Scout';
    if (descLower.includes("energy blade") || descLower.includes("swift strikes") || descLower.includes("close combat")) return 'Aetherblade';
    if (descLower.includes("long range") || descLower.includes("sniper") || descLower.includes("precision rifle")) return 'Sniper';
    if (descLower.includes("stealth") || descLower.includes("cloak") || descLower.includes("infiltrator")) return 'Infiltrator';
    if (descLower.includes("artillery") || descLower.includes("bombardment") || descLower.includes("missiles")) return 'Artillery';
    if (descLower.includes("support") || descLower.includes("repair") || descLower.includes("shielding allies")) return 'Support';
    return 'Versatile Frame';
};


export function RandomForgeSection({ onMechaGenerated }: RandomForgeSectionProps) {
  const [isForging, startForgingTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user, vsdLiteBalance, spendVsdLite } = useAuth();

  const handleRandomForge = () => {
    setError(null);
    if (!user) {
      toast({ variant: "destructive", title: "Authentication Required", description: "Please sign in to forge a Mecha." });
      setError("Authentication Required. Please sign in.");
      return;
    }

    if (vsdLiteBalance < RANDOM_FORGE_COST) {
      toast({ variant: "destructive", title: "Insufficient VSD Lite", description: `You need ${RANDOM_FORGE_COST} VSD Lite for Random Generation. Your balance: ${vsdLiteBalance}.` });
      setError(`Insufficient VSD Lite. Required: ${RANDOM_FORGE_COST}, Available: ${vsdLiteBalance}.`);
      return;
    }

    startForgingTransition(async () => {
      try {
        const spent = await spendVsdLite(RANDOM_FORGE_COST);
        if (!spent) {
          setError("Failed to process VSD Lite transaction.");
          return;
        }

        const randomTheme = randomPromptThemes[Math.floor(Math.random() * randomPromptThemes.length)];
        const input: GenerateMechaBotInput = {
          designPrompt: `Generate a random Mecha based on the theme: "${randomTheme}". Surprise me with its specific features and name.`
        };

        const result: FlowOutput = await generateMechaDesign(input);

        const mechaId = `mecha-${uuidv4()}`;
        const rarity = determineRarityFromAI(result.description, result.designPhilosophy);
        const coreClass = assignCoreClassFromAI(result.description);

        const newMechaData: Omit<Mecha, 'createdAt' | 'updatedAt'> = {
          id: mechaId,
          name: result.botName,
          coreClass: coreClass,
          rarity: rarity,
          description: result.description,
          backstory: result.backstory,
          designPhilosophy: result.designPhilosophy,
          imageUrl: result.botImage,
          actionVideoUrl: result.actionVideoUrl,
          qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaId}`,
          stats: {
            power: 40 + Math.floor(Math.random() * 21),
            armor: 40 + Math.floor(Math.random() * 21),
            speed: 40 + Math.floor(Math.random() * 21),
            syncRate: 40 + Math.floor(Math.random() * 21),
            luck: 30 + Math.floor(Math.random() * 41),
          },
          marketValue: getInitialMarketValueByRarity(rarity),
          battleHistory: [],
          userId: user.uid,
          pilotIds: [],
          pilots: [],
          forgeMethod: 'random',
        };

        const mechaToSave = {
          ...newMechaData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, mechaId);
        await setDoc(mechaDocRef, mechaToSave);
        
        await logRevenueEvent({
            userId: user.uid,
            eventType: 'random_forge',
            amount: RANDOM_FORGE_COST,
            details: `Mecha: ${newMechaData.name} (${newMechaData.id})`,
        });

        localStorage.setItem(LAST_FORGED_MECHA_KEY, JSON.stringify(newMechaData));
        let recentlyForged: Mecha[] = [];
        const storedRecentlyRaw = localStorage.getItem(RECENTLY_FORGED_MECHAS_KEY);
        if (storedRecentlyRaw) {
          try { recentlyForged = JSON.parse(storedRecentlyRaw); } catch (e) { /*ignore*/ }
        }
        recentlyForged.unshift(newMechaData as Mecha);
        localStorage.setItem(RECENTLY_FORGED_MECHAS_KEY, JSON.stringify(recentlyForged.slice(0, MAX_RECENT_FORGED_LOG)));
        
        onMechaGenerated(newMechaData as Mecha);
        toast({
          title: "Random Mecha Forged & Saved to Cloud!",
          description: `${newMechaData.name} (${newMechaData.rarity} ${newMechaData.coreClass}) has come online. ${RANDOM_FORGE_COST} VSD Lite spent.`,
        });
      } catch (err) {
        const errorMessage = (err instanceof Error) ? err.message : "An unknown error occurred during random forge.";
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "Random Forge Failed",
          description: errorMessage,
        });
      }
    });
  };

  return (
    <Card className="bg-card/80 backdrop-blur-sm shadow-lg hover:shadow-accent/20 transition-shadow duration-300">
      <CardHeader className="pb-4">
        <CardTitle className="font-headline text-2xl flex items-center">
          <Dices className="mr-3 h-7 w-7 text-accent" />
          Random Generation
        </CardTitle>
        <CardDescription>
          Let the AI surprise you with a unique Mecha design. Cost: 
          <span className="font-bold text-accent text-lg ml-1 flex items-center gap-1">
            {RANDOM_FORGE_COST}
            <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={20} height={20} className="h-5 w-5 rounded-full" data-ai-hint="token currency"/>
            VSD Lite
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 text-center">
        <div className="w-32 h-32 mx-auto rounded-full bg-accent/10 flex items-center justify-center border-4 border-accent/30 shadow-inner">
          <Sparkles className="h-16 w-16 text-accent opacity-70" />
        </div>
        <p className="text-muted-foreground text-sm">
          The HyperForge AI will construct a Mecha with random attributes, appearance, and backstory.
        </p>

        {error && (
          <div className="flex items-center gap-2 text-sm text-destructive p-3 bg-destructive/10 rounded-md">
            <AlertTriangle className="h-5 w-5" />
            <p>{error}</p>
          </div>
        )}
        {!user && (
            <div className="flex items-center gap-2 text-sm text-orange-500 p-3 bg-orange-500/10 rounded-md border border-orange-500/30">
              <AlertTriangle className="h-5 w-5" />
              <p>Please sign in to use Random Generation.</p>
            </div>
          )}

        <Button
          onClick={handleRandomForge}
          size="lg"
          className="w-full text-lg py-7 bg-gradient-to-r from-accent via-purple-600 to-pink-600 text-white shadow-lg hover:shadow-xl hover:from-accent/90 hover:via-purple-600/90 hover:to-pink-600/90 transform hover:scale-105 transition-all duration-300"
          disabled={isForging || !user}
        >
          {isForging ? (
            <Loader2 className="mr-2 h-6 w-6 animate-spin" />
          ) : (
            <Dices className="mr-2 h-6 w-6" />
          )}
          Forge for {RANDOM_FORGE_COST}
          <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={24} height={24} className="ml-2 h-6 w-6 rounded-full" data-ai-hint="token currency" />
        </Button>
      </CardContent>
    </Card>
  );
}

    