import React from 'react';
import { Eye, Edit2, Trash2, CheckSquare, Square, Upload } from 'lucide-react';
import { type Cadastro } from '../types';

interface CadastroTableProps {
  cadastros: Cadastro[];
  idsSelecionados: number[];
  onToggleSelecionar: (id: number) => void;
  onToggleSelecionarTodos: () => void;
  onVisualizar: (cadastro: Cadastro) => void;
  onEditar: (cadastro: Cadastro) => void;
  onDeletar: (id: number) => void;
  onImportarArquivo: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function CadastroTable({
  cadastros,
  idsSelecionados,
  onToggleSelecionar,
  onToggleSelecionarTodos,
  onVisualizar,
  onEditar,
  onDeletar,
  onImportarArquivo
}: CadastroTableProps) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-600 uppercase tracking-wider">
              <th className="px-4 py-4 text-center w-12">
                <button 
                  type="button" 
                  onClick={onToggleSelecionarTodos} 
                  className="text-gray-500 hover:text-[#800020] transition focus:outline-none"
                >
                  {idsSelecionados.length === cadastros.length && cadastros.length > 0 ? (
                    <CheckSquare className="w-5 h-5 mx-auto" />
                  ) : (
                    <Square className="w-5 h-5 mx-auto" />
                  )}
                </button>
              </th>
              <th className="px-4 py-4">ID</th>
              <th className="px-6 py-4">Nome do Membro</th>
              <th className="px-6 py-4">Região / Setor</th>
              <th className="px-6 py-4 text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {cadastros.map((item) => (
              <tr 
                key={item.id} 
                className={`transition ${
                  idsSelecionados.includes(item.id) 
                    ? 'bg-amber-50/40 hover:bg-amber-50/60' 
                    : 'hover:bg-gray-50/50'
                }`}
              >
                <td className="px-4 py-4 text-center">
                  <button 
                    type="button" 
                    onClick={() => onToggleSelecionar(item.id)} 
                    className="text-gray-400 hover:text-[#800020] transition focus:outline-none"
                  >
                    {idsSelecionados.includes(item.id) ? (
                      <CheckSquare className="w-5 h-5 mx-auto text-[#800020]" />
                    ) : (
                      <Square className="w-5 h-5 mx-auto" />
                    )}
                  </button>
                </td>
                <td className="px-4 py-4 font-mono font-bold text-[#800020]">
                  #{String(item.id).padStart(2, '0')}
                </td>
                <td className="px-6 py-4 font-semibold text-gray-900">{item.nomeCompleto}</td>
                <td className="px-6 py-4 text-gray-600 font-medium">{item.regiaoAtuacao}</td>
                <td className="px-6 py-4 flex justify-center gap-2">
                  <button 
                    onClick={() => onVisualizar(item)} 
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#800020] hover:text-white text-gray-700 rounded-lg text-xs font-semibold transition border border-gray-200 shadow-sm"
                  >
                    <Eye className="w-3.5 h-3.5" /> Ficha
                  </button>
                  <button 
                    onClick={() => onEditar(item)} 
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-amber-600 hover:text-white text-gray-700 rounded-lg text-xs font-semibold transition border border-gray-200 shadow-sm"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Editar
                  </button>
                  <button 
                    onClick={() => onDeletar(item.id)} 
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-red-600 hover:text-white text-gray-700 rounded-lg text-xs font-semibold transition border border-gray-200 shadow-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Excluir
                  </button>
                </td>
              </tr>
            ))}
            {cadastros.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center text-gray-400 font-medium italic bg-gray-50/30">
                  Nenhum registro ativo. Use o formulário para adicionar membros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900">Importação e Atualização em Massa</h3>
          <p className="text-xs text-gray-500">Envie um arquivo estruturado (.txt ou .csv) separado por ponto e vírgula para processamento imediato.</p>
        </div>
        <label className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg cursor-pointer text-xs font-bold transition shadow-sm">
          <Upload className="w-4 h-4" /> Selecionar Arquivo Base
          <input 
            type="file" 
            accept=".txt,.csv" 
            onChange={onImportarArquivo} 
            className="hidden" 
          />
        </label>
      </div>
    </div>
  );
}
