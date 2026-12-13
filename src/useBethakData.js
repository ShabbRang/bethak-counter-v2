import { useCallback, useEffect, useState } from "react";
import {
  getDatabase,
  onValue,
  ref,
  runTransaction,
  set,
} from "firebase/database";
import { initializeApp } from "firebase/app";

const databaseUrl =
  process.env.REACT_APP_FIREBASE_DATABASE_URL ||
  "https://fir-15f51-default-rtdb.asia-southeast1.firebasedatabase.app";

const app = initializeApp({ databaseURL: databaseUrl });
const database = getDatabase(app);
const dataRef = ref(database, "bethak");

const initialData = {
  total: 0,
  amount: 0,
  deduct: 0,
  groups: [],
  currentGroup: "",
  familyTotal: 0,
  familyRemaining: 0,
  familyDeduct: 0,
  showFamily: false,
  section: "none",
};

function normalizeData(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return initialData;
  }

  return {
    ...initialData,
    ...value,
    groups: Array.isArray(value.groups) ? value.groups : [],
  };
}

export default function useBethakData({ migrateLegacyData = false } = {}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    return onValue(
      dataRef,
      (snapshot) => {
        const snapshotData = snapshot.val();
        if (snapshotData === null && migrateLegacyData) {
          const legacyData = window.localStorage.getItem("bethak");
          if (legacyData) {
            try {
              const restoredData = normalizeData(JSON.parse(legacyData));
              setData(restoredData);
              setLoading(false);
              runTransaction(dataRef, (currentData) =>
                currentData === null ? restoredData : currentData
              )
                .then(({ snapshot: transactionSnapshot }) => {
                  setData(normalizeData(transactionSnapshot.val()));
                  setError("");
                })
                .catch((databaseError) => {
                  setError(
                    `Unable to import previous counter data: ${databaseError.message}`
                  );
                });
              return;
            } catch (migrationError) {
              setLoading(false);
              setError(
                `Unable to import previous counter data: ${migrationError.message}`
              );
              return;
            }
          }
        }

        setData(normalizeData(snapshotData));
        setLoading(false);
        setError("");
      },
      (databaseError) => {
        setLoading(false);
        setError(databaseError.message);
      }
    );
  }, [migrateLegacyData]);

  const updateData = useCallback((nextData) => {
    setData(nextData);
    set(dataRef, nextData)
      .then(() => setError(""))
      .catch((databaseError) => {
        setError(`Unable to save shared data: ${databaseError.message}`);
      });
  }, []);

  return { data, loading, error, updateData };
}
