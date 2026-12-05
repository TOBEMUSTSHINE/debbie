import type { PortfolioPayload } from "../shared/types";
import { Hero } from "../features/home/Hero";
import { ProofStrip } from "../features/home/ProofStrip";
import { SelectedWork } from "../features/home/SelectedWork";
import { Capabilities } from "../features/home/Capabilities";
import { LeadershipTeaser } from "../features/home/LeadershipTeaser";
import { Faq } from "../features/home/Faq";
import { ClosingCta } from "../features/home/ClosingCta";

export function HomePage({ data }: { data: PortfolioPayload }) {
  return (
    <>
      <Hero
        settings={data.settings}
        proofPoints={data.proofPoints}
        projects={data.projects}
      />
      <ProofStrip points={data.proofPoints} />
      <SelectedWork projects={data.projects} />
      <Capabilities items={data.capabilities} />
      <LeadershipTeaser items={data.leadership} />
      <Faq />
      <ClosingCta settings={data.settings} />
    </>
  );
}
