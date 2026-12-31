import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { WorkspaceSnapshot } from '../types/operations';
import { generateBlueprintJson, generateBlueprintMarkdown } from '../utils/operations';

interface BlueprintModalProps {
  open: boolean;
  workspace: WorkspaceSnapshot;
  onClose: () => void;
}

export function BlueprintModal({ open, workspace, onClose }: BlueprintModalProps) {
  const [format, setFormat] = useState<'markdown' | 'json'>('markdown');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!open) return '';
    return format === 'markdown'
      ? generateBlueprintMarkdown(workspace)
      : generateBlueprintJson(workspace);
  }, [open, format, workspace]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownload = () => {
    const ext = format === 'markdown' ? 'md' : 'json';
    const mime = format === 'markdown' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8';
    const blob = new Blob([output], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `framework-operations-blueprint.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="blueprint-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl"
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2
              id="blueprint-modal-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              AI-Compatible Operations Blueprint
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Export your complete 8-system architecture, companies, offices, and roles in
              structured Markdown or JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/50">
          <div
            role="tablist"
            aria-label="Blueprint format"
            className="inline-flex items-center p-1 bg-slate-200/70 dark:bg-slate-800 rounded-md"
          >
            <button
              type="button"
              role="tab"
              aria-selected={format === 'markdown'}
              onClick={() => setFormat('markdown')}
              className={`px-3 py-1 text-xs font-medium rounded cursor-pointer ${
                format === 'markdown'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Markdown Context
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={format === 'json'}
              onClick={() => setFormat('json')}
              className={`px-3 py-1 text-xs font-medium rounded cursor-pointer ${
                format === 'json'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Structured JSON
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download .{format === 'markdown' ? 'md' : 'json'}</span>
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <pre className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
            {output}
          </pre>
        </div>
      </div>
    </div>
  );
}
