"use client";

import { Loader2 } from "lucide-react";
import type { ToolInvocation } from "ai";

interface ToolInvocationBadgeProps {
  tool: ToolInvocation;
}

function getFileName(path: string): string {
  return path.split("/").pop() || path;
}

function getLabel(tool: ToolInvocation): string {
  const { toolName, args } = tool;

  if (toolName === "str_replace_editor") {
    const { command, path } = args as { command: string; path: string };
    const file = getFileName(path);
    switch (command) {
      case "create":
        return `Creating ${file}`;
      case "str_replace":
      case "insert":
        return `Editing ${file}`;
      case "view":
        return `Reading ${file}`;
      case "undo_edit":
        return `Reverting ${file}`;
    }
  }

  if (toolName === "file_manager") {
    const { command, path, new_path } = args as {
      command: string;
      path: string;
      new_path?: string;
    };
    const file = getFileName(path);
    switch (command) {
      case "rename":
        return new_path
          ? `Renaming ${file} to ${getFileName(new_path)}`
          : `Renaming ${file}`;
      case "delete":
        return `Deleting ${file}`;
    }
  }

  return toolName;
}

export function ToolInvocationBadge({ tool }: ToolInvocationBadgeProps) {
  const isDone = tool.state === "result";
  const label = getLabel(tool);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
