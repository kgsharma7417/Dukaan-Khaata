import { useState } from "react";
import GirviLedger from "./GirviLedger.jsx";
import WapasPage from "./WapasPage.jsx";

export default function AppRouter() {
  const [page, setPage] = useState("ledger"); // ledger | wapas

  const [customers, setCustomers] = useState([]);

  return page === "wapas" ? (
    <WapasPage customers={customers} onBack={() => setPage("ledger")} />
  ) : (
    <GirviLedger
      onWapasCustomersReady={(data) => setCustomers(data)}
      onGoWapas={() => setPage("wapas")}
    />
  );
}
