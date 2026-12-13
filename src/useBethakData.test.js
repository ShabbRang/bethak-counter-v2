import { act, renderHook } from "@testing-library/react";
import { onValue, runTransaction, set } from "firebase/database";
import useBethakData from "./useBethakData";

jest.mock("firebase/app", () => ({
  initializeApp: jest.fn(() => ({})),
}));

jest.mock("firebase/database", () => ({
  getDatabase: jest.fn(() => ({})),
  onValue: jest.fn(() => jest.fn()),
  ref: jest.fn(() => ({ key: "bethak" })),
  runTransaction: jest.fn(),
  set: jest.fn(() => Promise.resolve()),
}));

test("reads and writes the shared bethak database record", async () => {
  onValue.mockReturnValue(jest.fn());
  runTransaction.mockResolvedValue({ snapshot: { val: () => null } });
  set.mockResolvedValue(undefined);

  const { result } = renderHook(() => useBethakData());
  const databaseRef = onValue.mock.calls[0][0];

  expect(result.current.loading).toBe(true);
  expect(onValue).toHaveBeenCalledWith(
    databaseRef,
    expect.any(Function),
    expect.any(Function)
  );

  act(() => {
    onValue.mock.calls[0][1]({
      val: () => ({ amount: 42, groups: ["Group A"] }),
    });
  });

  expect(result.current.data.amount).toBe(42);
  expect(result.current.data.groups).toEqual(["Group A"]);

  await act(async () => {
    result.current.updateData({
      ...result.current.data,
      amount: 41,
    });
    await Promise.resolve();
  });

  expect(set).toHaveBeenCalledWith(databaseRef, {
    ...result.current.data,
    amount: 41,
  });
});

test("imports old browser data only when the shared database is empty", async () => {
  const legacyData = { amount: 25, groups: ["Old Group"] };
  window.localStorage.setItem("bethak", JSON.stringify(legacyData));
  runTransaction.mockResolvedValue({
    snapshot: { val: () => legacyData },
  });

  const { result } = renderHook(() =>
    useBethakData({ migrateLegacyData: true })
  );
  const databaseRef = onValue.mock.calls[0][0];

  await act(async () => {
    onValue.mock.calls[0][1]({ val: () => null });
    await Promise.resolve();
  });

  expect(runTransaction).toHaveBeenCalledWith(
    databaseRef,
    expect.any(Function)
  );
  expect(result.current.data.amount).toBe(25);
  window.localStorage.removeItem("bethak");
});
