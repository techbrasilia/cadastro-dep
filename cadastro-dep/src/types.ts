export interface Cadastro {
  id: number;
  nomeCompleto: string;
  nomeCoordenacao: string;
  telefoneWhatsapp: string;
  regiaoAtuacao: string;
  dataNascimento: string;
  endereco: string;
  profissao: string;
  escolaridade: string;
  religiao: string;
  comoChegou: string;
  pautaAtuacao: string;
  expectativaVotos: string;
  estrategiaMeta: string;
  observacoes: string;
  fotoUrl?: string;
}

export type CadastroFormData = Omit<Cadastro, 'id'> & { id?: number };

export const initialFormState: CadastroFormData = {
  id: undefined,
  nomeCompleto: '',
  nomeCoordenacao: '',
  telefoneWhatsapp: '',
  regiaoAtuacao: '',
  dataNascimento: '',
  endereco: '',
  profissao: '',
  escolaridade: '',
  religiao: '',
  comoChegou: '',
  pautaAtuacao: '',
  expectativaVotos: '',
  estrategiaMeta: '',
  observacoes: '',
  fotoUrl: ''
};
