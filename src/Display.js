import React, { useEffect, useState } from "react";
import "./App.css";
import useBethakData from "./useBethakData";

export default function Display() {
  const { data, loading, error } = useBethakData();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="display-container">
      {error && <div className="database-error" role="alert">{error}</div>}
      {loading ? (
        <div role="status">Connecting to shared counter...</div>
      ) : (
        <>
          <div className="clock">
            {time.toLocaleTimeString([], { hour12: false })}
          </div>

          <div className="display-content">
            <h1 className="title">واجبات بيضضهك</h1>

            {data.section !== "none" && (
              <div className="section-display gender">
                {data.section === "gents" ? "مردو" : "بيراؤ"}
              </div>
            )}

            {data.currentGroup && (
              <div className="group-display">{data.currentGroup}</div>
            )}

            <div className="boxes-container">
              <div className="box main-box">
                <div className="box-label">باقي</div>
                <div className="box-value">{data.amount}</div>
              </div>

              <div className="box">
                <div className="box-label">المجموع</div>
                <div className="box-value">{data.total}</div>
              </div>

              {data.showFamily && (
                <div className="box family">
                  <div className="box-label">العائلة</div>
                  <div className="box-value">{data.familyRemaining}</div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
