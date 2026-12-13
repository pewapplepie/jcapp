import { renderHook, act } from "@testing-library/react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { AdminProvider, useAdmin } from "./AdminContext";

jest.mock("../config/firebase", () => ({ auth: {}, db: null }));
jest.mock("firebase/auth", () => ({
  onAuthStateChanged: jest.fn(),
  signOut: jest.fn(),
}));

test("only the owner gets editing privileges, including on restored sessions", async () => {
  signOut.mockResolvedValue(undefined);
  onAuthStateChanged.mockReturnValue(jest.fn());
  const { result } = renderHook(useAdmin, { wrapper: AdminProvider });
  const change = onAuthStateChanged.mock.calls[0][1];
  act(() => change({ uid: "another-account" }));
  expect(signOut).toHaveBeenCalled();
  expect(result.current.isAuthenticated).toBe(false);
  await expect(result.current.deleteBlog(1)).rejects.toThrow("Owner sign-in required");
  act(() => change({ uid: "hWqgVnEVnKdlQFthzWjYAHC5qVh2" }));
  expect(result.current.isAuthenticated).toBe(true);
  act(() => change(null));
  expect(result.current.isAuthenticated).toBe(false);
});
