import { useEffect, useState } from "react";
import { getDepartments } from "../services/inventory-api";
import { getPrivateInventory } from "../services/private-inventory-api";

export default function useInventory() {
  const [result, setResult] = useState({ products: [], departments: [], error: "", loading: true });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getPrivateInventory(controller.signal), getDepartments(controller.signal)])
      .then(([products, departments]) => {
        if (!controller.signal.aborted) setResult({ products, departments, error: "", loading: false });
      })
      .catch(error => {
        if (!controller.signal.aborted) setResult({ products: [], departments: [], error: error instanceof Error ? error.message : "Request failed.", loading: false });
      });
    return () => controller.abort();
  }, [revision]);

  const refresh = () => {
    setResult(previous => ({ ...previous, error: "", loading: true }));
    setRevision(previous => previous + 1);
  };
  return { ...result, refresh };
}
