import { act, renderHook } from "@testing-library/react";
import { useThemeStore } from "@/stores/theme.store";

function resetStore() {
  useThemeStore.setState({ theme: "light", _savedTheme: null });
}

describe("useThemeStore", () => {
  beforeEach(resetStore);

  it("starts with light theme", () => {
    const { result } = renderHook(() => useThemeStore());
    expect(result.current.theme).toBe("light");
  });

  it("setTheme changes the theme", () => {
    const { result } = renderHook(() => useThemeStore());
    act(() => result.current.setTheme("dark"));
    expect(result.current.theme).toBe("dark");
  });

  it("toggleTheme switches light → dark", () => {
    const { result } = renderHook(() => useThemeStore());
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe("dark");
  });

  it("toggleTheme switches dark → light", () => {
    const { result } = renderHook(() => useThemeStore());
    act(() => result.current.setTheme("dark"));
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe("light");
  });

  it("forceDark saves current theme and forces dark", () => {
    const { result } = renderHook(() => useThemeStore());
    act(() => result.current.setTheme("light"));
    act(() => result.current.forceDark());
    expect(result.current.theme).toBe("dark");
    expect(result.current._savedTheme).toBe("light");
  });

  it("restoreTheme returns to saved theme after forceDark", () => {
    const { result } = renderHook(() => useThemeStore());
    act(() => result.current.setTheme("light"));
    act(() => result.current.forceDark());
    act(() => result.current.restoreTheme());
    expect(result.current.theme).toBe("light");
    expect(result.current._savedTheme).toBeNull();
  });
});
