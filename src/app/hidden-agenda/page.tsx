
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lightbulb, Brain, TrendingUp, Puzzle, ShieldCheck, Users } from 'lucide-react'; // Removed BookOpen as it's handled by ImagePlaceholder now
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';

export default function HiddenAgendaPage() {
  return (
    <div className="space-y-12">
      <PageTitle
        title="The Vision: Beyond the Game"
        subtitle="Unveiling the Deeper Purpose of MechaSoul: HyperForge Protocol"
        icon={<Lightbulb size={36} />}
      />

      <section className="space-y-8">
        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
              <Puzzle className="text-accent" /> The Pokémon Parallel: Engaging a Generation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              MechaSoul: HyperForge Protocol is, at its heart, a captivating game. You forge Mechas, strategize with Pilots, and engage in thrilling (simulated) battles. But have you ever wondered if there's more beneath the surface?
            </p>
            <p>
              Consider the global phenomenon of games like Pokémon. They've captured the imaginations of millions through addictive mechanics: collection, customization, progression, and strategic combat. These elements create deep engagement and a desire to master complex systems. MechaSoul consciously taps into these very same human drivers. Our Mecha Forge, Pilot Hangar, and the thrill of discovering rare attributes are designed to resonate with that innate desire to collect, nurture, and compete.
            </p>
            <p>
              This isn't an accident. By building upon frameworks that are already beloved and understood, we create an accessible entry point to something much larger. We meet players where their passion already lies.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
              <Brain className="text-accent" /> Integrating Finance & Tech: The New Literacy
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              While you're immersed in designing the perfect Mecha or strategizing your next trade on our (simulated) Trading Terminal, you're also interacting with fundamental concepts from finance and technology. This is the "hidden curriculum" of MechaSoul.
            </p>
            <ul className="list-disc list-inside space-y-2 pl-4">
              <li>
                <strong>AI-Powered Creation:</strong> The Forge utilizes generative AI, giving you hands-on experience with cutting-edge technology that is rapidly shaping our world. You learn to craft prompts and witness AI bring your visions to life.
              </li>
              <li>
                <strong>Market Dynamics:</strong> Our Trading Terminal, though currently using mock data, introduces concepts like order books, price fluctuations, and asset pairs (MECHA/VSD, SOUL/VSD). It’s a sandboxed environment to understand basic economic principles.
              </li>
              <li>
                <strong>Digital Ownership & Scarcity:</strong> The concept of Mecha rarities, unique IDs, and optional NFT minting (for stat boosts and potential future trading) gently introduces ideas of digital scarcity, provenance, and true ownership in the digital realm.
              </li>
              <li>
                <strong>Tokenomics (VSD):</strong> The use of VSD (Virtual System Dollar) as an in-game currency for forging, minting, and trading subtly familiarizes players with the utility of digital tokens within an ecosystem.
              </li>
            </ul>
            <p>
              These are no longer niche subjects; they are becoming essential literacies for navigating the future.
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
              <TrendingUp className="text-accent" /> The Future of Learning: Gamified Education for All
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <div className="grid md:grid-cols-2 gap-6 items-center">
              <div>
                <p>
                  Traditional educational models often struggle to maintain engagement, especially with complex, abstract topics. What if we could leverage the immersive power of games – systems people willingly spend hours mastering – to teach these crucial concepts?
                </p>
                <p className="mt-2">
                  This is the core of MechaSoul's "hidden agenda." We believe that the most effective learning happens when it doesn't feel like learning at all. By embedding financial and technological literacy within an engaging game loop, we aim to make these subjects intuitive, accessible, and even exciting for a broad audience, especially the youth.
                </p>
                <p className="mt-2">
                  Imagine a generation growing up understanding market forces, the potential of AI, and the principles of digital assets, not through dry textbooks, but through the thrill of forging their ultimate Mecha and mastering an in-game economy. This is education disguised as play, fostering skills for a rapidly evolving world.
                </p>
              </div>
              <ImagePlaceholder iconType="book-open" dataAiHint="education tech" aspectRatio="aspect-video" className="rounded-lg shadow-md" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
              <ShieldCheck className="text-accent" /> VSD Tokens: Fueling a Decentralized & Transparent Future
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              The VSD token is more than just points or in-game gold. It's envisioned as the lifeblood of the MechaSoul ecosystem, built on principles that resonate with the future of digital interaction:
            </p>
            <ul className="list-disc list-inside space-y-2 pl-4">
              <li>
                <strong>Decentralization (Conceptual):</strong> While our current game is centralized, the philosophy behind VSD draws from decentralized systems. The idea is to foster a community-driven economy where value can be created and exchanged with greater autonomy.
              </li>
              <li>
                <strong>Transparency:</strong> Inspired by blockchain, interactions involving VSD (like forging costs or simulated trades) aim for clarity. This builds trust and helps users understand the economic flows within the game.
              </li>
              <li>
                <strong>Making a Real Difference (Aspirational):</strong> A healthy, transparent in-game economy, powered by a token like VSD, has the potential to grow beyond the game itself. Imagine a future where VSD could fund community projects, reward creative contributions, or even bridge into real-world value, empowering its users to make a tangible impact.
              </li>
            </ul>
            <p>
              By participating in the VSD economy, players are not just playing a game; they are engaging with a model for a more transparent, participatory, and potentially impactful digital future.
            </p>
          </CardContent>
        </Card>

        <div className="text-center py-8">
          <h2 className="font-headline text-3xl font-semibold mb-4 text-primary">Join the Movement</h2>
          <p className="text-lg text-muted-foreground mb-6 max-w-3xl mx-auto">
            The "Hidden Agenda" isn't about subversion; it's about a visionary path. MechaSoul: HyperForge Protocol aims to be a pioneer, demonstrating how entertainment, education, and next-generation economic models can converge to empower individuals and shape a brighter future for our youth and society.
          </p>
          <Users size={40} className="text-primary inline-block" />
        </div>
      </section>
    </div>
  );
}
