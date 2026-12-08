import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Heart,
  MessageSquare,
} from 'lucide-react';
import {
  MEMBROS_EQUIPE,
  estaAtrasado,
  obterIniciais,
  obterNomeCurto,
  ordenarProjetosPorPrioridade,
} from '../data/mockProjects';

const CARGO_POR_NOME = Object.fromEntries(
  MEMBROS_EQUIPE.map((m) => [m.nome.toLowerCase(), m.cargo])
);

function Dashboard({
  projetos,
  usuarioAtual = 'Samuel Zanebone',
  feedAtividades,
  onAdicionarPostFeed,
  onCurtirFeed,
  onComentarFeed,
  onCurtirComentario,
  onAbrirProjeto,
  irParaProjetos,
}) {
  const [novoPost, setNovoPost] = useState('');
  const [filtroEntregas, setFiltroEntregas] = useState('todas');
  const [comentariosAbertos, setComentariosAbertos] = useState({ 1: true });
  const [textoComentarios, setTextoComentarios] = useState({});

  const projetosPorNome = new Map(projetos.map((p) => [p.nome, p]));

  const equipe = MEMBROS_EQUIPE.map((membro) => {
    const alocados = projetos.filter(
      (p) =>
        p.membrosAlocados?.some(
          (alocado) => alocado.toLowerCase() === membro.nome.toLowerCase()
        ) || p.gerente.toLowerCase() === membro.nome.toLowerCase()
    );
    const unicos = Array.from(new Map(alocados.map((p) => [p.id, p])).values());
    const ativos = unicos.filter((p) => p.status !== 'Entregue').length;
    return {
      ...membro,
      projetosAlocados: unicos,
      ativosCount: ativos,
    };
  });

  const emAndamento = ordenarProjetosPorPrioridade(projetos).filter(
    (p) => p.status !== 'Entregue'
  );
  const atrasadosCount = emAndamento.filter((p) => estaAtrasado(p)).length;
  const altaPrioCount = emAndamento.filter(
    (p) => p.prioridade === 'Alta'
  ).length;
  const entreguesCount = projetos.filter((p) => p.status === 'Entregue').length;

  const totalTarefas = projetos.reduce((acc, p) => acc + p.tarefas.length, 0);
  const tarefasConcluidas = projetos.reduce(
    (acc, p) => acc + p.tarefas.filter((t) => t.concluida).length,
    0
  );
  const tarefasPendentes = totalTarefas - tarefasConcluidas;

  const taxaTarefas = totalTarefas
    ? Math.round((tarefasConcluidas / totalTarefas) * 100)
    : 0;
  const taxaEntrega = projetos.length
    ? Math.round((entreguesCount / projetos.length) * 100)
    : 0;
  const emDiaCount = Math.max(0, emAndamento.length - atrasadosCount);

  const entregasFiltradas = emAndamento.filter((p) => {
    if (filtroEntregas === 'atrasadas') return estaAtrasado(p);
    if (filtroEntregas === 'alta') return p.prioridade === 'Alta';
    return true;
  });

  function handlePublicarFeed(e) {
    e.preventDefault();
    const texto = novoPost.trim();
    if (!texto) return;
    onAdicionarPostFeed(texto);
    setNovoPost('');
  }

  function handleKeyDownNovoPost(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      e.currentTarget.form?.requestSubmit();
    }
  }

  function alternarComentarios(itemId) {
    setComentariosAbertos((atuais) => ({
      ...atuais,
      [itemId]: !atuais[itemId],
    }));
  }

  function handleEnviarComentario(e, itemId) {
    e.preventDefault();
    const texto = (textoComentarios[itemId] || '').trim();
    if (!texto) return;
    onComentarFeed(itemId, texto);
    setTextoComentarios((atuais) => ({ ...atuais, [itemId]: '' }));
    setComentariosAbertos((atuais) => ({ ...atuais, [itemId]: true }));
  }

  function handleCliqueLinhaEntrega(e, projeto) {
    if (e.target.closest('button, a, input, select')) return;
    if (window.getSelection()?.toString()) return;
    onAbrirProjeto?.(projeto);
  }

  return (
    <div className="pagina ov-pagina">
      <header className="ov-cabecalho">
        <div className="ov-cabecalho-texto">
          <h1>Visão Geral</h1>
        </div>

        <button
          type="button"
          className="ov-btn-quadro"
          onClick={irParaProjetos}
        >
          <span>Ver projetos</span>
          <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </header>

      {/* Faixa compacta de telemetria operacional */}
      <section className="ov-telemetria" aria-label="Indicadores operacionais">
        <div className="ov-metrica">
          <div className="ov-metrica-topo">
            <span className="ov-metrica-rotulo">Entregas ativas</span>
            {atrasadosCount > 0 ? (
              <span className="ov-status-alerta">
                <AlertCircle size={12} strokeWidth={2} aria-hidden="true" />
                {atrasadosCount}{' '}
                {atrasadosCount === 1 ? 'em atraso' : 'em atraso'}
              </span>
            ) : (
              <span className="ov-status-ok">
                <CheckCircle2 size={12} strokeWidth={2} aria-hidden="true" />
                Em dia
              </span>
            )}
          </div>

          <div className="ov-metrica-numeros">
            <strong className="ov-numero">{emAndamento.length}</strong>
            <span className="ov-metrica-contexto">
              de {projetos.length} no portfólio
            </span>
          </div>

          <div className="ov-trilha-segmentada" aria-hidden="true">
            {emDiaCount > 0 && (
              <span
                className="ov-seg ov-seg-ativo"
                style={{ flex: emDiaCount }}
              />
            )}
            {atrasadosCount > 0 && (
              <span
                className="ov-seg ov-seg-atraso"
                style={{ flex: atrasadosCount }}
              />
            )}
            {entreguesCount > 0 && (
              <span
                className="ov-seg ov-seg-entregue"
                style={{ flex: entreguesCount }}
              />
            )}
          </div>
        </div>

        <div className="ov-metrica">
          <div className="ov-metrica-topo">
            <span className="ov-metrica-rotulo">Backlog de tarefas</span>
            <span className="ov-metrica-taxa">{taxaTarefas}% concluído</span>
          </div>

          <div className="ov-metrica-numeros">
            <strong className="ov-numero">{tarefasPendentes}</strong>
            <span className="ov-metrica-contexto">
              pendentes · {tarefasConcluidas} concluídas
            </span>
          </div>

          <div className="ov-trilha" aria-hidden="true">
            <span
              className="ov-trilha-preenchimento ov-preenchimento-concluido"
              style={{ width: `${taxaTarefas}%` }}
            />
          </div>
        </div>

        <div className="ov-metrica">
          <div className="ov-metrica-topo">
            <span className="ov-metrica-rotulo">Projetos entregues</span>
            <span className="ov-metrica-taxa">{taxaEntrega}% do total</span>
          </div>

          <div className="ov-metrica-numeros">
            <strong className="ov-numero">{entreguesCount}</strong>
            <span className="ov-metrica-contexto">
              {entreguesCount === 1
                ? 'entrega finalizada'
                : 'entregas finalizadas'}
            </span>
          </div>

          <div className="ov-trilha" aria-hidden="true">
            <span
              className="ov-trilha-preenchimento ov-preenchimento-concluido"
              style={{ width: `${taxaEntrega}%` }}
            />
          </div>
        </div>
      </section>

      {/* Tabela estruturada de Entregas em Andamento */}
      <section className="ov-painel" aria-labelledby="ov-titulo-entregas">
        <div className="ov-painel-topo">
          <div className="ov-titulo-grupo">
            <h2 id="ov-titulo-entregas">Entregas em andamento</h2>
            <span className="ov-contador">{entregasFiltradas.length}</span>
          </div>

          <div className="ov-filtros-inline" role="tablist" aria-label="Filtrar entregas">
            <button
              type="button"
              role="tab"
              aria-selected={filtroEntregas === 'todas'}
              className={
                filtroEntregas === 'todas' ? 'ov-chip-filtro ativo' : 'ov-chip-filtro'
              }
              onClick={() => setFiltroEntregas('todas')}
            >
              Todas <span>{emAndamento.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filtroEntregas === 'atrasadas'}
              className={
                filtroEntregas === 'atrasadas'
                  ? 'ov-chip-filtro ativo'
                  : 'ov-chip-filtro'
              }
              onClick={() => setFiltroEntregas('atrasadas')}
            >
              Em atraso <span>{atrasadosCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filtroEntregas === 'alta'}
              className={
                filtroEntregas === 'alta' ? 'ov-chip-filtro ativo' : 'ov-chip-filtro'
              }
              onClick={() => setFiltroEntregas('alta')}
            >
              Alta prioridade <span>{altaPrioCount}</span>
            </button>
          </div>
        </div>

        {entregasFiltradas.length === 0 ? (
          <div className="ov-vazio">
            Nenhuma entrega corresponde ao filtro selecionado.
          </div>
        ) : (
          <div className="ov-tabela-wrap">
            <div className="ov-grid-entregas" role="table" aria-label="Entregas em andamento">
              <div className="ov-grid-cabecalho" role="row">
                <span role="columnheader">Projeto / Cliente</span>
                <span role="columnheader">Responsável</span>
                <span role="columnheader">Prazo</span>
                <span role="columnheader">Prioridade / Execução</span>
              </div>

              <div className="ov-grid-corpo" role="rowgroup">
                {entregasFiltradas.map((projeto) => {
                  const atrasado = estaAtrasado(projeto);
                  const progresso = projeto.progresso ?? 0;
                  const prioSlug =
                    projeto.prioridade === 'Alta'
                      ? 'alta'
                      : projeto.prioridade === 'Baixa'
                        ? 'baixa'
                        : 'media';

                  return (
                    <div
                      key={projeto.id}
                      role="row"
                      className="ov-linha-projeto"
                      onClick={(e) => handleCliqueLinhaEntrega(e, projeto)}
                    >
                      <div role="cell" className="ov-celula-projeto">
                        <button
                          type="button"
                          className="ov-projeto-link"
                          onClick={() => onAbrirProjeto?.(projeto)}
                        >
                          {projeto.nome}
                        </button>
                        <span className="ov-projeto-cliente" title={projeto.cliente}>
                          {projeto.cliente}
                        </span>
                      </div>

                      <div role="cell" className="ov-responsavel">
                        <span className="ov-monograma" aria-hidden="true">
                          {obterIniciais(projeto.gerente)}
                        </span>
                        <span
                          className="ov-responsavel-nome"
                          title={projeto.gerente}
                        >
                          {obterNomeCurto(projeto.gerente)}
                        </span>
                      </div>

                      <div role="cell" className="ov-prazo">
                        <span className="ov-data">{projeto.dataEntrega}</span>
                        {atrasado && (
                          <span className="ov-tag-atraso">Atrasado</span>
                        )}
                      </div>

                      <div role="cell" className="ov-prio-execucao">
                        <span className={`ov-prioridade ov-prio-${prioSlug}`}>
                          <span className="ov-prio-barra" aria-hidden="true" />
                          {projeto.prioridade}
                        </span>

                        <div className="ov-execucao">
                          <progress
                            className="barra-progresso-fina ov-barra-compacta"
                            value={progresso}
                            max={100}
                            aria-label={`Progresso de ${projeto.nome}`}
                          />
                          <span className="ov-pct">{progresso}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Área inferior em 2 colunas: Mural de Atualizações + Alocação da Equipe */}
      <div className="ov-inferior">
        <section className="ov-painel" aria-labelledby="ov-titulo-feed">
          <div className="ov-painel-topo">
            <div className="ov-titulo-grupo">
              <h2 id="ov-titulo-feed">Mural de atualizações</h2>
            </div>
          </div>

          <form className="ov-composer" onSubmit={handlePublicarFeed}>
            <span className="ov-monograma ov-monograma-eu" aria-hidden="true">
              {obterIniciais(usuarioAtual)}
            </span>

            <div className="ov-composer-corpo">
              <label htmlFor="novo-post-feed" className="sr-only">
                Publicar atualização no mural
              </label>
              <textarea
                id="novo-post-feed"
                name="novoPost"
                rows={2}
                placeholder="Escreva uma atualização..."
                value={novoPost}
                onChange={(e) => setNovoPost(e.target.value)}
                onKeyDown={handleKeyDownNovoPost}
              />
              <div className="ov-composer-acoes">
                <button
                  type="submit"
                  className="ov-btn-primario"
                  disabled={!novoPost.trim()}
                >
                  Publicar
                </button>
              </div>
            </div>
          </form>

          <div className="ov-timeline">
            {feedAtividades.map((item, idx) => {
              const aberto = !!comentariosAbertos[item.id];
              const totalComentarios = item.comentarios?.length ?? 0;
              const cargoAutor = CARGO_POR_NOME[item.autor.toLowerCase()];
              const ehUltimo = idx === feedAtividades.length - 1;
              const primeiroNome = item.autor.split(' ')[0];

              return (
                <article key={item.id} className="ov-post">
                  <div className="ov-post-trilho" aria-hidden="true">
                    <span className="ov-monograma">
                      {obterIniciais(item.autor)}
                    </span>
                    {!ehUltimo && <span className="ov-linha-trilho" />}
                  </div>

                  <div className="ov-post-corpo">
                    <header className="ov-post-topo">
                      <div className="ov-post-autor-grupo">
                        <strong className="ov-post-autor" title={item.autor}>
                          {obterNomeCurto(item.autor)}
                        </strong>
                        {cargoAutor && (
                          <span className="ov-post-cargo">{cargoAutor}</span>
                        )}
                      </div>
                      <span className="ov-post-tempo">{item.tempo}</span>
                    </header>

                    <p className="ov-post-texto">{item.texto}</p>

                    <div className="ov-post-acoes">
                      <button
                        type="button"
                        className={
                          item.curtido
                            ? 'ov-acao-btn curtido'
                            : 'ov-acao-btn'
                        }
                        aria-pressed={item.curtido}
                        onClick={() => onCurtirFeed(item.id)}
                      >
                        <Heart
                          size={13}
                          strokeWidth={1.75}
                          fill={item.curtido ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                        <span>{item.curtidas}</span>
                      </button>

                      <button
                        type="button"
                        className={
                          aberto ? 'ov-acao-btn ativo' : 'ov-acao-btn'
                        }
                        aria-expanded={aberto}
                        aria-controls={`comentarios-feed-${item.id}`}
                        onClick={() => alternarComentarios(item.id)}
                      >
                        <MessageSquare
                          size={13}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>
                          {totalComentarios > 0
                            ? `${totalComentarios} ${totalComentarios === 1 ? 'resposta' : 'respostas'}`
                            : 'Responder'}
                        </span>
                      </button>
                    </div>

                    {aberto && (
                      <div
                        id={`comentarios-feed-${item.id}`}
                        className="ov-respostas"
                      >
                        {totalComentarios > 0 && (
                          <div className="ov-respostas-lista">
                            {item.comentarios.map((c) => (
                              <div key={c.id} className="ov-resposta-item">
                                <span
                                  className="ov-monograma ov-monograma-mini"
                                  aria-hidden="true"
                                >
                                  {obterIniciais(c.autor)}
                                </span>

                                <div className="ov-resposta-conteudo">
                                  <div className="ov-resposta-topo">
                                    <strong title={c.autor}>
                                      {obterNomeCurto(c.autor)}
                                    </strong>
                                    <span>{c.tempo}</span>
                                  </div>
                                  <div className="ov-resposta-linha">
                                    <p>{c.texto}</p>
                                    <button
                                      type="button"
                                      className={
                                        c.curtido
                                          ? 'ov-curtir-mini curtido'
                                          : 'ov-curtir-mini'
                                      }
                                      aria-pressed={c.curtido}
                                      aria-label={`Curtir resposta de ${c.autor}`}
                                      onClick={() =>
                                        onCurtirComentario(item.id, c.id)
                                      }
                                    >
                                      <Heart
                                        size={11}
                                        strokeWidth={1.75}
                                        fill={c.curtido ? 'currentColor' : 'none'}
                                        aria-hidden="true"
                                      />
                                      <span>{c.curtidas}</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <form
                          className="ov-form-resposta"
                          onSubmit={(e) => handleEnviarComentario(e, item.id)}
                        >
                          <label
                            htmlFor={`input-comentario-${item.id}`}
                            className="sr-only"
                          >
                            Responder publicação de {item.autor}
                          </label>
                          <input
                            id={`input-comentario-${item.id}`}
                            name="comentario"
                            type="text"
                            placeholder={`Responder a ${primeiroNome}...`}
                            value={textoComentarios[item.id] || ''}
                            onChange={(e) =>
                              setTextoComentarios((atuais) => ({
                                ...atuais,
                                [item.id]: e.target.value,
                              }))
                            }
                          />
                          <button
                            type="submit"
                            className="ov-btn-secundario"
                            disabled={
                              !(textoComentarios[item.id] || '').trim()
                            }
                          >
                            Enviar
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Coluna Direita: Alocação da Equipe */}
        <aside className="ov-painel" aria-labelledby="ov-titulo-equipe">
          <div className="ov-painel-topo">
            <div className="ov-titulo-grupo">
              <h2 id="ov-titulo-equipe">Alocação da equipe</h2>
            </div>
          </div>

          <div className="ov-equipe-lista">
            {equipe.map((membro) => {
              const ehUsuarioAtual =
                membro.nome.toLowerCase() === usuarioAtual.toLowerCase();

              return (
                <div key={membro.id} className="ov-membro">
                  <div className="ov-membro-topo">
                    <div className="ov-membro-id">
                      <span
                        className={
                          ehUsuarioAtual
                            ? 'ov-monograma ov-monograma-eu'
                            : 'ov-monograma'
                        }
                        aria-hidden="true"
                      >
                        {membro.iniciais}
                      </span>
                      <div className="ov-membro-textos">
                        <div className="ov-membro-nome-linha">
                          <span className="ov-membro-nome" title={membro.nome}>
                            {obterNomeCurto(membro.nome)}
                          </span>
                          {ehUsuarioAtual && (
                            <span className="ov-tag-voce">você</span>
                          )}
                        </div>
                        <span className="ov-membro-cargo">{membro.cargo}</span>
                      </div>
                    </div>

                    <span className="ov-carga-texto">
                      {membro.ativosCount}{' '}
                      {membro.ativosCount === 1 ? 'ativo' : 'ativos'}
                    </span>
                  </div>

                  {membro.projetosAlocados.length > 0 && (
                    <div className="ov-membro-projetos">
                      {membro.projetosAlocados.map((proj) => {
                        const concluido = proj.status === 'Entregue';
                        const refProjeto = projetosPorNome.get(proj.nome) ?? proj;
                        return (
                          <button
                            key={proj.id}
                            type="button"
                            className={
                              concluido
                                ? 'ov-chip-projeto concluido'
                                : 'ov-chip-projeto'
                            }
                            title={`Abrir ${proj.nome} (${proj.status})`}
                            onClick={() => onAbrirProjeto?.(refProjeto)}
                          >
                            <span>{proj.nome}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Dashboard;
