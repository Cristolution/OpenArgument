import React, { useRef, useState } from 'react';
import { useStore } from '../store/useStore';
import {
  Sun, Moon, FileDown, FileUp, Network, List,
  Code2, LayoutPanelLeft, FlaskConical, BookOpen
} from 'lucide-react';
import DocsModal from './DocsModal';

export default function Header() {
  const {
    theme, toggleTheme, viewMode, setViewMode,
    visiblePanels, togglePanel, document, rawSource, importFile,
  } = useStore();
  const [showDocs, setShowDocs] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      importFile(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportMd = () => {
    const content = rawSource;
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document2.createElement('a');
    a.href = url;
    a.download = `${document?.metadata?.id ?? 'argument'}.arg.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isDark = theme === 'dark';

  return (
    <header className={`
      flex items-center justify-between px-4 h-14 border-b shrink-0 z-50
      ${isDark
        ? 'bg-gray-950 border-gray-800 text-gray-100'
        : 'bg-white border-gray-200 text-gray-900'}
    `}>
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className={`
          w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm
          bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow
        `}>
          OA
        </div>
        <div>
          <span className="font-bold text-base tracking-tight">OpenArgument</span>
          {document?.metadata?.title && (
            <span className={`ml-2 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              — {document.metadata.title}
            </span>
          )}
        </div>
        {document?.warnings && document.warnings.length > 0 && (
          <span className="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 font-mono">
            ⚠ {document.warnings.length}
          </span>
        )}
      </div>

      {/* Center — View toggle */}
      <div className={`flex items-center rounded-lg p-0.5 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
        <button
          onClick={() => setViewMode('linear')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
            viewMode === 'linear'
              ? isDark ? 'bg-gray-700 text-white shadow' : 'bg-white text-gray-900 shadow'
              : isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <List size={15} />
          Linear
        </button>
        <button
          onClick={() => setViewMode('graph')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
            viewMode === 'graph'
              ? isDark ? 'bg-gray-700 text-white shadow' : 'bg-white text-gray-900 shadow'
              : isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Network size={15} />
          Graph
        </button>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1">
        {/* Panel toggles */}
        <div className={`flex items-center rounded-lg p-0.5 mr-1 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
          <PanelToggleBtn
            active={visiblePanels.has('editor')}
            onClick={() => togglePanel('editor')}
            icon={<Code2 size={14} />}
            label="Editor"
            isDark={isDark}
          />
          <PanelToggleBtn
            active={visiblePanels.has('view')}
            onClick={() => togglePanel('view')}
            icon={<LayoutPanelLeft size={14} />}
            label="View"
            isDark={isDark}
          />
          <PanelToggleBtn
            active={visiblePanels.has('symbols')}
            onClick={() => togglePanel('symbols')}
            icon={<FlaskConical size={14} />}
            label="Symbols"
            isDark={isDark}
          />
        </div>

        {/* Import */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.arg.md"
          onChange={handleImport}
          className="hidden"
        />
        <HeaderBtn onClick={() => fileInputRef.current?.click()} isDark={isDark} title="Import .arg.md">
          <FileUp size={15} />
          <span className="text-xs">Import</span>
        </HeaderBtn>

        {/* Export md */}
        <HeaderBtn onClick={handleExportMd} isDark={isDark} title="Export .arg.md">
          <FileDown size={15} />
          <span className="text-xs">Export</span>
        </HeaderBtn>

        {/* Divider */}
        <div className={`w-px h-6 mx-1 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`} />

        {/* Theme */}
        <button
          onClick={toggleTheme}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className={`p-2 rounded-lg transition-colors ${
            isDark ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-100 text-gray-600'
          }`}
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Docs */}
        <button
          onClick={() => setShowDocs(true)}
          title="Documentation"
          className={`p-2 rounded-lg transition-colors ${
            isDark ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-100 text-gray-600'
          }`}
        >
          <BookOpen size={16} />
        </button>
      </div>

      {showDocs && <DocsModal onClose={() => setShowDocs(false)} />}
    </header>
  );
}

function PanelToggleBtn({
  active, onClick, icon, label, isDark
}: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; isDark: boolean }) {
  return (
    <button
      onClick={onClick}
      title={`Toggle ${label} panel`}
      className={`flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium transition-all ${
        active
          ? isDark ? 'bg-gray-700 text-white' : 'bg-white text-gray-900 shadow'
          : isDark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function HeaderBtn({
  onClick, isDark, title, children
}: { onClick: () => void; isDark: boolean; title: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
        isDark
          ? 'hover:bg-gray-800 text-gray-300 hover:text-white'
          : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
      }`}
    >
      {children}
    </button>
  );
}

// need to alias document to avoid collision
const document2 = window.document;
