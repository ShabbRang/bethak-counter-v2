import React, { useState } from "react";
import "./App.css";
import useBethakData from "./useBethakData";

export default function Control() {
  const { data, loading, error, updateData } = useBethakData({
    migrateLegacyData: true,
  });
  const [groupInput, setGroupInput] = useState("");

  const addGroup = () => {
    const name = groupInput.trim();
    if (name && !data.groups.includes(name)) {
      updateData({
        ...data,
        groups: [...data.groups, name],
        currentGroup: name,
      });
      setGroupInput("");
    }
  };

  return (
    <div className="control-container">
      <h2>Control Panel</h2>

      {loading && <div role="status">Connecting to shared counter...</div>}
      {error && <div className="database-error" role="alert">{error}</div>}
      {!loading && (
        <>
          <div className="control-display">Remaining: {data.amount}</div>
          <div className="control-display">Family: {data.familyRemaining}</div>

          <div className="control-sections">
            <div className="section">
              <div className="input-group">
                <label>Total Amount</label>
                <input
                  type="number"
                  value={data.total}
                  onChange={(e) => {
                    const total = +e.target.value;
                    updateData({ ...data, total, amount: total });
                  }}
                />
              </div>

              <div className="input-group">
                <label>Deduct Amount</label>
                <input
                  type="number"
                  value={data.deduct}
                  onChange={(e) =>
                    updateData({ ...data, deduct: +e.target.value })
                  }
                />
              </div>

              <button
                className="minus-btn"
                onClick={() =>
                  updateData({ ...data, amount: data.amount - data.deduct })
                }
              >
                −
              </button>
              <button
                className="minus-btn"
                onClick={() =>
                  updateData({ ...data, amount: data.amount + data.deduct })
                }
              >
                +
              </button>

              <div className="inbox">Remaining: {data.amount}</div>
            </div>

            <div className="section">
              <div className="input-group">
                <label>Add Group</label>
                <div className="group-input">
                  <input
                    value={groupInput}
                    onChange={(e) => setGroupInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addGroup()}
                  />
                  <button onClick={addGroup}>Add</button>
                </div>
              </div>

              <div className="chips-container">
                {data.groups.map((group) => (
                  <div
                    key={group}
                    className={`chip ${
                      data.currentGroup === group ? "active-chip" : ""
                    }`}
                    onClick={() =>
                      updateData({ ...data, currentGroup: group })
                    }
                  >
                    {group}
                  </div>
                ))}
              </div>
            </div>

            <div className="section">
              <h3>Family</h3>

              <div className="input-group">
                <label>Family Total</label>
                <input
                  type="number"
                  value={data.familyTotal}
                  onChange={(e) => {
                    const familyTotal = +e.target.value;
                    updateData({
                      ...data,
                      familyTotal,
                      familyRemaining: familyTotal,
                    });
                  }}
                />
              </div>

              <div className="input-group">
                <label>Family Deduct</label>
                <input
                  type="number"
                  value={data.familyDeduct}
                  onChange={(e) =>
                    updateData({ ...data, familyDeduct: +e.target.value })
                  }
                />
              </div>

              <button
                className="minus-btn"
                onClick={() =>
                  updateData({
                    ...data,
                    familyRemaining: data.familyRemaining - data.familyDeduct,
                  })
                }
              >
                −
              </button>
              <button
                className="minus-btn"
                onClick={() =>
                  updateData({
                    ...data,
                    familyRemaining: data.familyRemaining + data.familyDeduct,
                  })
                }
              >
                +
              </button>

              <label>
                <input
                  type="checkbox"
                  checked={data.showFamily}
                  onChange={(e) =>
                    updateData({ ...data, showFamily: e.target.checked })
                  }
                />{" "}
                Show Family
              </label>

              <div className="inbox">Remaining: {data.familyRemaining}</div>
            </div>

            <div className="section">
              <div className="input-group">
                <label>Section</label>
                <select
                  value={data.section}
                  onChange={(e) =>
                    updateData({ ...data, section: e.target.value })
                  }
                >
                  <option value="none">None</option>
                  <option value="gents">مردو</option>
                  <option value="ladies">بيراؤ</option>
                </select>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}