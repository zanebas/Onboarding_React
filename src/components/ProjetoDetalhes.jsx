import { useState } from 'react';
import { ArrowLeft, Check, Pencil, Plus, RotateCcw } from 'lucide-react';
import { MEMBROS_EQUIPE, obterNomeCurto } from '../data/mockProjects';
import Badge from './Badge';
import PrioridadeSelect from './PrioridadeSelect';

const PALETA_MEMBROS = ['#4F75FF', '#A78BFA', '#F5B83D', '#34D399', '#38BDF8'];
const COR_POR_MEMBRO = Object.fromEntries(
  MEMBROS_EQUIPE.map((m, idx) => [
    m.nome.toLowerCase(),
    PALETA_MEMBROS[idx % PALETA_MEMBROS.length],
  ])
);

function ProjetoDetalhes({
  projeto,
  onVoltar,
  onAdicionarTarefa,
  onAlternarTarefa,
  onAtualizarPreco,
  onAlternarEntrega,
  onAlterarPrioridade,
}) {
  const [novaTarefa, setNovaTarefa] = useState('');
  const [editandoPreco, setEditandoPreco] = useState(false);
  const [novoPreco, setNovoPreco] = useState(projeto.preco);

  const estaEntregue = projeto.status === 'Entregue';

  function handleAdicionarTarefa(e) {
    e.preventDefault();
    const titulo = novaTarefa.trim();
    if (!titulo) return;
    onAdicionarTarefa(projeto.id, titulo);
    setNovaTarefa('');
  }

  function handleSalvarPreco(e) {
    e.preventDefault();
    if (!novoPreco.trim()) return;
    onAtualizarPreco(projeto.id, novoPreco);
    setEditandoPreco(false);
  }

  return (
    <div className="pagina">
      <div className="topo-detalhes-acoes">
        <div className="detalhes-trilha-nav">
          <button type="button" className="botao-voltar" onClick={onVoltar}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Projetos</span>
          </button>
          <span className="detalhes-trilha-barra" aria-hidden="true">
            /
          </span>
          <span className="detalhes-trilha-atual">{projeto.nome}</span>
        </div>

        <button
          type="button"
          className={
            estaEntregue
              ? 'botao-entrega-status em-andamento'
              : 'botao-entrega-status entregar'
          }
          onClick={() => onAlternarEntrega(projeto.id)}
        >
          {estaEntregue ? (
            <>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Marcar como em andamento</span>
            </>
          ) : (
            <>
              <Check size={14} aria-hidden="true" />
              <span>Entregar projeto (100%)</span>
            </>
          )}
        </button>
      </div>

      <div className="detalhes-cabecalho">
        <div className="titulo-com-badge">
          <h1>{projeto.nome}</h1>
          <Badge status={projeto.status} />
        </div>
        <p>{projeto.descricao}</p>
      </div>

      <section className="detalhes-faixa" aria-label="Informações do projeto">
        <div className="detalhes-celula">
          <span className="resumo-rotulo">Cliente</span>
          <strong className="detalhes-valor">{projeto.cliente}</strong>
        </div>

        <div className="detalhes-celula">
          <span className="resumo-rotulo">Gerente responsável</span>
          <strong className="detalhes-valor" title={projeto.gerente}>
            {obterNomeCurto(projeto.gerente)}
          </strong>
        </div>

        <div className="detalhes-celula">
          <span className="resumo-rotulo">Data de entrega</span>
          <strong className="detalhes-valor">{projeto.dataEntrega}</strong>
        </div>

        <div className="detalhes-celula">
          <div className="topo-card-preco">
            <span className="resumo-rotulo">Preço</span>
            {!editandoPreco && (
              <button
                type="button"
                className="btn-editar-inline"
                title="Editar preço"
                aria-label="Editar preço do projeto"
                onClick={() => {
                  setNovoPreco(projeto.preco);
                  setEditandoPreco(true);
                }}
              >
                <Pencil size={12} aria-hidden="true" />
              </button>
            )}
          </div>

          {editandoPreco ? (
            <form className="form-editar-preco" onSubmit={handleSalvarPreco}>
              <label htmlFor="editar-preco-detalhes" className="sr-only">
                Preço do projeto
              </label>
              <input
                id="editar-preco-detalhes"
                name="preco"
                type="text"
                inputMode="decimal"
                value={novoPreco}
                onChange={(e) => setNovoPreco(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn-salvar-preco">
                Salvar
              </button>
            </form>
          ) : (
            <strong className="detalhes-valor valor-preco-destaque">
              {projeto.preco}
            </strong>
          )}
        </div>

        <div className="detalhes-celula">
          <label htmlFor="prioridade-detalhes" className="resumo-rotulo">
            Prioridade
          </label>
          <PrioridadeSelect
            id="prioridade-detalhes"
            prioridade={projeto.prioridade}
            nomeProjeto={projeto.nome}
            onChange={(novaPrioridade) =>
              onAlterarPrioridade(projeto.id, novaPrioridade)
            }
          />
        </div>

        <div className="detalhes-celula">
          <span className="resumo-rotulo">Progresso geral</span>
          <strong className="detalhes-valor">{projeto.progresso ?? 0}%</strong>
        </div>
      </section>

      {projeto.membrosAlocados?.length > 0 && (
        <section className="detalhes-equipe-faixa" aria-labelledby="titulo-alocados">
          <div className="detalhes-equipe-rotulo">
            <h2 id="titulo-alocados">Pessoas alocadas</h2>
            <span className="contador-discreto">
              {projeto.membrosAlocados.length}
            </span>
          </div>
          <div className="detalhes-membros-box">
            {projeto.membrosAlocados.map((nomeMembro) => (
              <span
                key={nomeMembro}
                className="detalhes-membro-item"
                title={nomeMembro}
              >
                <span
                  className="vg-marca-membro"
                  style={{
                    backgroundColor:
                      COR_POR_MEMBRO[nomeMembro.toLowerCase()] ?? '#858A96',
                  }}
                  aria-hidden="true"
                />
                <span>{obterNomeCurto(nomeMembro)}</span>
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="painel-plano" aria-labelledby="titulo-tarefas">
        <div className="painel-plano-topo">
          <div className="painel-titulo-grupo">
            <h2 id="titulo-tarefas">Tarefas e funcionalidades</h2>
            <span className="contador-discreto">
              {projeto.progresso ?? 0}%
            </span>
          </div>
          <span className="item-subtitulo">
            Marque os itens conforme forem concluídos
          </span>
        </div>

        <form
          className="form-adicionar-tarefa detalhes-form-tarefa"
          onSubmit={handleAdicionarTarefa}
        >
          <label htmlFor="nova-tarefa-input" className="sr-only">
            Nova tarefa do projeto
          </label>
          <input
            id="nova-tarefa-input"
            name="novaTarefa"
            type="text"
            placeholder="Adicionar nova tarefa ao projeto..."
            value={novaTarefa}
            onChange={(e) => setNovaTarefa(e.target.value)}
          />
          <button type="submit" className="botao-adicionar-tarefa">
            <Plus size={14} aria-hidden="true" />
            <span>Adicionar tarefa</span>
          </button>
        </form>

        {projeto.tarefas.length === 0 ? (
          <p className="estado-vazio">Nenhuma tarefa cadastrada ainda.</p>
        ) : (
          <div className="tarefas-lista">
            {projeto.tarefas.map((tarefa) => (
              <div key={tarefa.id} className="tarefa-linha">
                <label className="tarefa-esquerda tarefa-interativa">
                  <input
                    type="checkbox"
                    className="checkbox-tarefa"
                    checked={!!tarefa.concluida}
                    onChange={() => onAlternarTarefa(projeto.id, tarefa.id)}
                  />
                  <span
                    className={
                      tarefa.concluida
                        ? 'tarefa-titulo-texto tarefa-concluida-texto'
                        : 'tarefa-titulo-texto'
                    }
                  >
                    {tarefa.titulo}
                  </span>
                </label>

                <span
                  className={
                    tarefa.concluida
                      ? 'tarefa-status-texto concluida'
                      : 'tarefa-status-texto'
                  }
                >
                  {tarefa.concluida ? 'Concluída' : 'Pendente'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ProjetoDetalhes;
