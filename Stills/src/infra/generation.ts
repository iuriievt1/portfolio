import type { GenerationProvider } from "@/domain/generation";

import { SimulatedProvider } from "./simulated-provider";

export const generation: GenerationProvider = new SimulatedProvider();
