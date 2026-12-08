import { useState } from 'react';
import './App.css';
import mockProjects, { formatarPreco } from './data/mockProjects';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Projetos from './components/Projetos';
import ProjetoDetalhes from './components/ProjetoDetalhes';

const USUARIO_ATUAL = 'Samuel Zanebone';

function comTarefas(projeto, tarefas) {
  const concluidas = tarefas.filter((t) => t.concluida).length;
  const progresso = tarefas.length
    ? Math.round((concluidas / tarefas.length) * 100)
    : 0;
  return {
    ...projeto,
    tarefas,
    progresso,
    status: progresso === 100 ? 'Entregue' : 'Em andamento',
  };
}

function alternarCurtida(item) {
  const curtido = !item.curtido;
  return { ...item, curtido, curtidas: item.curtidas + (curtido ? 1 : -1) };
}

const INITIAL_FEED = [
  {
    id: 1,
    autor: 'Petrus de Souza Matos Pfaffenbach',
    texto: 'Fez a documentação',
    tempo: 'Há 30 minutos',
    curtidas: 3,
    curtido: false,
    comentarios: [
      {
        id: 101,
        autor: 'Vitor Hugo Felipe Noronha',
        texto: 'Ficou muito bem detalhada!',
        tempo: 'Há 15 min',
        curtidas: 2,
        curtido: false,
      },
    ],
  },
  {
    id: 2,
    autor: 'Vitor Hugo Felipe Noronha',
    texto: 'Revisou as tarefas da semana',
    tempo: 'Há 1 hora',
    curtidas: 2,
    curtido: false,
    comentarios: [],
  },
  {
    id: 3,
    autor: 'Enzo Ribeiro da Silva',
    texto: 'Atualizou o banco de dados',
    tempo: 'Há 2 horas',
    curtidas: 5,
    curtido: false,
    comentarios: [],
  },
  {
    id: 4,
    autor: 'Lucas Pereira Maciel Luz',
    texto: 'Organizou o protótipo das telas',
    tempo: 'Há 3 horas',
    curtidas: 3,
    curtido: false,
    comentarios: [],
  },
];

function App() {
  const [paginaAtual, setPaginaAtual] = useState('dashboard');
  const [projetos, setProjetos] = useState(mockProjects);
  const [projetoSelecionadoId, setProjetoSelecionadoId] = useState(null);
  const [feedAtividades, setFeedAtividades] = useState(INITIAL_FEED);

  const projetoSelecionado =
    projetos.find((p) => p.id === projetoSelecionadoId) ?? null;

  const atualizarProjeto = (id, fn) =>
    setProjetos((atuais) => atuais.map((p) => (p.id === id ? fn(p) : p)));

  const atualizarItemFeed = (id, fn) =>
    setFeedAtividades((atuais) => atuais.map((i) => (i.id === id ? fn(i) : i)));

  const adicionarProjeto = (novo) => setProjetos((atuais) => [...atuais, novo]);

  const editarProjeto = (id, dados) =>
    atualizarProjeto(id, (p) => comTarefas({ ...p, ...dados }, dados.tarefas));

  const atualizarPrecoProjeto = (id, preco) =>
    atualizarProjeto(id, (p) => ({ ...p, preco: formatarPreco(preco) }));

  const alterarPrioridadeProjeto = (id, prioridade) =>
    atualizarProjeto(id, (p) => ({ ...p, prioridade }));

  const alternarStatusEntregaProjeto = (id) =>
    atualizarProjeto(id, (p) =>
      comTarefas(
        p,
        p.tarefas.map((t) => ({ ...t, concluida: p.status !== 'Entregue' }))
      )
    );

  const alternarTarefaProjeto = (id, tarefaId) =>
    atualizarProjeto(id, (p) =>
      comTarefas(
        p,
        p.tarefas.map((t) =>
          t.id === tarefaId ? { ...t, concluida: !t.concluida } : t
        )
      )
    );

  const adicionarTarefaNoProjeto = (id, titulo) =>
    atualizarProjeto(id, (p) =>
      comTarefas(p, [...p.tarefas, { id: Date.now(), titulo, concluida: false }])
    );

  const novaInteracao = (texto) => ({
    id: Date.now(),
    autor: USUARIO_ATUAL,
    texto,
    tempo: 'Agora mesmo',
    curtidas: 0,
    curtido: false,
  });

  const adicionarPostFeed = (texto) =>
    setFeedAtividades((atuais) => [
      { ...novaInteracao(texto), comentarios: [] },
      ...atuais,
    ]);

  const adicionarComentarioFeed = (itemId, texto) =>
    atualizarItemFeed(itemId, (item) => ({
      ...item,
      comentarios: [...item.comentarios, novaInteracao(texto)],
    }));

  const alternarCurtidaComentario = (itemId, comentarioId) =>
    atualizarItemFeed(itemId, (item) => ({
      ...item,
      comentarios: item.comentarios.map((c) =>
        c.id === comentarioId ? alternarCurtida(c) : c
      ),
    }));

  return (
    <div className="app">
      <Navbar
        paginaAtual={paginaAtual}
        setPaginaAtual={setPaginaAtual}
        setProjetoSelecionado={() => setProjetoSelecionadoId(null)}
        usuarioAtual={USUARIO_ATUAL}
      />

      <main className="conteudo-principal">
        {paginaAtual === 'dashboard' && (
          <Dashboard
            projetos={projetos}
            usuarioAtual={USUARIO_ATUAL}
            feedAtividades={feedAtividades}
            onAdicionarPostFeed={adicionarPostFeed}
            onCurtirFeed={(id) => atualizarItemFeed(id, alternarCurtida)}
            onComentarFeed={adicionarComentarioFeed}
            onCurtirComentario={alternarCurtidaComentario}
            onAbrirProjeto={(projeto) => {
              setProjetoSelecionadoId(projeto.id);
              setPaginaAtual('projetos');
            }}
            irParaProjetos={() => {
              setProjetoSelecionadoId(null);
              setPaginaAtual('projetos');
            }}
          />
        )}

        {paginaAtual === 'projetos' && projetoSelecionado === null && (
          <Projetos
            projetos={projetos}
            onSelecionarProjeto={(projeto) => setProjetoSelecionadoId(projeto.id)}
            onAdicionarProjeto={adicionarProjeto}
            onEditarProjeto={editarProjeto}
            onAtualizarPreco={atualizarPrecoProjeto}
            onAlternarEntrega={alternarStatusEntregaProjeto}
            onAlterarPrioridade={alterarPrioridadeProjeto}
          />
        )}

        {paginaAtual === 'projetos' && projetoSelecionado !== null && (
          <ProjetoDetalhes
            projeto={projetoSelecionado}
            onVoltar={() => setProjetoSelecionadoId(null)}
            onAdicionarTarefa={adicionarTarefaNoProjeto}
            onAlternarTarefa={alternarTarefaProjeto}
            onAtualizarPreco={atualizarPrecoProjeto}
            onAlternarEntrega={alternarStatusEntregaProjeto}
            onAlterarPrioridade={alterarPrioridadeProjeto}
          />
        )}
      </main>
    </div>
  );
}

export default App;
