export interface Mensalidade {
  id: number;
  aluno: string;
  vencimento: string;
  valor: number;
  contato: string | null;
  status: string | null;
}
