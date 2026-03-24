import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge } from "../ToolInvocationBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

function makeToolInvocation(
  toolName: string,
  args: Record<string, unknown>,
  state: "call" | "result" = "result"
): ToolInvocation {
  if (state === "result") {
    return { toolCallId: "1", toolName, args, state, result: "ok" };
  }
  return { toolCallId: "1", toolName, args, state };
}

// str_replace_editor labels
test("shows 'Creating <file>' for str_replace_editor create", () => {
  render(
    <ToolInvocationBadge
      tool={makeToolInvocation("str_replace_editor", {
        command: "create",
        path: "/src/components/Button.tsx",
      })}
    />
  );
  expect(screen.getByText("Creating Button.tsx")).toBeDefined();
});

test("shows 'Editing <file>' for str_replace_editor str_replace", () => {
  render(
    <ToolInvocationBadge
      tool={makeToolInvocation("str_replace_editor", {
        command: "str_replace",
        path: "/src/App.jsx",
      })}
    />
  );
  expect(screen.getByText("Editing App.jsx")).toBeDefined();
});

test("shows 'Editing <file>' for str_replace_editor insert", () => {
  render(
    <ToolInvocationBadge
      tool={makeToolInvocation("str_replace_editor", {
        command: "insert",
        path: "/src/index.ts",
      })}
    />
  );
  expect(screen.getByText("Editing index.ts")).toBeDefined();
});

test("shows 'Reading <file>' for str_replace_editor view", () => {
  render(
    <ToolInvocationBadge
      tool={makeToolInvocation("str_replace_editor", {
        command: "view",
        path: "/src/utils.ts",
      })}
    />
  );
  expect(screen.getByText("Reading utils.ts")).toBeDefined();
});

test("shows 'Reverting <file>' for str_replace_editor undo_edit", () => {
  render(
    <ToolInvocationBadge
      tool={makeToolInvocation("str_replace_editor", {
        command: "undo_edit",
        path: "/src/styles.css",
      })}
    />
  );
  expect(screen.getByText("Reverting styles.css")).toBeDefined();
});

// file_manager labels
test("shows 'Renaming <file> to <file>' for file_manager rename", () => {
  render(
    <ToolInvocationBadge
      tool={makeToolInvocation("file_manager", {
        command: "rename",
        path: "/src/Old.tsx",
        new_path: "/src/New.tsx",
      })}
    />
  );
  expect(screen.getByText("Renaming Old.tsx to New.tsx")).toBeDefined();
});

test("shows 'Deleting <file>' for file_manager delete", () => {
  render(
    <ToolInvocationBadge
      tool={makeToolInvocation("file_manager", {
        command: "delete",
        path: "/src/Unused.tsx",
      })}
    />
  );
  expect(screen.getByText("Deleting Unused.tsx")).toBeDefined();
});

// Unknown tool falls back to tool name
test("falls back to tool name for unknown tools", () => {
  render(
    <ToolInvocationBadge
      tool={makeToolInvocation("some_other_tool", { path: "/foo.ts" })}
    />
  );
  expect(screen.getByText("some_other_tool")).toBeDefined();
});

// State indicator
test("shows spinner when state is 'call'", () => {
  const { container } = render(
    <ToolInvocationBadge
      tool={makeToolInvocation(
        "str_replace_editor",
        { command: "create", path: "/src/Foo.tsx" },
        "call"
      )}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("shows green dot when state is 'result'", () => {
  const { container } = render(
    <ToolInvocationBadge
      tool={makeToolInvocation(
        "str_replace_editor",
        { command: "create", path: "/src/Foo.tsx" },
        "result"
      )}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});
