export interface ExternalCredit {
  readonly name: string;
  readonly url: string;
}

export const CREDITS = {
  tanyaChallice: {
    name: "Tanya Challice",
    url: "http://tanyachallice.com.au/",
  },
  cassieSullivan: {
    name: "Cassie Sullivan",
    url: "http://www.cassiesullivanweddings.com/",
  },
  silverBeanEvents: {
    name: "Silver Bean Events Tasmania",
    url: "https://silverbeaneventstas.com.au/",
  },
  saltersHire: {
    name: "Salters Hire",
    url: "https://salters.com.au/",
  },
} as const satisfies Record<string, ExternalCredit>;
