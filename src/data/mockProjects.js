export function formatarPreco(valor) {
  const limpo = String(valor ?? '').trim();
  if (!limpo) return 'R$ 0,00';
  if (limpo.startsWith('R$')) return limpo;
  const normalizado = limpo.replace(/\./g, '').replace(',', '.');
  const numero = Number(normalizado);
  if (!Number.isNaN(numero)) {
    return numero.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }
  return `R$ ${limpo}`;
}

export const PRIORIDADES = ['Alta', 'Média', 'Baixa'];

const PESO_PRIORIDADE = { Alta: 0, Média: 1, Baixa: 2 };

function dataParaTimestamp(dataBr) {
  const [dia, mes, ano] = String(dataBr ?? '').split('/').map(Number);
  if (!dia || !mes || !ano) return Number.MAX_SAFE_INTEGER;
  return new Date(ano, mes - 1, dia).getTime();
}

export function estaAtrasado(projeto, hoje = new Date()) {
  if (projeto.status === 'Entregue') return false;
  const inicioDoDia = new Date(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate()
  ).getTime();
  return dataParaTimestamp(projeto.dataEntrega) < inicioDoDia;
}

export function obterIniciais(nomeCompleto) {
  if (!nomeCompleto) return 'SZ';
  const partes = nomeCompleto.trim().split(/\s+/);
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

export function obterNomeCurto(nomeCompleto) {
  const partes = String(nomeCompleto ?? '').trim().split(/\s+/).filter(Boolean);
  if (partes.length <= 2) return partes.join(' ');
  return `${partes[0]} ${partes[partes.length - 1]}`;
}

export function ordenarProjetosPorPrioridade(projetos) {
  return [...projetos].sort((a, b) => {
    const aEntregue = a.status === 'Entregue';
    const bEntregue = b.status === 'Entregue';
    if (aEntregue !== bEntregue) return aEntregue ? 1 : -1;

    const pesoA = PESO_PRIORIDADE[a.prioridade] ?? PESO_PRIORIDADE.Média;
    const pesoB = PESO_PRIORIDADE[b.prioridade] ?? PESO_PRIORIDADE.Média;
    if (pesoA !== pesoB) return pesoA - pesoB;

    return dataParaTimestamp(a.dataEntrega) - dataParaTimestamp(b.dataEntrega);
  });
}

export const MEMBROS_EQUIPE = [
  {
    id: 1,
    nome: 'Samuel Zanebone',
    cargo: 'Dev Front-end',
    iniciais: 'SZ',
  },
  {
    id: 2,
    nome: 'Vitor Hugo Felipe Noronha',
    cargo: 'Gerente',
    iniciais: 'VN',
  },
  {
    id: 3,
    nome: 'Petrus de Souza Matos Pfaffenbach',
    cargo: 'Gerente de Projetos',
    iniciais: 'PP',
  },
  {
    id: 4,
    nome: 'Enzo Ribeiro da Silva',
    cargo: 'Dev Back-end',
    iniciais: 'ER',
  },
  {
    id: 5,
    nome: 'Lucas Pereira Maciel Luz',
    cargo: 'Designer UI/UX',
    iniciais: 'LL',
  },
];

export const mockProjects = [
  {
    id: 1,
    nome: 'SAAS Casa do Gordo',
    cliente: 'Restaurante Casa do Gordo',
    gerente: 'Vitor Hugo Felipe Noronha',
    dataEntrega: '15/11/2026',
    prioridade: 'Alta',
    preco: 'R$ 12.500,00',
    status: 'Em andamento',
    progresso: 0,
    descricao: 'Sistema web para gestão de comandas, mesas, pedidos online e relatórios do restaurante.',
    membrosAlocados: [
      'Samuel Zanebone',
      'Vitor Hugo Felipe Noronha',
      'Enzo Ribeiro da Silva',
      'Lucas Pereira Maciel Luz'
    ],
    tarefas: [
      { id: 1, titulo: 'Prototipação das telas no Figma', concluida: false },
      { id: 2, titulo: 'Modelagem do banco de dados de comandas', concluida: false },
      { id: 3, titulo: 'Desenvolvimento do painel de pedidos', concluida: false },
      { id: 4, titulo: 'Módulo de relatórios financeiros', concluida: false }
    ]
  },
  {
    id: 2,
    nome: 'Açaí do Gutão',
    cliente: 'Franquia Açaí do Gutão',
    gerente: 'Petrus de Souza Matos Pfaffenbach',
    dataEntrega: '28/11/2026',
    prioridade: 'Média',
    preco: 'R$ 8.900,00',
    status: 'Em andamento',
    progresso: 0,
    descricao: 'Aplicativo de delivery com personalização de copos, adicionais e clube de fidelidade por pontos.',
    membrosAlocados: [
      'Vitor Hugo Felipe Noronha',
      'Petrus de Souza Matos Pfaffenbach',
      'Enzo Ribeiro da Silva'
    ],
    tarefas: [
      { id: 1, titulo: 'Fluxo de montagem de copos personalizados', concluida: false },
      { id: 2, titulo: 'Integração com gateway de pagamento', concluida: false },
      { id: 3, titulo: 'Sistema de pontuação e fidelidade', concluida: false },
      { id: 4, titulo: 'Testes de usabilidade com cliente', concluida: false }
    ]
  },
  {
    id: 3,
    nome: 'Site para a Inatel',
    cliente: 'Instituto Nacional de Telecomunicações',
    gerente: 'Enzo Ribeiro da Silva',
    dataEntrega: '10/10/2026',
    prioridade: 'Alta',
    preco: 'R$ 15.000,00',
    status: 'Entregue',
    progresso: 100,
    descricao: 'Portal acadêmico e institucional.',
    membrosAlocados: [
      'Enzo Ribeiro da Silva'
    ],
    tarefas: [
      { id: 1, titulo: 'Reestruturação da página inicial', concluida: true },
      { id: 2, titulo: 'Catálogo de cursos e laboratórios', concluida: true },
      { id: 3, titulo: 'Otimização de SEO e performance', concluida: true },
      { id: 4, titulo: 'Deploy em ambiente de produção', concluida: true }
    ]
  },
  {
    id: 4,
    nome: 'Corporative',
    cliente: 'CP2eJr',
    gerente: 'Lucas Pereira Maciel Luz',
    dataEntrega: '05/12/2026',
    prioridade: 'Baixa',
    preco: 'R$ 6.400,00',
    status: 'Em andamento',
    progresso: 0,
    descricao: 'Plataforma interna de acompanhamento.',
    membrosAlocados: [
      'Samuel Zanebone',
      'Petrus de Souza Matos Pfaffenbach',
      'Lucas Pereira Maciel Luz'
    ],
    tarefas: [
      { id: 1, titulo: 'Cadastro de membros e diretorias', concluida: false },
      { id: 2, titulo: 'Painel de acompanhamento de metas', concluida: false },
      { id: 3, titulo: 'Controle de presença em reuniões', concluida: false },
      { id: 4, titulo: 'Documentação interna de processos', concluida: false }
    ]
  }
];

export default mockProjects;
