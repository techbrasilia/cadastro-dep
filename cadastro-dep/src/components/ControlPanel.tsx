import React from 'react';
import { FileText, PlusCircle, Save, Printer } from 'lucide-react';

interface ControlPanelProps {
  idsSelecionadosCount: number;
  cadastrosCount: number;
  gerandoPDF: boolean;
  sincronizado: boolean;
  onNovoCadastro: () => void;
  onSincronizarJson: () => void;
  onExportarCSV: () => void;
  onImprimirSelecionados: () => void;
  onImprimirTodos: () => void;
}

export default function ControlPanel({
  idsSelecionadosCount,
  cadastrosCount,
  gerandoPDF,
  sincronizado,
  onNovoCadastro,
  onSincronizarJson,
  onExportarCSV,
  onImprimirSelecionados,
  onImprimirTodos
}: ControlPanelProps) {
  return (
    <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-md border border-gray-200 p-5 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
      <div className="flex items-center gap-3.5">
        <div className="p-2.5 bg-[#800020] rounded-lg text-white shadow-inner">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">Módulo de Cadastros</h1>
          <p className="text-xs text-gray-500 font-medium">Gestão Estratégica Baseada em Geração de PDF no Servidor</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 w-full md:w-auto justify-end">
        <button 
          onClick={onNovoCadastro} 
          className="flex items-center gap-2 px-4 py-2 bg-[#800020] hover:bg-[#600018] text-white rounded-lg text-sm font-semibold transition shadow-sm"
        >
          <PlusCircle className="w-4 h-4" /> Novo Cadastro
        </button>

        <button
          onClick={onSincronizarJson}
          className={`flex items-center gap-2 px-4 py-2 text-white rounded-lg text-sm font-semibold transition shadow-sm relative ${
            !sincronizado 
              ? 'bg-amber-600 hover:bg-amber-700 border border-amber-500' 
              : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          <Save className="w-4 h-4" /> Sincronizar Banco (.json)
          {!sincronizado && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
          )}
        </button>

        <button
          onClick={onExportarCSV}
          className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-sm font-semibold transition shadow-sm"
        >
          <FileText className="w-4 h-4" /> Exportar Planilha (CSV)
        </button>

        <button
          disabled={gerandoPDF || idsSelecionadosCount === 0}
          onClick={onImprimirSelecionados}
          className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-200 disabled:text-gray-400 text-white rounded-lg text-sm font-semibold transition shadow-sm"
        >
          <Printer className="w-4 h-4" /> {gerandoPDF ? 'Processando...' : `Imprimir Selecionados (${idsSelecionadosCount})`}
        </button>

        <button
          disabled={gerandoPDF || cadastrosCount === 0}
          onClick={onImprimirTodos}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-gray-400 text-white rounded-lg text-sm font-semibold transition shadow-sm"
        >
          <Printer className="w-4 h-4" /> Imprimir Todos Lote
        </button>
      </div>
    </div>
  );
}
