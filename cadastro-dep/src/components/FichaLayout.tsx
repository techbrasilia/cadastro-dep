import React from 'react';
import { type Cadastro } from '../types';

interface FichaLayoutProps {
  registro: Cadastro;
}

export default function FichaLayout({ registro }: FichaLayoutProps) {
  return (
    <div 
      className="w-[210mm] h-[297mm] p-[15mm] flex flex-col justify-between text-black select-none box-border relative" 
      style={{ minWidth: '210mm', backgroundColor: '#ffffff' }}
    >
      <div className="w-full space-y-[6mm]">
        <div className="flex w-full text-white font-bold text-xs tracking-wider h-[8mm] items-center px-4 justify-between" style={{ backgroundColor: '#800020' }}>
          <span className="uppercase font-mono">FICHA {String(registro.id).padStart(2, '0')}</span>
          <span className="uppercase">{registro.nomeCoordenacao}</span>
        </div>

        <div className="grid grid-cols-4 gap-[5mm] items-start">
          <div className="col-span-1 border flex items-center justify-center overflow-hidden h-[36mm] shadow-sm rounded-sm" style={{ backgroundColor: '#FDF2F4', borderColor: '#d1d5db' }}>
            {registro.fotoUrl ? (
              <img src={registro.fotoUrl} alt="Membro" className="w-full h-full object-cover" />
            ) : (
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider text-center px-1">[ Sem Foto ]</span>
            )}
          </div>
          <div className="col-span-3 text-[11px] space-y-[2.5mm] pt-1">
            <p className="border-b pb-1" style={{ borderColor: '#f3f4f6' }}>
              <strong className="text-gray-500 uppercase tracking-widest text-[9px] font-bold block mb-0.5">Nome completo:</strong> 
              <span className="text-gray-900 font-bold uppercase">{registro.nomeCompleto}</span>
            </p>
            <p className="border-b pb-1" style={{ borderColor: '#f3f4f6' }}>
              <strong className="text-gray-500 uppercase tracking-widest text-[9px] font-bold block mb-0.5">Nome na coordenação:</strong> 
              <span className="text-gray-900 font-bold uppercase">{registro.nomeCoordenacao}</span>
            </p>
            <p className="border-b pb-1" style={{ borderColor: '#f3f4f6' }}>
              <strong className="text-gray-500 uppercase tracking-widest text-[9px] font-bold block mb-0.5">Telefone/WhatsApp:</strong> 
              <span className="text-gray-900 font-mono font-bold">{registro.telefoneWhatsapp}</span>
            </p>
            <p className="border-b pb-1" style={{ borderColor: '#f3f4f6' }}>
              <strong className="text-gray-500 uppercase tracking-widest text-[9px] font-bold block mb-0.5">Região de atuação:</strong> 
              <span className="text-gray-900 font-bold uppercase">{registro.regiaoAtuacao}</span>
            </p>
          </div>
        </div>

        <div className="space-y-[1.5mm]">
          <div className="text-white text-[10px] font-bold px-3 py-1.5 tracking-wider uppercase shadow-sm" style={{ backgroundColor: '#800020' }}>
            IDENTIFICAÇÃO PESSOAL
          </div>
          <div className="border text-[11px]" style={{ borderColor: '#d1d5db' }}>
            <div className="grid grid-cols-4">
              <span className="p-2 font-bold text-gray-500 uppercase tracking-wider text-[9px]" style={{ backgroundColor: '#f9fafb' }}>Data de nascimento</span>
              <span className="p-2 col-span-3 font-medium text-gray-900">{registro.dataNascimento}</span>
            </div>
            <div className="grid grid-cols-4 border-t" style={{ borderColor: '#e5e7eb' }}>
              <span className="p-2 font-bold text-gray-500 uppercase tracking-wider text-[9px]" style={{ backgroundColor: '#f9fafb' }}>Endereço</span>
              <span className="p-2 col-span-3 font-bold text-gray-900 uppercase">{registro.endereco}</span>
            </div>
            <div className="grid grid-cols-4 border-t" style={{ borderColor: '#e5e7eb' }}>
              <span className="p-2 font-bold text-gray-500 uppercase tracking-wider text-[9px]" style={{ backgroundColor: '#f9fafb' }}>Profissão</span>
              <span className="p-2 col-span-3 font-bold text-gray-900 uppercase">{registro.profissao}</span>
            </div>
            <div className="grid grid-cols-4 border-t" style={{ borderColor: '#e5e7eb' }}>
              <span className="p-2 font-bold text-gray-500 uppercase tracking-wider text-[9px]" style={{ backgroundColor: '#f9fafb' }}>Escolaridade</span>
              <span className="p-2 col-span-3 font-bold text-gray-900 uppercase">{registro.escolaridade}</span>
            </div>
            <div className="grid grid-cols-4 border-t" style={{ borderColor: '#e5e7eb' }}>
              <span className="p-2 font-bold text-gray-500 uppercase tracking-wider text-[9px]" style={{ backgroundColor: '#f9fafb' }}>Religião</span>
              <span className="p-2 col-span-3 font-bold text-gray-900 uppercase">{registro.religiao}</span>
            </div>
          </div>
        </div>

        <div className="space-y-[1.5mm]">
          <div className="text-white text-[10px] font-bold px-3 py-1.5 tracking-wider uppercase shadow-sm" style={{ backgroundColor: '#800020' }}>
            INFORMAÇÕES DE CAMPANHA
          </div>
          <div className="border text-[11px]" style={{ borderColor: '#d1d5db' }}>
            <div className="grid grid-cols-4">
              <span className="p-2 font-bold text-gray-500 uppercase tracking-wider text-[9px] flex items-center" style={{ backgroundColor: '#f9fafb' }}>Como chegou</span>
              <span className="p-2 col-span-3 text-gray-900 text-justify font-medium leading-relaxed">{registro.comoChegou}</span>
            </div>
            <div className="grid grid-cols-4 border-t" style={{ borderColor: '#e5e7eb' }}>
              <span className="p-2 font-bold text-gray-500 uppercase tracking-wider text-[9px]" style={{ backgroundColor: '#f9fafb' }}>Pauta/área</span>
              <span className="p-2 col-span-3 font-bold text-gray-900 uppercase">{registro.pautaAtuacao}</span>
            </div>
            <div className="grid grid-cols-4 border-t" style={{ borderColor: '#e5e7eb' }}>
              <span className="p-2 font-bold text-gray-500 uppercase tracking-wider text-[9px]" style={{ backgroundColor: '#f9fafb' }}>Expectativa votos</span>
              <span className="p-2 col-span-3 font-bold text-gray-900 uppercase">{registro.expectativaVotos}</span>
            </div>
            <div className="grid grid-cols-4 border-t" style={{ borderColor: '#e5e7eb' }}>
              <span className="p-2 font-bold text-gray-500 uppercase tracking-wider text-[9px]" style={{ backgroundColor: '#f9fafb' }}>Estratégia</span>
              <span className="p-2 col-span-3 font-medium text-gray-900">{registro.estrategiaMeta}</span>
            </div>
          </div>
        </div>

        <div className="space-y-[1.5mm]">
          <div className="text-white text-[10px] font-bold px-3 py-1.5 tracking-wider uppercase shadow-sm" style={{ backgroundColor: '#800020' }}>
            OBSERVAÇÕES COMPLEMENTARES
          </div>
          <div className="border p-4 text-[11px] min-h-[35mm] whitespace-pre-wrap leading-relaxed font-mono font-semibold text-gray-800 shadow-inner" style={{ backgroundColor: '#ffffff', borderColor: '#d1d5db' }}>
            {registro.observacoes}
          </div>
        </div>
      </div>
      <div className="border-t pt-3 text-center text-[8px] text-gray-400 font-bold uppercase tracking-widest" style={{ borderColor: '#f3f4f6' }}>
        Ficha Operacional de Coordenação Interna • Restrito e Confidencial
      </div>
    </div>
  );
}
