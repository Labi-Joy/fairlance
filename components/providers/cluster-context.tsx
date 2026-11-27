"use client";

import { createContext, useContext } from "react";
import { DEFAULT_CLUSTER, type Cluster } from "@/lib/solana/cluster";

type Ctx = { cluster: Cluster; setCluster: (c: Cluster) => void };

export const ClusterContext = createContext<Ctx>({
  cluster: DEFAULT_CLUSTER,
  setCluster: () => {},
});

export function useCluster() {
  return useContext(ClusterContext);
}
