import { ChevronDown } from 'lucide-react';
import { PRIORIDADES } from '../data/mockProjects';

const CLASSES = {
  Alta: 'prioridade-alta',
  Média: 'prioridade-media',
  Baixa: 'prioridade-baixa',
};

export function PrioridadeBadge({ prioridade }) {
  return (
    <span className={`badge-prioridade ${CLASSES[prioridade] ?? CLASSES.Média}`}>
      {prioridade}
    </span>
  );
}

function PrioridadeSelect({ id, prioridade, onChange, nomeProjeto }) {
  const classeNivel = CLASSES[prioridade] ?? CLASSES.Média;

  return (
    <div className={`prioridade-select-wrap ${classeNivel}`}>
      <select
        id={id}
        name="prioridade"
        className="select-prioridade"
        value={prioridade}
        aria-label={`Prioridade do projeto ${nomeProjeto}`}
        onChange={(e) => onChange(e.target.value)}
      >
        {PRIORIDADES.map((nivel) => (
          <option key={nivel} value={nivel}>
            {nivel}
          </option>
        ))}
      </select>
      <ChevronDown
        size={13}
        className="prioridade-select-seta"
        aria-hidden="true"
      />
    </div>
  );
}

export default PrioridadeSelect;
