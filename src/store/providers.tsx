"use client";

import { useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./store";
import { CloudProvider } from "@/components/cloud-provider";

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(makeStore);

  const [serverState] = useState(() => store.getState());
  return <Provider store={store} serverState={serverState}><CloudProvider>{children}</CloudProvider></Provider>;
}
