import { createContext, useEffect, useState, useRef } from "react";
import { getCryptoPrices, sendAlertEmail } from "../services/cryptoApi";
import { useAuth } from "./AuthContext";
import { db } from "../firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";

export const CryptoContext = createContext(null);

export const CryptoProvider = ({ children }) => {
  const { user } = useAuth() ?? {};

  const [prices, setPrices] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCoin, setSelectedCoin] = useState("bitcoin");
  const [alerts, setAlerts] = useState([]);
  const [triggeredAlert, setTriggeredAlert] = useState(null);

  const prevStatusRef = useRef({});
  const emailSentRef = useRef({});

  // ✅ Load alerts from Firestore when user logs in
  useEffect(() => {
    if (!user) return;

    const loadAlerts = async () => {
      try {
        const docRef = doc(db, "alerts", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setAlerts(data.alerts || []);
        } else {
          setAlerts([]);
        }

        prevStatusRef.current = {};
        emailSentRef.current = {};
      } catch (error) {
        console.error("Error loading alerts from Firestore:", error);
      }
    };

    loadAlerts();
  }, [user]);

  // ✅ Save alerts to Firestore whenever they change
  const saveAlertsToFirestore = async (updatedAlerts) => {
    if (!user) return;
    try {
      const docRef = doc(db, "alerts", user.uid);
      await setDoc(docRef, { alerts: updatedAlerts });
    } catch (error) {
      console.error("Error saving alerts to Firestore:", error);
    }
  };

  // 🔊 Sound
  const playAlertSound = () => {
    const audio = new Audio(
      "https://actions.google.com/sounds/v1/alarms/beep_short.ogg",
    );
    audio.play();
  };

  // 🔥 Fetch Crypto Prices
  const fetchPrices = async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);
      const data = await getCryptoPrices();
      setPrices(data);
    } catch (error) {
      console.error("Error fetching crypto prices:", error);
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  // 🔥 Auto Refresh Every 10 Seconds
  useEffect(() => {
    fetchPrices(true);
    const interval = setInterval(() => fetchPrices(false), 10000);
    return () => clearInterval(interval);
  }, []);

  // ✅ Check all alerts every time prices update
  useEffect(() => {
    if (!prices || alerts.length === 0) return;

    alerts.forEach((alert, index) => {
      const current = prices[alert.coin]?.usd;
      if (!current) return;

      const target = Number(alert.value);
      const newStatus = current >= target ? "ABOVE" : "BELOW";
      const prevStatus = prevStatusRef.current[index];

      if (newStatus !== prevStatus) {
        prevStatusRef.current[index] = newStatus;

        const now = new Date();
        const triggeredAt = now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

        // Update alert status + triggeredAt
        setAlerts((prev) => {
          const updated = prev.map((a, i) =>
            i === index ? { ...a, status: newStatus, triggeredAt } : a,
          );
          saveAlertsToFirestore(updated); // ✅ save to Firestore on status change
          return updated;
        });

        // Play sound
        playAlertSound();

        // Show popup
        setTriggeredAlert({
          coin: alert.coin,
          target,
          status: newStatus,
          message:
            newStatus === "ABOVE"
              ? `🚀 ${alert.coin.toUpperCase()} moved ABOVE $${target}`
              : `📉 ${alert.coin.toUpperCase()} moved BELOW $${target}`,
        });
        setTimeout(() => setTriggeredAlert(null), 5000);

        // ✅ Send email only once if emailNotify is ON
        if (alert.emailNotify && !emailSentRef.current[index] && user?.email) {
          emailSentRef.current[index] = true;
          sendAlertEmail(
            user.email,
            alert.coin,
            target,
            current,
            newStatus,
          ).catch((err) => console.error("Email send error:", err));
        }
      }
    });
  }, [prices]);

  // ✅ Add alert — saves to Firestore
  const addAlert = async (coin, value) => {
    const newAlert = {
      coin,
      value,
      status: "Active",
      triggeredAt: null,
      emailNotify: false,
    };
    const updated = [...alerts, newAlert];
    setAlerts(updated);
    await saveAlertsToFirestore(updated);
  };

  // ✅ Toggle email notification — saves to Firestore
  const toggleEmailNotify = async (index) => {
    const updated = alerts.map((a, i) =>
      i === index ? { ...a, emailNotify: !a.emailNotify } : a,
    );
    setAlerts(updated);
    emailSentRef.current[index] = false; // reset sent flag
    await saveAlertsToFirestore(updated);
  };

  // ✅ Remove alert — saves to Firestore
  const removeAlert = async (index) => {
    delete prevStatusRef.current[index];
    delete emailSentRef.current[index];
    const updated = alerts.filter((_, i) => i !== index);
    setAlerts(updated);
    await saveAlertsToFirestore(updated);
  };

  return (
    <CryptoContext.Provider
      value={{
        prices,
        loading,
        selectedCoin,
        setSelectedCoin,
        alerts,
        addAlert,
        removeAlert,
        triggeredAlert,
        setTriggeredAlert,
        toggleEmailNotify,
      }}
    >
      {children}
    </CryptoContext.Provider>
  );
};
