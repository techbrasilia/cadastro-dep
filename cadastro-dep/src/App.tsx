import React, { useState, useRef, useEffect } from 'react';
import { FileText, ChevronLeft } from 'lucide-react';
import { type Cadastro, type CadastroFormData, initialFormState } from './types';
import FichaLayout from './components/FichaLayout';
import ControlPanel from './components/ControlPanel';
import CadastroTable from './components/CadastroTable';
import CadastroForm from './components/CadastroForm';

// Use environment variable with fallback
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/cadastros';

export default function App() {
  const [cadastros, setCadastros] = useState<Cadastro[]>([]);
  const [formData, setFormData] = useState<CadastroFormData>(initialFormState);
  const [registroVisualizar, setRegistroVisualizar] = useState<Cadastro | null>(null);
  const [modoFormulario, setModoFormulario] = useState<'cadastro' | 'visualizacao' | 'lista'>('lista');
  const [gerandoPDF, setGerandoPDF] = useState(false);
  const [fotoArquivo, setFotoArquivo] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [idsSelecionados, setIdsSelecionados] = useState<number[]>([]);
  const [sincronizado, setSincronizado] = useState<boolean>(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    carregarCadastros();
  }, []);

  const verificarSincronizacao = async () => {
    try {
      const res = await fetch(`${API_URL}/status-sincronizacao`);
      if (res.ok) {
        const dados = await res.json();
        setSincronizado(dados.sincronizado);
      }
    } catch (err) {
      console.error("Erro ao verificar sincronização:", err);
    }
  };

  const carregarCadastros = async () => {
    try {
      const res = await fetch(API_URL);
      if (res.ok) {
        const dados = await res.json();
        setCadastros(dados);
        verificarSincronizacao();
      }
    } catch (err) {
      console.error("Erro ao conectar com a API:", err);
    }
  };

  const toggleSelecionarRegistro = (id: number) => {
    if (idsSelecionados.includes(id)) {
      setIdsSelecionados(idsSelecionados.filter(item => item !== id));
    } else {
      setIdsSelecionados([...idsSelecionados, id]);
    }
  };

  const toggleSelecionarTodos = () => {
    if (idsSelecionados.length === cadastros.length) {
      setIdsSelecionados([]);
    } else {
      setIdsSelecionados(cadastros.map(c => c.id));
    }
  };

  const handleGerarPDFBackEnd = async (apenasSelecionados: boolean) => {
    const listaIds = apenasSelecionados ? idsSelecionados : cadastros.map(c => c.id);

    if (listaIds.length === 0) {
      return alert("Por favor, selecione pelo menos uma ficha para gerar o PDF.");
    }

    setGerandoPDF(true);

    try {
      const response = await fetch(`${API_URL}/pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: listaIds })
      });

      if (response.ok) {
        const htmlGerado = await response.text();
        const novaJanela = window.open('', '_blank');
        if (novaJanela) {
          novaJanela.document.write(htmlGerado);
          novaJanela.document.close();
          setTimeout(() => {
            novaJanela.print();
          }, 500);
        }
      } else {
        alert("Erro ao requisitar o PDF ao servidor.");
      }
    } catch (err) {
      console.error("Erro ao gerar PDF:", err);
    } finally {
      setGerandoPDF(false);
    }
  };

  const handleExportarCSV = async () => {
    if (cadastros.length === 0) return alert("Nenhum registro na base para exportar.");

    try {
      const response = await fetch(`${API_URL}/csv`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = 'base_cadastros.csv';
        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        alert("Erro ao baixar o arquivo CSV do servidor.");
      }
    } catch (err) {
      console.error("Erro ao exportar CSV:", err);
    }
  };

  const handleSincronizarJson = async () => {
    try {
      const res = await fetch(`${API_URL}/sincronizar-json`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        carregarCadastros();
      } else {
        alert(data.error || "Erro ao sincronizar.");
      }
    } catch (err) { 
      console.error(err); 
    }
  };

  const handleImportarArquivoEmMassa = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const dataToSend = new FormData();
    dataToSend.append('arquivo', file);

    try {
      const res = await fetch(`${API_URL}/importar-arquivo`, {
        method: 'POST',
        body: dataToSend
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        carregarCadastros();
      } else {
        alert(data.error || "Erro na importação.");
      }
    } catch (err) { 
      console.error(err); 
    }
  };

  const handleFotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFotoArquivo(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    const dataToSend = new FormData();
    if (fotoArquivo) dataToSend.append('foto', fotoArquivo);

    const { id, ...dadosLimpos } = formData;
    dataToSend.append('dados', JSON.stringify(dadosLimpos));
    
    try {
      const response = id
        ? await fetch(`${API_URL}/${id}`, { method: 'PUT', body: dataToSend })
        : await fetch(API_URL, { method: 'POST', body: dataToSend });

      if (response.ok) {
        carregarCadastros();
        setModoFormulario('lista');
        setFormData(initialFormState);
        setFotoArquivo(null);
        setPreviewUrl('');
      } else {
        alert("Erro ao salvar os dados.");
      }
    } catch (err) { 
      console.error(err); 
    }
  };

  const handleIniciarEdicao = (cadastro: Cadastro) => {
    // Substitui valores null por string vazia para evitar erro de input controlado no React
    const sanitizedCadastro = Object.fromEntries(
      Object.entries(cadastro).map(([key, val]) => [key, val === null ? '' : val])
    ) as unknown as Cadastro;

    setFormData(sanitizedCadastro);
    setPreviewUrl(sanitizedCadastro.fotoUrl || '');
    setFotoArquivo(null);
    setModoFormulario('cadastro');
  };

  const handleDeletar = async (id: number) => {
    if (!confirm("Excluir esta ficha permanentemente?")) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setIdsSelecionados(idsSelecionados.filter(item => item !== id));
        carregarCadastros();
      }
    } catch (err) { 
      console.error(err); 
    }
  };

  const handleTriggerFotoClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] p-4 md:p-8 font-sans antialiased text-gray-800">
      <ControlPanel
        idsSelecionadosCount={idsSelecionados.length}
        cadastrosCount={cadastros.length}
        gerandoPDF={gerandoPDF}
        sincronizado={sincronizado}
        onNovoCadastro={() => { 
          setFormData(initialFormState); 
          setPreviewUrl(''); 
          setFotoArquivo(null); 
          setModoFormulario('cadastro'); 
        }}
        onSincronizarJson={handleSincronizarJson}
        onExportarCSV={handleExportarCSV}
        onImprimirSelecionados={() => handleGerarPDFBackEnd(true)}
        onImprimirTodos={() => handleGerarPDFBackEnd(false)}
      />

      <div className="max-w-5xl mx-auto">
        {!sincronizado && (
          <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="text-amber-500 text-xl leading-none">⚠️</span>
              <div>
                <p className="text-sm font-bold text-amber-800">Existem novos registros a serem inseridos ou atualizados</p>
                <p className="text-xs text-amber-600 mt-0.5">
                  Os dados importados do arquivo estão salvos apenas no arquivo local. Sincronize com o banco de dados Postgres para visualizá-los e utilizá-los no sistema.
                </p>
              </div>
            </div>
            <button
              onClick={handleSincronizarJson}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition shadow-sm shrink-0 whitespace-nowrap"
            >
              Sincronizar Banco Agora
            </button>
          </div>
        )}
        {modoFormulario === 'lista' && (
          <CadastroTable
            cadastros={cadastros}
            idsSelecionados={idsSelecionados}
            onToggleSelecionar={toggleSelecionarRegistro}
            onToggleSelecionarTodos={toggleSelecionarTodos}
            onVisualizar={(item) => { 
              setRegistroVisualizar(item); 
              setModoFormulario('visualizacao'); 
            }}
            onEditar={handleIniciarEdicao}
            onDeletar={handleDeletar}
            onImportarArquivo={handleImportarArquivoEmMassa}
          />
        )}

        {modoFormulario === 'cadastro' && (
          <CadastroForm
            formData={formData}
            previewUrl={previewUrl}
            onFormChange={setFormData}
            onFotoUpload={handleFotoUpload}
            onSalvar={handleSalvar}
            onVoltar={() => {
              setFormData(initialFormState);
              setModoFormulario('lista');
            }}
            onTriggerFotoClick={handleTriggerFotoClick}
            fileInputRef={fileInputRef}
          />
        )}

        {modoFormulario === 'visualizacao' && registroVisualizar && (
          <div className="space-y-4">
            <button 
              onClick={() => setModoFormulario('lista')} 
              className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg text-xs font-bold shadow transition focus:outline-none"
            >
              ← Sair da Visualização
            </button>
            <div className="bg-[#4B5563] p-6 rounded-xl flex justify-center overflow-x-auto shadow-inner">
              <FichaLayout registro={registroVisualizar} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}