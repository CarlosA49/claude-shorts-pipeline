import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { GolfShort, GOLF_FRAMES } from "./videos/golf/Golf";
import { PocRoblox, POC_SECONDS } from "./videos/pocroblox/PocRoblox";
import { RatBounty, RAT_FRAMES } from "./videos/ratbounty/RatBounty";
import { LeadClean, LEAD_FRAMES } from "./videos/lead/LeadClean";
import { EmuWar, EMUWAR_FRAMES } from "./videos/emus/EmuWar";
import { Glider, GLIDER_FRAMES } from "./videos/glider/Glider";
import { TrackB, TRACKB_FRAMES } from "./videos/trackb/TrackB";
import { FormaEval, FORMA_EVAL_SECONDS } from "./videos/formaeval/FormaEval";
import { PumpHandle, PUMP_FRAMES } from "./videos/pump/PumpHandle";
import { Molasses, MOLASSES_FRAMES } from "./videos/molasses/Molasses";

// New shorts: copy src/videos/bridge to src/videos/<name> and register a composition next to BridgeShort.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GolfShort" component={GolfShort} durationInFrames={GOLF_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PocRoblox30" component={PocRoblox} durationInFrames={Math.round(POC_SECONDS * 30)} fps={30} width={1080} height={1920} />
    <Composition id="PocRoblox60" component={PocRoblox} durationInFrames={Math.round(POC_SECONDS * 60)} fps={60} width={1080} height={1920} />
    <Composition id="RatBounty" component={RatBounty} durationInFrames={RAT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LeadClean" component={LeadClean} durationInFrames={LEAD_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Glider" component={Glider} durationInFrames={GLIDER_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="EmuWar" component={EmuWar} durationInFrames={EMUWAR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TrackB30" component={TrackB} durationInFrames={TRACKB_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TrackB60" component={TrackB} durationInFrames={TRACKB_FRAMES * 2} fps={60} width={1080} height={1920} />
    <Composition id="FormaEval" component={FormaEval} durationInFrames={FORMA_EVAL_SECONDS * 30} fps={30} width={1080} height={1920} />
    <Composition id="PumpHandle" component={PumpHandle} durationInFrames={PUMP_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MolassesFlood" component={Molasses} durationInFrames={MOLASSES_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
