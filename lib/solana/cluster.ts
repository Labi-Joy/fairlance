export type Cluster = "devnet" | "mainnet-beta";

export const CLUSTERS: Record<Cluster, { label: string; endpoint: string; explorer: string }> = {
  devnet: {
    label: "Devnet",
    endpoint: "https://api.devnet.solana.com",
    explorer: "https://explorer.solana.com",
  },
  "mainnet-beta": {
    label: "Mainnet",
    endpoint: "https://api.mainnet-beta.solana.com",
    explorer: "https://explorer.solana.com",
  },
};

export const DEFAULT_CLUSTER: Cluster =
  (process.env.NEXT_PUBLIC_SOLANA_CLUSTER as Cluster) || "devnet";

export function explorerUrl(cluster: Cluster, kind: "tx" | "address", id: string) {
  const base = CLUSTERS[cluster].explorer;
  const path = kind === "tx" ? "tx" : "address";
  const qs = cluster === "mainnet-beta" ? "" : `?cluster=${cluster}`;
  return `${base}/${path}/${id}${qs}`;
}
