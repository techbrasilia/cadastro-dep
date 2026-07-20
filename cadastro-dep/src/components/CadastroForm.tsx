import React, { useRef } from 'react';
import { 
  User, Phone, MapPin, Calendar, Briefcase, GraduationCap, 
  BookOpen, HelpCircle, Target, Award, ChevronLeft, Upload, Save 
} from 'lucide-react';
import { type CadastroFormData } from '../types';

interface CadastroFormProps {
  formData: CadastroFormData;
  previewUrl: string;
  onFormChange: (data: CadastroFormData) => void;
  onFotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSalvar: (e: React.FormEvent) => void;
  onVoltar: () => void;
  onTriggerFotoClick: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

export default function CadastroForm({
  formData,
  previewUrl,
  onFormChange,
  onFotoUpload,
  onSalvar,
  onVoltar,
  onTriggerFotoClick,
  fileInputRef
}: CadastroFormProps) {
  return (
    <form onSubmit={onSalvar} className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
      <div className="bg-[#800020] p-5 text-white flex justify-between items-center">
        <div>
          <h2 className="font-bold text-lg tracking-tight">
            {formData.id ? `Editando Ficha #${String(formData.id).padStart(2, '0')}` : 'Formulário de Qualificação Territorial'}
          </h2>
          <p className="text-xs text-red-200/90 font-medium mt-0.5">Insira ou atualize os dados cadastrais</p>
        </div>
        <button 
          type="button" 
          onClick={onVoltar} 
          className="p-2 hover:bg-white/10 rounded-lg transition text-white focus:outline-none"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-1 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-4 bg-gray-50 relative group min-h-[200px]">
            {previewUrl ? (
              <div className="relative w-full h-48 rounded-lg overflow-hidden shadow-sm">
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition rounded-lg">
                  <button 
                    type="button" 
                    onClick={onTriggerFotoClick} 
                    className="text-white text-xs bg-[#800020] px-3 py-1.5 rounded font-semibold shadow focus:outline-none"
                  >
                    Alterar Imagem
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 cursor-pointer" onClick={onTriggerFotoClick}>
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2.5" />
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Foto de Perfil</span>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              accept="image/*" 
              onChange={onFotoUpload} 
              className="hidden" 
            />
          </div>

          <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                <User className="w-3.5 h-3.5 text-[#800020]" /> Nome Completo
              </label>
              <input 
                type="text" 
                required 
                value={formData.nomeCompleto || ''} 
                onChange={e => onFormChange({ ...formData, nomeCompleto: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] outline-none shadow-sm transition" 
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                <Award className="w-3.5 h-3.5 text-[#800020]" /> Nome na Coordenação
              </label>
              <input 
                type="text" 
                required 
                value={formData.nomeCoordenacao || ''} 
                onChange={e => onFormChange({ ...formData, nomeCoordenacao: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] outline-none shadow-sm transition" 
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                <Phone className="w-3.5 h-3.5 text-[#800020]" /> Telefone / WhatsApp
              </label>
              <input 
                type="text" 
                required 
                placeholder="(61) 99999-9999" 
                value={formData.telefoneWhatsapp || ''} 
                onChange={e => onFormChange({ ...formData, telefoneWhatsapp: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] outline-none shadow-sm transition" 
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#800020]" /> Região de Atuação
              </label>
              <input 
                type="text" 
                required 
                value={formData.regiaoAtuacao || ''} 
                onChange={e => onFormChange({ ...formData, regiaoAtuacao: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] outline-none shadow-sm transition" 
              />
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6">
          <h3 className="text-xs font-bold text-[#800020] uppercase tracking-widest mb-4">01. Identificação Pessoal</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                <Calendar className="w-3.5 h-3.5 inline mr-1 text-gray-400" /> Data de Nascimento
              </label>
              <input 
                type="text" 
                value={formData.dataNascimento || ''} 
                onChange={e => onFormChange({ ...formData, dataNascimento: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] shadow-sm transition outline-none" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                <Briefcase className="w-3.5 h-3.5 inline mr-1 text-gray-400" /> Profissão
              </label>
              <input 
                type="text" 
                value={formData.profissao || ''} 
                onChange={e => onFormChange({ ...formData, profissao: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] shadow-sm transition outline-none" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                <BookOpen className="w-3.5 h-3.5 inline mr-1 text-gray-400" /> Religião
              </label>
              <input 
                type="text" 
                value={formData.religiao || ''} 
                onChange={e => onFormChange({ ...formData, religiao: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] shadow-sm transition outline-none" 
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                <MapPin className="w-3.5 h-3.5 inline mr-1 text-gray-400" /> Endereço Completo
              </label>
              <input 
                type="text" 
                value={formData.endereco || ''} 
                onChange={e => onFormChange({ ...formData, endereco: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] shadow-sm transition outline-none" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                <GraduationCap className="w-3.5 h-3.5 inline mr-1 text-gray-400" /> Escolaridade
              </label>
              <input 
                type="text" 
                value={formData.escolaridade || ''} 
                onChange={e => onFormChange({ ...formData, escolaridade: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] shadow-sm transition outline-none" 
              />
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6">
          <h3 className="text-xs font-bold text-[#800020] uppercase tracking-widest mb-4">02. Informações de Campanha</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                <HelpCircle className="w-3.5 h-3.5 inline mr-1 text-gray-400" /> Como chegou ao mandato / equipe
              </label>
              <textarea 
                rows={3} 
                value={formData.comoChegou || ''} 
                onChange={e => onFormChange({ ...formData, comoChegou: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] shadow-sm transition outline-none" 
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  <Target className="w-3.5 h-3.5 inline mr-1 text-gray-400" /> Pauta / Área de Atuação
                </label>
                <input 
                  type="text" 
                  value={formData.pautaAtuacao || ''} 
                  onChange={e => onFormChange({ ...formData, pautaAtuacao: e.target.value })} 
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] shadow-sm transition outline-none" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  <User className="w-3.5 h-3.5 inline mr-1 text-gray-400" /> Expectativa de Votos Captados
                </label>
                <input 
                  type="text" 
                  value={formData.expectativaVotos || ''} 
                  onChange={e => onFormChange({ ...formData, expectativaVotos: e.target.value })} 
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] shadow-sm transition outline-none" 
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                <Award className="w-3.5 h-3.5 inline mr-1 text-gray-400" /> Estratégia para atingir a meta
              </label>
              <input 
                type="text" 
                value={formData.estrategiaMeta || ''} 
                onChange={e => onFormChange({ ...formData, estrategiaMeta: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] shadow-sm transition outline-none" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Observações Complementares</label>
              <textarea 
                rows={3} 
                value={formData.observacoes || ''} 
                onChange={e => onFormChange({ ...formData, observacoes: e.target.value })} 
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[#800020] shadow-sm transition outline-none" 
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
        <button 
          type="button" 
          onClick={onVoltar} 
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-100 transition shadow-sm focus:outline-none"
        >
          Cancelar
        </button>
        <button 
          type="submit" 
          className="flex items-center gap-2 px-5 py-2 bg-[#800020] hover:bg-[#600018] text-white rounded-lg text-sm font-semibold shadow-md transition focus:outline-none"
        >
          <Save className="w-4 h-4" /> {formData.id ? 'Confirmar Edição' : 'Salvar Registro'}
        </button>
      </div>
    </form>
  );
}
